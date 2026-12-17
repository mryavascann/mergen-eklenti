#!/usr/bin/env node
// Ürün denetiminde açık kalanları düz Türkçe listeler. Yöntem: urun-denetimi.md.
//   node denetim.mjs <etkinlik-klasörü>          açık kalanlar
//   node denetim.mjs <etkinlik-klasörü> --plan   öteki etkinliklerin dersleri
// Yalnız okur, hiçbir şey yazmaz; kanıtın gerçek olup olmadığını bilemez.
// Çıkış: 0 açık yok, 1 açık var, 2 klasör ya da tablo okunamadı.
//
// Kayıtlar Markdown tablosudur, çünkü kullanıcı ve ajanlar onları okuyup elle
// yazar. Tablo başlığa göre okunur (sütun sırası serbest). Sütun sayısı tutmayan
// satır sessizce atlanmaz: hata olarak bildirilir.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const key = (s) => String(s ?? '').normalize('NFC').trim().toLocaleLowerCase('tr')
const fold = (s) => key(s).replace(/[ıİ]/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
const SEPARATOR = /^\|?[\s:|-]+$/

/** Metindeki tabloları başlıklarıyla döner; bozuk satırları `hatalar`a yazar. */
export function tablolar(text, file, hatalar) {
  const lines = text.replaceAll('\r\n', '\n').split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|')) continue
    const header = cells(lines[i]).map(key)
    if (!SEPARATOR.test(lines[i + 1]?.trim() ?? '')) continue
    const rows = []
    for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) {
      const row = cells(lines[i])
      if (row.length !== header.length) {
        hatalar.push(`${file}:${i + 1}: ${header.length} sütun beklenirken ${row.length} var (hücrede | kullanma)`)
        continue
      }
      rows.push(Object.fromEntries(header.map((h, j) => [h, row[j]])))
    }
    out.push({ header, rows })
  }
  return out
}

function oku(dir, file, hatalar) {
  const path = join(dir, file)
  if (!existsSync(path)) return null
  const text = readFileSync(path, 'utf8')
  return { text, tablolar: tablolar(text, file, hatalar) }
}
const tablo = (kayit, ilk) => kayit?.tablolar.find((t) => t.header[0] === ilk)?.rows ?? []

