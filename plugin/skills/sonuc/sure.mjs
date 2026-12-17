#!/usr/bin/env node
// Bir çalışma klasörünün yerel sohbet kaydından kullanıcının ileti zamanlarını sayar.
//   node sure.mjs <çalışma-klasörü> [--oturum <kimlik,kimlik>] [--baslangic <tarih>] [--bitis <tarih>] [--metin] [--kayit <kayıt-klasörü>]
//   node sure.mjs --kimlik     bu sohbetin kimliği (durum.md'ye yazmak için)
// Yöntem: surec/darbogaz.md. Yalnız okur, hiçbir yere göndermez. Aynı klasörde birden çok
// etkinlik yürüyebilir: ölçüm etkinliğin oturumlarıyla ya da tarih aralığıyla süzülür. İleti
// metni yalnız --metin verilirse, yalnız süzgeçle ve yalnız bu ekrana basılır.
// 15 dakikadan uzun ara 5 dakika sayılır. Codex kayıtları desteklenmez (biçimi kararlı değil).
// Çıkış: 0 ölçüldü, 1 kayıt ya da ileti bulunamadı (ölçülemedi), 2 kullanım hatası.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DK = 60_000
const UZUN_ARA = 15 * DK
const ARA_PAYI = 5 * DK
const SAYILMAZ = ['[Request interrupted', '<local-command', '<command-', '<system-reminder', '<task-notification']

/**
 * Kayıt kökü: CLAUDE_CONFIG_DIR, yoksa eklentinin kurulduğu yapılandırma klasörü
 * (betiğin üst klasörlerinden `projects` ve `plugins` ikisini birden taşıyan ilki).
 * Bulunamazsa (örneğin Codex'te ya da depodan çalıştırınca) null: süre ölçülemez.
 */
export function kayitKoku(env = process.env, buradan = dirname(fileURLToPath(import.meta.url))) {
  if (env.CLAUDE_CONFIG_DIR) return env.CLAUDE_CONFIG_DIR
  for (let d = buradan; dirname(d) !== d; d = dirname(d)) {
    if (existsSync(join(d, 'projects')) && existsSync(join(d, 'plugins'))) return d
  }
  return null
}

/** Çalışma klasörünün kayıtları: <kök>/projects/<klasör yolu, harf ve rakam dışı "-">. */
export function kayitKlasoru(calisma, kok) {
  return kok ? join(kok, 'projects', resolve(calisma).replace(/[^a-zA-Z0-9]/g, '-')) : null
}

/** Satır insanın yazdığı bir iletiyse metnini, değilse null döner. */
function insanMetni(o) {
  if (o.type !== 'user' || o.isSidechain || o.isMeta || o.message?.role !== 'user') return null
  if (o.origin && o.origin.kind !== 'human') return null
  const c = o.message.content
  let metin
  if (typeof c === 'string') metin = c
  else if (Array.isArray(c)) {
    if (c.some((p) => p?.type === 'tool_result')) return null
    metin = c.filter((p) => p?.type === 'text').map((p) => p.text).join('\n')
  } else return null
  const bas = metin.trimStart()
  if (!bas || SAYILMAZ.some((s) => bas.startsWith(s))) return null
  return metin
}

/** Kayıt klasöründeki .jsonl dosyalarından kullanıcı iletilerini zaman sırasıyla döner. */
export function oku(dir) {
  const iletiler = []
  const gorulen = new Set()
  let bozuk = 0
  for (const dosya of readdirSync(dir).filter((f) => f.endsWith('.jsonl')).sort()) {
    for (const satir of readFileSync(join(dir, dosya), 'utf8').split('\n')) {
      if (!satir.trim()) continue
      let o
      try { o = JSON.parse(satir) } catch { bozuk++; continue }
      if (!o || typeof o !== 'object') { bozuk++; continue }
      const metin = insanMetni(o)
      const zaman = Date.parse(o.timestamp)
      if (metin === null || Number.isNaN(zaman)) continue
      if (o.uuid && gorulen.has(o.uuid)) continue
      if (o.uuid) gorulen.add(o.uuid)
      iletiler.push({ zaman, metin, oturum: dosya.replace(/\.jsonl$/, '') })
    }
  }
  iletiler.sort((a, b) => a.zaman - b.zaman)
  return { iletiler, bozuk }
}

/** İki ileti arasında sayılan süre; 15 dakikadan uzun ara 5 dakika sayılır. */
const sayilan = (ara) => (ara > UZUN_ARA ? ARA_PAYI : ara)

/** Ardışık iletiler arasındaki süre; 15 dakikadan uzun ara 5 dakika sayılır. */
export function etkinSure(zamanlar) {
  const z = [...zamanlar].sort((a, b) => a - b)
  let toplam = 0
  for (let i = 1; i < z.length; i++) toplam += sayilan(z[i] - z[i - 1])
  return toplam
}

