#!/usr/bin/env node
// Ürün denetiminde açık kalanları düz Türkçe listeler. Yöntem: urun-denetimi.md.
//   node denetim.mjs <etkinlik-klasörü>          açık kalanlar
//   node denetim.mjs <etkinlik-klasörü> --plan [--defter <yol> | --deftersiz]
//       taşınan dersler defteri (tasinan-dersler.md) ve öteki etkinliklerin dersleri;
//       defter kişiseldir, çıktı başkasına gidecekse --deftersiz
// Yalnız okur, hiçbir şey yazmaz; kanıtın gerçek olup olmadığını bilemez.
// Çıkış: 0 açık yok, 1 açık var, 2 klasör, defter ya da tablo okunamadı.
//
// Kayıtlar Markdown tablosudur, çünkü kullanıcı ve ajanlar onları okuyup elle
// yazar. Tablo sütun adından tanınır, sütun sırası serbesttir. Sütun sayısı tutmayan ya da
// tablodan kopmuş satır hatadır; tanınmayan tablo, kod bloğundaki ya da yorumdaki tablo ve
// tablo dışındaki madde "sayılmadı" diye yazılır. Alıntı (>) içindeki tablo okunmaz.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const key = (s) => String(s ?? '').normalize('NFC').trim().toLocaleLowerCase('tr')
const fold = (s) => key(s).replace(/[ıİ]/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
const SEPARATOR = /^\|?[\s:|]*-[\s:|-]*$/
const BASKA_BLOK = /^\s*(?:[-*+]\s|\d+[.)]\s|#{1,6}\s|>|```|~~~|<!--)/
const LISTE_BASI = /^\s*(?:(?:[-*+]|\d+[.)])\s+)+/
const YORUM = '<!--'
const MADDE = /^(?:[-*+]|\d+[.)])\s+\S/gm
const GIRINTILI_MADDE = /^[ \t]+(?:[-*+]|\d+[.)])\s+\S/gm

/** Çizgi, "yok" ya da "açık" yazılmış hücre doldurulmuş sayılmaz. */
const bos = (s) => ['', '-', '–', '—', 'yok', 'acik'].includes(fold(s))

/**
 * Parantez yalnız "yapılamadı (bütçe yok)"da nedendir. Öteki durumlarda çekincedir
 * ("geçti (ödeme denenmedi)"): hücre olduğu gibi kalır, tanınmaz ve satır kapanmaz.
 */
function juriDurumu(hucre) {
  const [, ad, neden] = String(hucre ?? '').match(/^([^(]*)\((.*)\)\s*$/) ?? []
  return fold(ad) === 'yapilamadi' ? { ad: fold(ad), neden: bos(neden) ? null : neden.trim() } : { ad: fold(hucre), neden: null }
}

const cizgili = (line) => line.trim().startsWith('|')
/** Baştaki çizgi unutulabilir; liste, başlık ve kod satırındaki `|` ise tabloyu sürdürmez. */
const tabloSatiri = (line) => cizgili(line) || (line.includes('|') && !BASKA_BLOK.test(line))
/** Baştaki çizgisi olmayan satır, altındaki ayraç aynı sayıda sütun gösteriyorsa başlıktır. */
const acikBaslik = (line, ayrac) => tabloSatiri(line) && ayrac.includes('|') && cells(line).length === cells(ayrac).length
/** Baştaki çizgi yoksa sondaki çizgi boş bırakılmış son hücre olabilir: sütun sayısını tutturan okuma alınır. */
function hucreler(line, sutun) {
  const kirpmadan = line.split('|').map((c) => c.trim())
  return !cizgili(line) && kirpmadan.length === sutun ? kirpmadan : cells(line)
}

/**
 * Açık kod bloğunun ya da yorumun işareti. Aynı satırda kapanan (```npm test```) blok açmaz;
 * kod bloğunu en az o uzunlukta çıplak işaret kapatır. Blok liste maddesinde de açılabilir.
 */
function blokIsareti(line, acik) {
  if (acik === YORUM || (!acik && line.trim().startsWith(YORUM))) return line.includes('-->') ? null : YORUM
  const [, isaret, dil] = (acik ? line : line.replace(LISTE_BASI, '')).match(/^\s*(`{3,}|~{3,})([^`]*)$/) ?? []
  if (!isaret) return acik
  if (!acik) return isaret
  return isaret.startsWith(acik) && !dil.trim() ? null : acik
}

