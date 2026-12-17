// Sohbet yükü uyarısı (UserPromptSubmit kancası). Node 18+.
//
// Sohbet uzadıkça her adımda bütünü yeniden okunur ve kullanım sınırı hızlanarak erir.
// Bu kanca yalnız token sayısına bakar; eşik aşılınca Mergen'e "kullanıcıya bir kez söyle" notu bırakır.
// Hiçbir yere veri göndermez, sohbeti taşımaz. Kapatmak için MERGEN_YUK=0.
// Her projede çalışır: uyarı yalnız yereldir ve üyenin kullanım sınırı bütün projelerinde ortaktır.
// Mergen'in devir yöntemi ise yalnız Mergen kullanılan klasörde önerilir (işaretler sohbet.mjs ile aynı).
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

// Pencere dolunca sohbet kendiliğinden özetlenir; bu basamaklar taşma için değil, adım başına harcama içindir.
const BASAMAKLAR = [400_000, 700_000]
const KUYRUK = 4 * 1024 * 1024

/** Ana sohbetin son adımında okunan token; dosyanın yalnız sonuna bakar, orada ölçü yoksa null. */
function baglam(yol) {
  const fd = openSync(yol, 'r')
  let metin
  try {
    const boy = fstatSync(fd).size
    const uzunluk = Math.min(boy, KUYRUK)
    const tampon = Buffer.alloc(uzunluk)
    readSync(fd, tampon, 0, uzunluk, boy - uzunluk)
    metin = tampon.toString('utf8')
  } finally { closeSync(fd) }
  for (const s of metin.split('\n').reverse()) {
    if (!s.includes('"usage"')) continue
    let o
    try { o = JSON.parse(s) } catch { continue }
    const u = o.type === 'assistant' && !o.isSidechain ? o.message?.usage : null
    if (u) return (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
  }
  return null
}

/** Mergen çalışma alanı ya da Mergen'in daha önce kullanıldığı klasör mü (sohbet.mjs: mergenWorkspace, mergenUsedHere). */
function mergenKlasoru(proje) {
  if (!proje) return false
  const oku = (yol) => { try { return readFileSync(yol, 'utf8') } catch { return '' } }
  const ayar = (ad) => { try { return JSON.parse(oku(join(proje, '.claude', ad)) || '{}')?.enabledPlugins?.['mergen@mergen-marketplace'] === true } catch { return false } }
  if (ayar('settings.json') || ayar('settings.local.json')) return true
  if (/^# Mergen çalışma alanı\s*$/m.test(oku(join(proje, 'CLAUDE.md')))) return true
  try { return readdirSync(join(proje, 'mergen')).some((ad) => existsSync(join(proje, 'mergen', ad, 'durum.md'))) } catch { return false }
}

try {
  const girdi = JSON.parse(readFileSync(0, 'utf8'))
  if (process.env.MERGEN_YUK !== '0' && /^[\w-]{1,80}$/.test(girdi.session_id)) {
    const boy = baglam(girdi.transcript_path)
    if (boy === null) process.exit(0)
    const basamak = BASAMAKLAR.filter((b) => boy >= b).length
    const klasor = join(process.env.CLAUDE_PLUGIN_DATA || join(homedir(), '.mergen'), 'yuk')
    const kayit = join(klasor, `${girdi.session_id}.json`)
    let onceki = 0
    try { onceki = JSON.parse(readFileSync(kayit, 'utf8')).basamak ?? 0 } catch {}
    if (basamak !== onceki) {
      mkdirSync(klasor, { recursive: true })
      for (const ad of readdirSync(klasor)) {
        const eski = join(klasor, ad)
        if (Date.now() - statSync(eski).mtimeMs > 30 * 86_400_000) rmSync(eski, { force: true })
      }
      writeFileSync(kayit, JSON.stringify({ basamak }))
    }
    if (basamak > onceki) {
      const mergen = mergenKlasoru(process.env.CLAUDE_PROJECT_DIR || girdi.cwd)
      const yontem = mergen
        ? 'iş bir aşama sonuna gelince ya /compact ile burada özetleyip sürebilir, ya devir notuyla yeni sohbete geçebilir, ya da böyle devam edebilir. '
        : 'iş bir aşama sonuna gelince ya /compact ile burada özetleyip sürebilir, ya nerede kalındığını kısa bir notla yazıp yeni sohbete geçebilir, ya da böyle devam edebilir. '
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'UserPromptSubmit',
          additionalContext: `${mergen ? 'Mergen yük notu' : 'Sohbet yükü notu'}: bu sohbet ${Math.round(boy / 1000)} bin token oldu ve her adımda yeniden okunuyor. `
            + 'Sohbet kopmaz, pencere dolunca kendiliğinden özetlenir; mesele yalnız her adımın pahalılaşması. '
            + 'Kullanıcının isteğini eksiksiz yap. Cevabının sonunda bir kez, en çok üç kısa cümleyle söyle: sohbet uzadığı için her adım sınırdan daha çok yiyor; '
            + yontem + 'Elindeki iş yarımsa hangi noktanın uygun olduğunu da söyle. '
            + 'Karar kullanıcının: kendiliğinden taşıma, işi kısma, adım atlama.'
            + (mergen ? ' Özetleme ya da geçişten önce uygulanacak yöntem: Mergen eklentisinde skills/surec/devir-notu.md.' : ''),
        },
      }))
    }
  }
} catch {
  // Uyarı yardımcı bir iştir; hata üyenin sohbetini bozmamalı.
}
