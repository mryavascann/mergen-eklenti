#!/usr/bin/env node
// İncelenecek yabancı deponun kopyasını ajan için güvenli hâle getirir. Proje klasöründen çalışır, kopyanın içinden değil.
//   node kopya-temizle.mjs mergen/guvenlik-<kisa-ad>/kopya          depo alınınca
//   node kopya-temizle.mjs mergen/guvenlik-<kisa-ad>/kopya --git    bağımlılıklar inince
// Sildikleri:
//   - ajan talimat dosyaları: ajan programı onları talimat sayıp kendiliğinden yükler, kötü niyetli depo ajanı onlarla yönlendirebilir
//   - kopyanın dışını gösteren bağlantılar: okununca dışarıdaki dosya (örneğin .env) okunmuş olur
//   - --git ile .git ve HEAD dosyaları: .git'in ayarına yazılmış bir satır, `git status` çalışınca bu bilgisayarda komut çalıştırabilir;
//     .git gidince git, içinde HEAD duran sıradan bir klasörü de depo sayıp onun ayarını okur
// Yanlış yerde çalışıp kendi talimatlarımızı silmesin diye yalnız mergen/guvenlik-…/kopya adlı gerçek klasörü kabul eder.
// Önce indiren kabı kapatır: kopyaya yazabilen bir kap açık kalsaydı, silme sürerken klasörün yerine bağlantı koyup dışarıyı sildirebilirdi.
// Çıkış: 0 tamam, 1 temizlik eksik (kopya incelenmez), 2 yanlış klasör.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const TALIMAT = new Set([
  'agents.md', 'agents.override.md', 'claude.md', 'claude.local.md', 'gemini.md', 'qwen.md', 'crush.md', 'crush.local.md', 'copilot-instructions.md',
  '.claude', '.agent', '.agents', '.codex', '.opencode', '.gemini', '.qwen', '.crush', '.goose', '.goosehints', '.pi', '.cursor', '.cursorrules',
  '.windsurf', '.windsurfrules', '.cline', '.clinerules', '.vscode', '.mcp.json', 'opencode.json', 'opencode.jsonc', 'crush.json', '.crush.json',
])
const GITHUB = new Set(['instructions', 'agents', 'skills', 'hooks', 'prompts', 'chatmodes']) // yalnız .github içindeyken; iş akışları kalır

const sade = (ad) => ad.normalize('NFKC').toLowerCase() // macOS, içinde uzun s (ſ) olan adı düz s ile açar
const gercekYol = realpathSync.native // öbürü "bag/.." parçasında bağlantıyı izlemez, dışarı bakan hedefi içeride sanır
const KOPYA_ICI = /[\\/]mergen[\\/]guvenlik-[^\\/]+[\\/]kopya[\\/]/
const kopyaMi = (yol) => basename(yol) === 'kopya' && basename(dirname(yol)).startsWith('guvenlik-') && basename(dirname(dirname(yol))) === 'mergen'

/**
 * Bağlantı da reddedilir: "kopya" başka bir klasörü gösteriyorsa silinen orası olur.
 * Kopyanın içinden çalışılmaz: göreli yol, deponun koyduğu sahte bir mergen/guvenlik-…/kopya'yı gösterebilir;
 * Windows da docker.exe'yi önce bulunulan klasörde arar.
 */
export function kopyaKlasoru(arg) {
  try {
    const yol = resolve(arg), gercek = gercekYol(yol)
    if ([gercekYol(process.cwd()), dirname(gercek)].some((k) => KOPYA_ICI.test(k + sep))) return null
    return kopyaMi(yol) && lstatSync(yol).isDirectory() && kopyaMi(gercek) ? gercek : null
  } catch { return null }
}

/** Bağımlılık indiren kabın adı: kopyaya yazabilen tek kap odur, adıyla bulunup kapatılır. */
export const kapAdi = (kopya) => 'mergen-indir-' + createHash('sha256').update(kopya).digest('hex').slice(0, 12)

/** Başlayıp bitmemiş indirmenin izi; içinde kabı açan programın adı yazar. Kopyanın dışında durur, kap ona dokunamaz. */
export const indirmeIzi = (kopya) => join(dirname(kopya), 'indiriliyor')