/** "2026-12-01" günün başı (bitişte sonu), saatli değer olduğu gibi; anlaşılmazsa NaN. */
function tarih(deger, son) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(deger ?? '')) {
    const [y, a, g] = deger.split('-').map(Number)
    return son ? new Date(y, a - 1, g, 23, 59, 59, 999).getTime() : new Date(y, a - 1, g).getTime()
  }
  return /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(deger ?? '') ? Date.parse(deger) : NaN
}

const DEGERLI = ['--kayit', '--oturum', '--baslangic', '--bitis']
const KULLANIM = 'Kullanım: node sure.mjs <çalışma-klasörü> [--oturum <kimlik,kimlik>] [--baslangic <tarih>] [--bitis <tarih>] [--metin] [--kayit <kayıt-klasörü>] | --kimlik'

function main(argv, env = process.env) {
  if (argv.includes('--kimlik')) {
    const kimlik = env.CLAUDE_CODE_SESSION_ID
    if (/^[\w-]{8,80}$/.test(kimlik ?? '')) { console.log(kimlik); return 0 }
    console.log('Bu sohbetin kimliği görünmüyor. durum.md\'deki Başlangıç tarihiyle ölç (--baslangic).')
    return 1
  }
  const secenek = {}
  const konum = []
  for (let i = 0; i < argv.length; i++) {
    if (DEGERLI.includes(argv[i])) {
      if (argv[i + 1] === undefined) { console.error(`${argv[i]} bir değer ister.\n${KULLANIM}`); return 2 }
      secenek[argv[i].slice(2)] = argv[++i]
    } else if (argv[i] === '--metin') secenek.metin = true
    else if (argv[i].startsWith('--')) { console.error(`Bilinmeyen seçenek: ${argv[i]}\n${KULLANIM}`); return 2 }
    else konum.push(argv[i])
  }
  const calisma = konum[0]
  if (!calisma && !secenek.kayit) { console.error(KULLANIM); return 2 }
  const oturumlar = secenek.oturum?.split(',').map((s) => s.trim()).filter(Boolean)
  if (oturumlar && (!oturumlar.length || oturumlar.some((o) => !/^[\w-]{8,80}$/.test(o)))) {
    console.error('--oturum: virgülle ayrılmış, en az 8 karakterlik oturum kimlikleri (durum.md\'deki Sohbetler satırı).'); return 2
  }
  const bas = secenek.baslangic === undefined ? -Infinity : tarih(secenek.baslangic, false)
  const bit = secenek.bitis === undefined ? Infinity : tarih(secenek.bitis, true)
  if (Number.isNaN(bas) || Number.isNaN(bit)) { console.error('Tarih biçimi: 2026-12-01 ya da 2026-12-01T14:30.'); return 2 }
  const suzgec = Boolean(oturumlar) || secenek.baslangic !== undefined
  // Metin süzgeçsiz okunursa aynı klasördeki başka etkinliklerin ve ilgisiz sohbetlerin metni de açılır.
  if (secenek.metin && !suzgec) { console.error('--metin yalnız --oturum ya da --baslangic ile çalışır: yalnız bu etkinliğin iletileri açılır.'); return 2 }

  const dir = secenek.kayit ?? kayitKlasoru(calisma, kayitKoku())
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) {
    console.log(`Süre ölçülemedi: kayıt bulunamadı${dir ? ` (${dir})` : ''}. --kayit ile klasörü verebilirsin.`)
    return 1
  }
  const { iletiler: hepsi, bozuk } = oku(dir)
  const iletiler = hepsi.filter((m) => m.zaman >= bas && m.zaman <= bit &&
    (!oturumlar || oturumlar.some((o) => m.oturum === o || (m.oturum.startsWith(o)))))
  if (!iletiler.length) {
    console.log(`Süre ölçülemedi: ${hepsi.length ? 'süzgece uyan' : 'kayıtta'} kullanıcı iletisi yok.`)
    return 1
  }
  const dk = Math.round(etkinSure(iletiler.map((m) => m.zaman)) / DK)
  const saat = (t) => new Date(t).toISOString().slice(0, 16).replace('T', ' ')
  console.log(`${iletiler.length} ileti · ${saat(iletiler[0].zaman)} – ${saat(iletiler.at(-1).zaman)} (UTC) · etkin süre: ${dk} dk${suzgec ? '' : ' · süzgeçsiz: klasördeki bütün sohbetler'}`)
  if (bozuk) console.log(`Okunamayan satır: ${bozuk}`)
  iletiler.forEach((m, n) => {
    const gecen = n ? Math.round(sayilan(m.zaman - iletiler[n - 1].zaman) / DK) : 0
    const tek = m.metin.replace(/\s+/g, ' ').trim()
    console.log(`${n + 1} | ${saat(m.zaman)} | ${m.oturum.slice(0, 8)} | +${gecen} dk${secenek.metin ? ` | ${tek.length > 200 ? tek.slice(0, 200) + '…' : tek}` : ''}`)
  })
  return 0
}

function dogrudan() {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false }
}
if (process.argv[1] && dogrudan()) process.exitCode = main(process.argv.slice(2))