/** Metindeki tabloları başlıkları ve satır numaralarıyla döner; bozuk satırları `hatalar`a yazar. Kod bloğundaki ve yorumdaki tablo örnektir: `gizli` işaretli, satırsız döner. */
export function tablolar(text, file, hatalar) {
  const lines = text.replaceAll('\r\n', '\n').split('\n')
  const out = []
  let blok = null
  for (let i = 0; i < lines.length; i++) {
    const onceki = blok
    blok = blokIsareti(lines[i], blok)
    const gizli = blok ?? onceki // yorum, tablonun son satırında kapanabilir
    const sonraki = lines[i + 1]?.trim() ?? ''
    const ayracli = SEPARATOR.test(sonraki)
    if (!cizgili(lines[i]) && (gizli || !ayracli || !acikBaslik(lines[i], sonraki))) continue
    if (!ayracli) {
      if (!gizli) hatalar.push(`${file}:${i + 1}: tabloya bağlı değil (tablonun ortasında boş satır olmaz; başlığın altına |---| satırı gelir)`)
      continue
    }
    const header = cells(lines[i]).map((h) => key(h.replace(/^[*_`~]+|[*_`~]+$/g, '')))
    if (gizli) {
      out.push({ header, rows: [], nolar: [], gizli: gizli === YORUM ? 'yorumdaki' : 'kod bloğundaki' })
      continue
    }
    const rows = []
    const nolar = []
    for (i += 2; i < lines.length && tabloSatiri(lines[i]); i++) {
      const row = hucreler(lines[i], header.length)
      if (row.length !== header.length) {
        hatalar.push(`${file}:${i + 1}: ${header.length} sütun beklenirken ${row.length} var (hücrede | kullanma)`)
        continue
      }
      if (row.every(bos)) continue // boş şablon satırı ya da "yok" satırı
      rows.push(Object.fromEntries(header.map((h, j) => [h, row[j]])))
      nolar.push(i + 1)
    }
    out.push({ header, rows, nolar })
    i-- // tabloyu bitiren satır kod bloğu açıyor olabilir, atlanmaz
  }
  if (blok) hatalar.push(`${file}: ${blok === YORUM ? 'yorum' : 'kod bloğu'} kapanmamış, altındaki tablolar okunamadı`)
  return out
}

function metin(yol, hatalar) {
  try { return readFileSync(yol, 'utf8') } catch (e) { hatalar.push(`${yol}: okunamadı (${e.code ?? e.message})`); return null }
}

function oku(dir, file, hatalar) {
  const path = join(dir, file)
  const text = existsSync(path) ? metin(path, hatalar) : null
  return text === null ? null : { text, tablolar: tablolar(text, file, hatalar) }
}

const sutunuVar = (t, ...adlar) => !t.gizli && adlar.some((ad) => t.header.includes(ad))
const satirlari = (bulunan) => bulunan.flatMap((t) => t.rows)
const taninmayan = (bulunan, file) => bulunan.map((t) => `${file}: ${t.gizli ?? 'tanınmayan'} tablo (${t.header.join(', ')})`)

/**
 * denetim.md'deki tablonun türü. Yöntem ("bakış | ne zaman") ve sayım ("bakış | geçti | kusur")
 * tablosu kayıt değildir; durumu yazılmamış kusur listesi ise kayıttır ve açık sayılır.
 */
function denetimTuru(t) {
  if (sutunuVar(t, 'jüri açığı')) return 'jüri açığı'
  if (sutunuVar(t, 'kusur') && sutunuVar(t, 'durum', 'bulunan sürüm', 'kabul testi', 'düzelten', 'tekrar eden')) return 'kusur'
  if (sutunuVar(t, 'bakış') && sutunuVar(t, 'sonuç', 'yapan', 'denetleyen')) return 'bakış'
  return sutunuVar(t, 'kusur') && !sutunuVar(t, 'geçti', 'denenmedi') ? 'kusur' : null
}

/** Rakiple kıyas ("özellik | biz | rakip") özellik kaydı değildir. */
const ozellikKaydi = (t) => sutunuVar(t, 'özellik') && sutunuVar(t, 'kullanıcıya iddia', 'kabul testi', 'sürüm', 'demo anı', 'kanıt')