/**
 * İndiren kabı kapatır; hâlâ açıksa false döner. Komut zaman aşımıyla kesilince kap yaşamayı sürdürebilir.
 * Kap programı cevap vermiyorsa ya da indirirken başkası kullanıldıysa kapandığı görülemez: yarım kalmış indirmenin izi varsa kap açık sayılır.
 */
export function indireniKapat(kopya) {
  const program = process.env.KAP_PROGRAM || 'docker', iz = indirmeIzi(kopya), yarim = existsSync(iz)
  if (yarim && readFileSync(iz, 'utf8') !== program) return false
  const calis = (...arg) => spawnSync(program, arg, { encoding: 'utf8' })
  calis('rm', '-f', kapAdi(kopya))
  const s = calis('ps', '-q', '--filter', `name=${kapAdi(kopya)}`)
  if (s.status !== 0) return !yarim
  if (s.stdout.trim()) return false
  rmSync(iz, { force: true })
  return true
}

/** Hedefi olmayan bağlantı da dışarıyı gösteriyor sayılır: hedef sonradan oluşabilir. */
const disariBakar = (yol, kok) => { try { return !(gercekYol(yol) + sep).startsWith(kok + sep) } catch { return true } }

/** Silinenlerin yalnız adını, kalanların yalnız sayısını tutar: yolun geri kalanı yabancı deponun yazdığı metindir, ekrana basılmaz. */
function temizle(klasor, is) {
  let icerik
  try {
    if (gercekYol(klasor) !== klasor) throw new Error('klasörün yerine bağlantı konmuş')
    icerik = readdirSync(klasor, { withFileTypes: true })
  } catch { is.kalan++; return }
  const github = sade(basename(klasor)) === '.github'
  for (const e of icerik) {
    if (e.name.includes('\ufffd')) { is.kalan++; continue } // adı çözülemedi: bu yol başka bir dosyayı gösterebilir
    const yol = join(klasor, e.name), ad = sade(e.name), git = ad === '.git', bag = e.isSymbolicLink()
    const talimat = TALIMAT.has(ad) || (github && GITHUB.has(ad)) || (bag && ad === '.github'), depo = is.git && (git || (ad === 'head' && !e.isDirectory()))
    const sil = talimat || depo ? ad : bag && disariBakar(yol, is.kok) ? 'dışarıyı gösteren bağlantı' : null
    try {
      if (sil) { rmSync(yol, { recursive: true }); is.sayim[sil] = (is.sayim[sil] ?? 0) + 1 }
      else if (e.isDirectory() && !git) temizle(yol, is) // bağlantılar klasör sayılmaz, içine girilmez
    } catch { is.kalan++ }
  }
}

function main(arg) {
  const kok = kopyaKlasoru(arg.find((a) => a !== '--git'))
  if (!kok) {
    console.error('yalnız mergen/guvenlik-<kisa-ad>/kopya klasörünü temizler ve proje klasöründen çalışır, kopyanın içinden değil: node kopya-temizle.mjs <kopya klasörü> [--git]')
    return 2
  }
  if (!indireniKapat(kok)) {
    console.error('Bağımlılık indiren kap kapanmadı ya da kapandığı görülemedi, hiçbir şey silinmedi. Kap programı açık mı, indirirken yazılan KAP_PROGRAM burada da yazıldı mı? Temizlik eksik: bu kopya incelenmez.')
    return 1
  }
  const is = { kok, git: arg.includes('--git'), sayim: {}, kalan: 0 }
  temizle(kok, is)
  const sayim = Object.entries(is.sayim), toplam = sayim.reduce((t, [, n]) => t + n, 0)
  console.log(toplam ? `${toplam} dosya ya da klasör silindi: ${sayim.map(([ad, n]) => `${ad} (${n})`).join(', ')}` : 'ajan dosyası yok')
  if (is.kalan) console.error(`${is.kalan} yer okunamadı ya da silinemedi. Temizlik eksik: bu kopya incelenmez.`)
  return is.kalan ? 1 : 0
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2))