/** Etkinlik klasöründeki kanit.md, denetim.md ve dersler.md'ye bakar. */
export function denetle(dir) {
  const hatalar = []
  const acik = []
  const kanit = oku(dir, 'kanit.md', hatalar)
  const denetim = oku(dir, 'denetim.md', hatalar)
  const dersler = oku(dir, 'dersler.md', hatalar)

  let guncel = null
  if (!kanit) acik.push('kanit.md yok: özellik satırı açılmamış')
  else {
    guncel = kanit.text.match(/^\s*güncel sürüm:\s*(\S.*?)\s*$/imu)?.[1] ?? null
    if (!guncel) acik.push('kanit.md içinde "Güncel sürüm:" satırı yok')
    const ozellikler = tablo(kanit, 'özellik')
    if (!ozellikler.length) acik.push('Özellik tablosu boş ya da yok: kanıtlanacak özellik yazılmamış')
    for (const r of ozellikler) {
      const ad = r['özellik']
      if (!r['kanıt'] || fold(r['kanıt']) === 'acik') acik.push(`Kanıtsız özellik: ${ad}`)
      else if (guncel && key(r['sürüm']) !== key(guncel)) acik.push(`Eski sürüme ait kanıt: ${ad} (kanıt ${r['sürüm'] || 'sürümsüz'}, güncel ${guncel})`)
      if (!r['kabul testi']) acik.push(`Kabul testi yok: ${ad}`)
    }
  }

  if (!denetim) acik.push('denetim.md yok: bağımsız denetim yapılmamış')
  else {
    const bakislar = tablo(denetim, 'tarih')
    const kusurlar = tablo(denetim, 'kusur')
    const bagimsizMi = (r) => r['denetleyen'] && key(r['yapan']) !== key(r['denetleyen'])
    for (const r of bakislar) {
      const yer = `${r['bakış']} (${r['sürüm']})`
      const sonuc = fold(r['sonuç'])
      if (!bagimsizMi(r)) acik.push(`Yapan kendi işini denetlemiş: ${yer}`)
      if (sonuc === 'denenmedi') acik.push(`Denenmedi: ${yer}`)
      else if (!['gecti', 'kusur'].includes(sonuc)) acik.push(`Sonucu yazılmamış denetim: ${yer} (geçti, kusur ya da denenmedi olmalı)`)
      else if (sonuc === 'gecti' && (!r['kanıt'] || fold(r['kanıt']) === 'yok')) acik.push(`Kanıtsız denetim: ${yer}`)
      else if (sonuc === 'kusur' && !kusurlar.some((k) => key(k['bakış']) === key(r['bakış']) && key(k['bulunan sürüm']) === key(r['sürüm']))) {
        acik.push(`Kusur kaydı yok: ${yer}; kusur tablosuna satır aç`)
      }
    }
    const gecti = (r) => key(r['sürüm']) === key(guncel) && bagimsizMi(r) && fold(r['sonuç']) === 'gecti' && r['kanıt'] && fold(r['kanıt']) !== 'yok'
    if (guncel && !bakislar.some(gecti)) acik.push(`Güncel sürümde bağımsız denetim yok (${guncel})`)
    // Bir kez gereken bakış güncel sürümde de bağımsız, kanıtlı "geçti" ister; son satırı geçerlidir.
    if (guncel) {
      const gereken = [...new Set([...bakislar, ...kusurlar].map((r) => key(r['bakış'])).filter(Boolean))]
      for (const b of gereken) {
        const son = bakislar.filter((r) => key(r['bakış']) === b && key(r['sürüm']) === key(guncel)).at(-1)
        if (!son || !gecti(son)) acik.push(`Güncel sürümde geçmeyen bakış: ${b} (${guncel})`)
      }
    }
    for (const r of kusurlar) {
      const durum = fold(r['durum'])
      if (durum !== 'kapandi') { acik.push(`Açık kusur: ${r['kusur']}`); continue }
      const neden = !r['kabul testi'] ? 'kabul testi yok'
        : !r['tekrar eden'] || key(r['tekrar eden']) === key(r['düzelten']) ? 'tekrarı başka oturum yapmamış'
        : !r['tekrar sürümü'] || key(r['tekrar sürümü']) === key(r['bulunan sürüm']) ? 'yeni sürümde denenmemiş'
        : null
      if (neden) acik.push(`Tekrar testi olmadan kapanmış kusur: ${r['kusur']} (${neden})`)
    }
  }

  const sayim = { kullanici: 0, mergen: 0 }
  for (const r of tablo(dersler, 'ders')) {
    const bulan = fold(r['bulan'])
    if (bulan === 'kullanici') sayim.kullanici++
    else if (bulan === 'mergen') sayim.mergen++
    if (fold(r['durum']) !== 'dogrulandi') acik.push(`Doğrulanmamış ders: ${r['ders']} (${r['durum'] || 'durumsuz'})`)
    else if (!r['tekrar testi']) acik.push(`Tekrar testi olmadan doğrulanmış ders: ${r['ders']}`)
  }
  return { acik, hatalar, sayim }
}

/** Aynı makinedeki öteki etkinlik klasörlerinin dersleri: yeni denetim planı buradan başlar. */
export function oncekiDersler(dir) {
  const ust = dirname(resolve(dir))
  const kendi = basename(resolve(dir))
  const out = []
  for (const ad of readdirSync(ust).sort()) {
    const path = join(ust, ad, 'dersler.md')
    if (ad === kendi || !existsSync(path)) continue
    for (const r of tablo({ tablolar: tablolar(readFileSync(path, 'utf8'), path, []) }, 'ders')) {
      out.push({ etkinlik: ad, ders: r['ders'], test: r['tekrar testi'] })
    }
  }
  return out
}

function main(argv) {
  const dir = argv.find((a) => !a.startsWith('--'))
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) {
    console.error('Kullanım: node denetim.mjs <etkinlik-klasörü> [--plan]  (klasör bulunamadı)')
    return 2
  }
  if (argv.includes('--plan')) {
    const dersler = oncekiDersler(dir)
    if (!dersler.length) console.log('Önceki etkinliklerden ders yok.')
    for (const d of dersler) console.log(`- ${d.ders} · tekrar testi: ${d.test || 'yok'} · ${d.etkinlik}`)
    return 0
  }
  const { acik, hatalar, sayim } = denetle(dir)
  if (hatalar.length) {
    console.log('Okunamayan satırlar:')
    for (const h of hatalar) console.log(`- ${h}`)
    return 2
  }
  console.log(acik.length ? `Açık kalan ${acik.length} madde:` : 'Açık kalan yok. Bu bir onay değildir: kanıtları sen aç.')
  for (const a of acik) console.log(`- ${a}`)
  console.log(`Dersler: kullanıcının söylediği ${sayim.kullanici}, Mergen'in kendi bulduğu ${sayim.mergen}.`)
  return acik.length ? 1 : 0
}

// Bağ (sembolik bağ, klasör bağı) üzerinden çağrılınca da tanınsın: iki yol gerçek yoluyla karşılaştırılır.
function dogrudan() {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false }
}
if (process.argv[1] && dogrudan()) process.exitCode = main(process.argv.slice(2))