/** kanit.md: her özelliğin güncel sürümde kanıtı ve kabul testi var mı? Güncel sürümü döner. */
function kanitaBak(kanit, { acik, sayilmayan }) {
  if (!kanit) { acik.push('kanit.md yok: özellik satırı açılmamış'); return null }
  const yazili = kanit.text.match(/^\s*güncel sürüm:\s*(\S.*?)\s*$/imu)?.[1]
  const guncel = bos(yazili) ? null : yazili
  if (!guncel) acik.push('kanit.md içinde "Güncel sürüm:" satırı yok')
  const ozellikler = satirlari(kanit.tablolar.filter(ozellikKaydi))
  if (!ozellikler.length) acik.push('Özellik tablosu boş ya da yok: kanıtlanacak özellik yazılmamış')
  for (const r of ozellikler) {
    const ad = r['özellik']
    if (bos(r['kanıt'])) acik.push(`Kanıtsız özellik: ${ad}`)
    else if (guncel && key(r['sürüm']) !== key(guncel)) acik.push(`Eski sürüme ait kanıt: ${ad} (kanıt ${r['sürüm'] || 'sürümsüz'}, güncel ${guncel})`)
    if (bos(r['kabul testi'])) acik.push(`Kabul testi yok: ${ad}`)
  }
  sayilmayan.push(...taninmayan(kanit.tablolar.filter((t) => !ozellikKaydi(t)), 'kanit.md'))
  return guncel
}

const bagimsizMi = (r) => !bos(r['denetleyen']) && key(r['yapan']) !== key(r['denetleyen'])

function bakislaraBak(bakislar, kusurlar, guncel, acik) {
  for (const r of bakislar) {
    const yer = `${r['bakış']} (${r['sürüm']})`
    const sonuc = fold(r['sonuç'])
    if (!bagimsizMi(r)) acik.push(`Yapan kendi işini denetlemiş: ${yer}`)
    if (sonuc === 'denenmedi') acik.push(`Denenmedi: ${yer}`)
    else if (!['gecti', 'kusur'].includes(sonuc)) acik.push(`Sonucu yazılmamış denetim: ${yer} (geçti, kusur ya da denenmedi olmalı)`)
    else if (sonuc === 'gecti' && bos(r['kanıt'])) acik.push(`Kanıtsız denetim: ${yer}`)
    else if (sonuc === 'kusur' && !kusurlar.some((k) => key(k['bakış']) === key(r['bakış']) && key(k['bulunan sürüm']) === key(r['sürüm']))) {
      acik.push(`Kusur kaydı yok: ${yer}; kusur tablosuna satır aç`)
    }
  }
  if (!guncel) return
  const gecti = (r) => key(r['sürüm']) === key(guncel) && bagimsizMi(r) && fold(r['sonuç']) === 'gecti' && !bos(r['kanıt'])
  if (!bakislar.some(gecti)) acik.push(`Güncel sürümde bağımsız denetim yok (${guncel})`)
  // Bir kez gereken bakış güncel sürümde de bağımsız, kanıtlı "geçti" ister; son satırı geçerlidir.
  const gereken = [...new Set([...bakislar, ...kusurlar].map((r) => key(r['bakış'])).filter(Boolean))]
  for (const b of gereken) {
    const son = bakislar.filter((r) => key(r['bakış']) === b && key(r['sürüm']) === key(guncel)).at(-1)
    if (!son || !gecti(son)) acik.push(`Güncel sürümde geçmeyen bakış: ${b} (${guncel})`)
  }
}

function kusurlaraBak(kusurlar, acik) {
  for (const r of kusurlar) {
    if (fold(r['durum']) !== 'kapandi') { acik.push(`Açık kusur: ${r['kusur']}`); continue }
    const neden = bos(r['kabul testi']) ? 'kabul testi yok'
      : bos(r['tekrar eden']) || key(r['tekrar eden']) === key(r['düzelten']) ? 'tekrarı başka oturum yapmamış'
      : bos(r['tekrar sürümü']) || key(r['tekrar sürümü']) === key(r['bulunan sürüm']) ? 'yeni sürümde denenmemiş'
      : null
    if (neden) acik.push(`Tekrar testi olmadan kapanmış kusur: ${r['kusur']} (${neden})`)
  }
}

/** Jüri denemesinin söylediği açık plan yazılınca kapanmaz; bilerek bırakılan da görünür kalır. */
function juriAciklarinaBak(aciklar, { acik, birakilan }) {
  for (const r of aciklar) {
    const ad = r['jüri açığı']
    const durum = juriDurumu(r['durum'])
    const dayanak = bos(r['kanıt']) ? durum.neden : r['kanıt']
    if (!['yapildi', 'yapilamadi'].includes(durum.ad)) acik.push(`Kapanmamış jüri açığı: ${ad} (${r['durum'] || 'durumsuz'})`)
    else if (!dayanak) acik.push(`${durum.ad === 'yapildi' ? 'Kanıtı' : 'Nedeni'} yazılmamış jüri açığı: ${ad} (${r['durum']})`)
    else if (durum.ad === 'yapilamadi') birakilan.push(`${ad} (${dayanak})`)
  }
}

/** Girintili madde üsttekinin ayrıntısıdır; hiç üst madde yoksa dersler girintili yazılmıştır. */
const maddeSay = (text) => (text.match(MADDE) ?? text.match(GIRINTILI_MADDE) ?? []).length

/** Ana başlık, tablo ve "Henüz ders yok." dışında yazı var mı? */
const yaziVar = (text) => text.split('\n').some((s) => s.trim() && !cizgili(s) && !/^#\s/.test(s) && !/^(?:henüz )?ders yok\.?$/u.test(key(s)))

/** Bir ders dosyasını ayırır: ders tabloları, öteki tablolar, tablo dışındaki madde sayısı; hiçbirinde kayıt yoksa düz yazı mı. */
function dersleriAyir({ text, tablolar: bulunan }) {
  const dersli = bulunan.filter((t) => sutunuVar(t, 'ders'))
  const madde = maddeSay(text)
  return { dersli, baska: bulunan.filter((t) => !dersli.includes(t)), madde, duzYazi: !madde && !bulunan.some((t) => t.rows.length || t.gizli) && yaziVar(text) }
}

/** Dersi yazılmamış ama gerisi dolu satır hatadır; yalnız sıra numarası olan şablon satırı değildir. */
function dersSatirlari(dersli, file, hatalar) {
  return dersli.flatMap(({ rows, nolar }) => rows.filter((r, i) => {
    if (!bos(r['ders'])) return true
    if (Object.values(r).some((c) => /\p{L}/u.test(c))) hatalar.push(`${file}:${nolar[i]}: ders hücresi boş`)
    return false
  }))
}

/** dersler.md: ürün dersi doğrulandı mı? Fikir turunun dersleri ve tabloya girmeyenler söylenir, işi açık bırakmaz. */
function derslereBak(dersler, { acik, sayilmayan, sayim, hatalar }) {
  if (!dersler) return
  const { dersli, baska, madde, duzYazi } = dersleriAyir(dersler)
  const urunMu = (t) => sutunuVar(t, 'durum', 'tekrar testi', 'bulan')
  for (const r of dersSatirlari(dersli.filter(urunMu), 'dersler.md', hatalar)) {
    const bulan = fold(r['bulan'])
    if (bulan === 'kullanici') sayim.kullanici++
    else if (bulan === 'mergen') sayim.mergen++
    if (fold(r['durum']) !== 'dogrulandi') acik.push(`Doğrulanmamış ders: ${r['ders']} (${r['durum'] || 'durumsuz'})`)
    else if (bos(r['tekrar testi'])) acik.push(`Tekrar testi olmadan doğrulanmış ders: ${r['ders']}`)
  }
  const izlenmeyen = dersSatirlari(dersli.filter((t) => !urunMu(t)), 'dersler.md', hatalar).length
  if (izlenmeyen) sayilmayan.push(`dersler.md: "durum" sütunu olmayan tabloda ${izlenmeyen} ders`)
  sayilmayan.push(...taninmayan(baska, 'dersler.md'))
  if (madde) sayilmayan.push(`dersler.md: tablo dışında ${madde} madde`)
  if (duzYazi) sayilmayan.push('dersler.md: düz yazı')
}

/** Etkinlik klasöründeki kanit.md, denetim.md ve dersler.md'ye bakar. */
export function denetle(dir) {
  const sonuc = { acik: [], hatalar: [], sayim: { kullanici: 0, mergen: 0 }, birakilan: [], sayilmayan: [] }
  const [kanit, denetim, dersler] = ['kanit.md', 'denetim.md', 'dersler.md'].map((file) => oku(dir, file, sonuc.hatalar))
  const guncel = kanitaBak(kanit, sonuc)
  if (!denetim) sonuc.acik.push('denetim.md yok: bağımsız denetim yapılmamış')
  else {
    const [aciklar, kusurlar, bakislar] = ['jüri açığı', 'kusur', 'bakış'].map((tur) => satirlari(denetim.tablolar.filter((t) => denetimTuru(t) === tur)))
    bakislaraBak(bakislar, kusurlar, guncel, sonuc.acik)
    kusurlaraBak(kusurlar, sonuc.acik)
    juriAciklarinaBak(aciklar, sonuc)
    sonuc.sayilmayan.push(...taninmayan(denetim.tablolar.filter((t) => !denetimTuru(t)), 'denetim.md'))
  }
  derslereBak(dersler, sonuc)
  return sonuc
}

// Okunamayan klasör (izin, bağ) taramayı durdurmaz.
const icindekiler = (dir) => { try { return readdirSync(dir).sort() } catch { return [] } }
const gercek = (yol) => { try { return realpathSync.native(yol) } catch { return yol } }

/**
 * Öteki etkinliklerin dersler.md dosyaları. İki düzen vardır: hepsi tek `mergen/` içinde,
 * ya da her etkinlik kendi klasöründe (`<alan>/<etkinlik>/mergen/<kısa-ad>`; kayıtlar
 * doğrudan `mergen/` içinde de durabilir). Yer verilen yola göre bulunur, aynı klasör
 * (kendisi ya da bir bağın öbür adı) gerçek yoluyla ayıklanır.
 */
function dersDosyalari(dir) {
  const mergenMi = (yol) => basename(yol).toLowerCase() === 'mergen'
  const yer = resolve(dir)
  const ust = mergenMi(yer) ? yer : dirname(yer)
  const bakilan = mergenMi(ust) ? [...new Set([dirname(ust), dirname(dirname(ust))])] : [ust]
  const kokler = mergenMi(ust) ? bakilan.flatMap((p) => [join(p, 'mergen'), ...icindekiler(p).map((ad) => join(p, ad, 'mergen'))]) : [ust]
  const gorulen = new Set([gercek(yer)])
  const dosyalar = []
  for (const aday of kokler.flatMap((kok) => [kok, ...icindekiler(kok).map((ad) => join(kok, ad))])) {
    const yol = join(aday, 'dersler.md')
    if (!existsSync(yol) || gorulen.has(gercek(aday))) continue
    gorulen.add(gercek(aday))
    dosyalar.push({ yol, etkinlik: basename(mergenMi(aday) ? dirname(aday) : aday) })
  }
  return { dosyalar, bakilan }
}

/**
 * Aynı makinedeki öteki etkinliklerin dersleri. Tablo dışında kalan ders `serbest`e düşer:
 * eskiden sessizce geçilirdi ve iki dosya doluyken "ders yok" denirdi.
 */
export function dersKaynaklari(dir) {
  const hatalar = []
  const dersler = []
  const serbest = []
  const { dosyalar, bakilan } = dersDosyalari(dir)
  for (const { yol, etkinlik } of dosyalar) {
    const text = metin(yol, hatalar)
    if (!text?.trim()) continue
    const { dersli, baska, madde, duzYazi } = dersleriAyir({ text, tablolar: tablolar(text, yol, hatalar) })
    for (const r of dersSatirlari(dersli, yol, hatalar)) dersler.push({ etkinlik, ders: r['ders'], test: r['tekrar testi'] })
    if (madde || baska.length || duzYazi) serbest.push({ etkinlik, yol, madde, tablo: baska.length })
  }
  return { dersler, serbest, hatalar, bakilan }
}

export const oncekiDersler = (dir) => dersKaynaklari(dir).dersler

const DEFTER_SINIRI = 15

/** Defterin satırlarını yazar, tabloya girmemiş olanı döner. Defter doluysa ama okunamıyorsa bu bir hatadır, "ders yok" değil. */
function defteriOku(verilen, hatalar) {
  const yol = verilen ?? join(homedir(), '.mergen', 'tasinan-dersler.md')
  if (!existsSync(yol)) {
    if (verilen) hatalar.push(`${yol}: defter bulunamadı`)
    else console.log(`Taşınan dersler defteri yok: ${yol} (başka yerdeyse --defter <yol>)`)
    return []
  }
  const text = metin(yol, hatalar)
  if (text === null) return []
  const onceki = hatalar.length
  const { dersli, baska, madde, duzYazi } = dersleriAyir({ text, tablolar: tablolar(text, yol, hatalar) })
  if (text.trim() && !dersli.length) {
    hatalar.push(`${yol}: "ders" sütunu olan tablo bulunamadı`)
    return []
  }
  const satirlar = dersSatirlari(dersli, yol, hatalar)
  const elle = madde || baska.length || duzYazi ? [{ etkinlik: 'taşınan dersler defteri', yol, madde, tablo: baska.length }] : []
  if (satirlar.length) console.log(`Taşınan dersler (${yol}):`)
  else if (!elle.length && hatalar.length === onceki) console.log(`Taşınan dersler defterinde satır yok: ${yol}`)
  for (const r of satirlar) console.log(`- [${r['ne zaman'] || 'her zaman'}] ${r['ders']} · ${r['güven'] || 'güveni yazılmamış'} · ${r['kanıt'] || 'kanıtsız'}${r['denendi'] ? ` · denendi: ${r['denendi']}` : ''}`)
  if (satirlar.length > DEFTER_SINIRI) console.log(`Defterde ${satirlar.length} satır var, en çok ${DEFTER_SINIRI} olmalı: birleştir ya da en zayıfını çıkar.`)
  return elle
}

const nelerVar = ({ madde, tablo }) => [madde && `${madde} madde`, tablo && `${tablo} tanınmayan tablo`].filter(Boolean).join(', ') || 'düz yazı'

function plan(dir, { defter, deftersiz }) {
  const { dersler, serbest, hatalar, bakilan } = dersKaynaklari(dir)
  const elle = [...(deftersiz ? [] : defteriOku(defter, hatalar)), ...serbest]
  if (dersler.length) {
    console.log('Öteki etkinliklerin ürün dersleri:')
    for (const d of dersler) console.log(`- ${d.ders} · tekrar testi: ${d.test || 'yok'} · ${d.etkinlik}`)
  }
  if (elle.length) {
    console.log('Tablo dışında kalan dersler (dosyayı elle oku):')
    for (const s of elle) console.log(`- ${s.etkinlik}: ${nelerVar(s)} · ${s.yol}`)
  }
  if (!dersler.length && !elle.length && !hatalar.length) console.log(`Öteki etkinlik klasörlerinde ders yok; bakılan yer: ${bakilan.join(', ')}`)
  return hataYaz(hatalar) ? 2 : 0
}

function hataYaz(hatalar) {
  if (hatalar.length) console.log('Okunamayanlar:')
  for (const h of hatalar) console.log(`- ${h}`)
  return hatalar.length > 0
}

function secenekler(argv) {
  try {
    const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: { plan: { type: 'boolean' }, defter: { type: 'string' }, deftersiz: { type: 'boolean' } } })
    const [dir, ...fazla] = positionals
    const defterVar = values.defter !== undefined
    const tutarsiz = values.defter === '' || (defterVar && values.deftersiz) || (!values.plan && (defterVar || values.deftersiz))
    return dir && !fazla.length && !tutarsiz && existsSync(dir) && statSync(dir).isDirectory() ? { dir, ...values } : null
  } catch { return null }
}

function main(argv) {
  const secim = secenekler(argv)
  if (!secim) {
    console.error('Kullanım: node denetim.mjs <etkinlik-klasörü> [--plan [--defter <yol> | --deftersiz]]  (klasör yok ya da seçenek yanlış)')
    return 2
  }
  const { dir } = secim
  if (secim.plan) return plan(dir, secim)
  const { acik, hatalar, sayim, birakilan, sayilmayan } = denetle(dir)
  if (hataYaz(hatalar)) return 2
  console.log(acik.length ? `Açık kalan ${acik.length} madde:` : 'Açık kalan yok. Bu bir onay değildir: kanıtları sen aç.')
  for (const a of acik) console.log(`- ${a}`)
  for (const b of birakilan) console.log(`Bilerek bırakılan jüri açığı: ${b}`)
  for (const s of sayilmayan) console.log(`Sayılmadı: ${s}`)
  console.log(`Dersler: kullanıcının söylediği ${sayim.kullanici}, Mergen'in kendi bulduğu ${sayim.mergen}.`)
  return acik.length ? 1 : 0
}

// Bağ (sembolik bağ, klasör bağı) üzerinden çağrılınca da tanınsın: iki yol gerçek yoluyla karşılaştırılır.
function dogrudan() {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false }
}
if (process.argv[1] && dogrudan()) process.exitCode = main(process.argv.slice(2))
