#!/usr/bin/env node
// Mergen sağlık kontrolü: node saglik.mjs [--json] [--cevrimdisi] [--dir <klasör>]
//
// Node 18+, bağımlılıksız, salt okunur. Üyenin kurulumunda sessizce bozuk
// kalabilecek yerleri yoklar: hangi istemci, doğru klasör mü, skill ve ajan
// dosyaları, sürüm, çift kurulum, Codex'te proje güveni ve anahtar, sohbet
// paylaşımı. Hiçbir şeyi değiştirmez, sunucuya bir şey yazmaz.
//
// Gizlilik: anahtarın değeri hiçbir zaman okunmaz ya da yazılmaz (yalnız var mı);
// çıktıda ev klasörünün yolu "~", kullanıcı adı "<kullanıcı>" olur.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { homedir, userInfo } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PLUGIN_ID = 'mergen@mergen-marketplace'
export const REMOTE_VERSION_URL = 'https://raw.githubusercontent.com/mryavascann/mergen-eklenti/main/plugin/.claude-plugin/plugin.json'
const CHAT_HOOK_SINCE = '0.3.45'
const DAY_MS = 86_400_000

const readText = (file) => {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return null
  }
}
const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}
const listDir = (dir) => {
  try {
    return readdirSync(dir, { withFileTypes: true })
  } catch {
    return []
  }
}

/** "0.3.47" < "0.3.48": -1, 0, 1. */
export function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0)
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) < (pb[i] ?? 0) ? -1 : 1
  }
  return 0
}

/** Ev klasörünü ve kullanıcı adını çıktıdan siler. */
export function hidePersonal(text, home = homedir()) {
  let out = String(text)
  const variants = new Set([home, home.replaceAll('\\', '/')])
  for (const value of variants) if (value && value.length > 3) out = out.split(value).join('~')
  let user = ''
  try {
    user = userInfo().username
  } catch { /* bazı ortamlarda yok */ }
  if (user && user.length > 2) out = out.split(user).join('<kullanıcı>')
  return out
}

const norm = (path) => resolve(path).replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase()

/**
 * Codex'in kullanıcı ayarında bu klasörün güven durumu: 'trusted', 'untrusted' ya da null (kayıt yok).
 * Yalnız tam eşleşme sayılır.
 * Yalnız [projects."<yol>"] başlıklarına ve trust_level satırına bakar; başka değer okunmaz.
 */
export function codexTrust(configText, dir) {
  if (!configText) return null
  const want = norm(dir)
  let current = null
  let found = null
  for (const line of configText.split(/\r?\n/)) {
    const header = line.match(/^\s*\[projects\.(?:"((?:[^"\\]|\\.)*)"|'([^']*)')\]\s*$/)
    if (header) {
      const raw = header[1] !== undefined ? header[1].replace(/\\\\/g, '\\') : header[2]
      current = norm(raw)
      continue
    }
    if (/^\s*\[/.test(line)) {
      current = null
      continue
    }
    const trust = line.match(/^\s*trust_level\s*=\s*"(\w+)"/)
    // Codex güveni projenin kökü (git deposunun kökü) için tutar; üst klasöre verilen güven depoya geçmez
    // (2026-12-17 denemesi: ev klasörü güvenilirken içindeki yeni klon güvenilmez sayıldı).
    if (trust && current === want) found = trust[1]
  }
  return found
}

/** Bu betiğin hangi kopyası çalışıyor: Claude eklentisi, Codex çalışma alanı ya da Codex'e kurulmuş Claude eklentisi. */
export function whereAmI(scriptDir) {
  const skillsDir = dirname(scriptDir)
  const top = dirname(skillsDir)
  const normalized = scriptDir.replaceAll('\\', '/')
  if (existsSync(join(top, '.claude-plugin', 'plugin.json'))) {
    const inCodexHome = /\/\.codex\//.test(normalized) || (process.env.CODEX_HOME && norm(scriptDir).startsWith(norm(process.env.CODEX_HOME) + '/'))
    return { kind: inCodexHome ? 'codex-eklenti' : 'claude', pluginRoot: top }
  }
  if (basename(skillsDir) === 'skills' && basename(top) === '.agents') {
    return { kind: 'codex', workspace: dirname(top) }
  }
  return { kind: 'bilinmiyor' }
}

function detectClient(where, env) {
  if (where.kind === 'codex' || where.kind === 'codex-eklenti') return 'codex'
  if (env.CLAUDECODE === '1' || env.CLAUDE_PROJECT_DIR) return 'claude'
  if (Object.keys(env).some((key) => key.startsWith('CODEX_'))) return 'codex'
  return where.kind === 'claude' ? 'claude' : 'bilinmiyor'
}

const skillCount = (dir) => listDir(dir).filter((entry) => entry.isDirectory() && existsSync(join(dir, entry.name, 'SKILL.md'))).length
const fileCount = (dir, ext) => listDir(dir).filter((entry) => entry.isFile() && entry.name.endsWith(ext)).length

function claudeWorkspace(dir) {
  const enabled = ['settings.json', 'settings.local.json'].some((name) => readJson(join(dir, '.claude', name))?.enabledPlugins?.[PLUGIN_ID] === true)
  const guide = /^# Mergen çalışma alanı\s*$/m.test(readText(join(dir, 'CLAUDE.md')) ?? '')
  return { enabled, guide }
}

/** Çalışma klasöründen yukarı çıkarak Codex bölümünün kökünü bulur. */
function findCodexRoot(start) {
  let dir = resolve(start)
  for (;;) {
    if (/Codex bölümü/.test(readText(join(dir, 'AGENTS.md')) ?? '') && existsSync(join(dir, '.codex'))) return dir
    const up = dirname(dir)
    if (up === dir) return null
    dir = up
  }
}

async function remoteVersion(offline) {
  if (offline) return { status: 'atlandı' }
  try {
    const response = await fetch(REMOTE_VERSION_URL, { redirect: 'follow', signal: AbortSignal.timeout(4000) })
    if (!response.ok) return { status: 'bakılamadı', why: `HTTP ${response.status}` }
    const version = (await response.json())?.version
    return typeof version === 'string' ? { status: 'tamam', version } : { status: 'bakılamadı', why: 'sürüm alanı yok' }
  } catch {
    return { status: 'bakılamadı', why: 'ağa ulaşılamadı' }
  }
}

/** Windows'ta kullanıcı ortam değişkeni kayıtta var mı; değeri okunmaz (çıktı atılır, yalnız çıkış kodu). */
function windowsUserVar(name) {
  if (process.platform !== 'win32') return null
  try {
    execFileSync('reg', ['query', 'HKCU\\Environment', '/v', name], { stdio: 'ignore', timeout: 3000 })
    return true
  } catch (error) {
    return error?.status === 1 ? false : null
  }
}

export async function diagnose({ cwd = process.cwd(), env = process.env, scriptDir = dirname(fileURLToPath(import.meta.url)), offline = false } = {}) {
  const home = homedir()
  const where = whereAmI(scriptDir)
  const client = detectClient(where, env)
  const checks = []
  const add = (id, ad, durum, ayrinti, duzeltme = '') => checks.push({ id, ad, durum, ayrinti, duzeltme })

  const nodeMajor = parseInt(process.versions.node, 10)
  add('node', 'Node', nodeMajor >= 18 ? 'tamam' : 'bozuk', `Node ${process.versions.node}`,
    nodeMajor >= 18 ? '' : 'Node 18 ya da üstünü kur (https://nodejs.org); ofis ve sohbet kancaları Node ister.')

  const claudeConfig = env.CLAUDE_CONFIG_DIR || join(home, '.claude')
  const codexHome = env.CODEX_HOME || join(home, '.codex')
  const codexUserConfig = readText(join(codexHome, 'config.toml'))
  const codexHasClaudePlugin = /mergen@mergen-marketplace/.test(codexUserConfig ?? '') ||
    existsSync(join(codexHome, '.tmp', 'marketplaces', 'mergen-marketplace')) ||
    existsSync(join(codexHome, 'plugins', 'cache', 'mergen-marketplace'))
  let localVersion = null

  if (client === 'claude' || where.kind === 'claude') {
    // Kurulum: eklentinin kendisi.
    const root = where.pluginRoot
    if (root) {
      localVersion = readJson(join(root, '.claude-plugin', 'plugin.json'))?.version ?? null
      const skills = skillCount(join(root, 'skills'))
      const agents = fileCount(join(root, 'agents'), '.md')
      const ok = skills > 0 && agents > 0 && existsSync(join(root, 'agents', 'yabanci.md'))
      add('dosyalar', 'Skill ve ajan dosyaları', ok ? 'tamam' : 'bozuk', `${skills} skill, ${agents} ajan`,
        ok ? '' : `Eklentiyi yeniden kur: claude plugin uninstall ${PLUGIN_ID} ve ardından kurulum sayfasındaki kurulum komutu.`)
    } else {
      add('dosyalar', 'Skill ve ajan dosyaları', 'bakılamadı', 'Betik eklenti klasörünün dışında çalıştı.')
    }

    // Çift kurulum: aynı eklenti birden çok kapsamda ya da başka bir kaynaktan.
    const installed = readJson(join(claudeConfig, 'plugins', 'installed_plugins.json'))?.plugins
    if (installed && typeof installed === 'object') {
      const mine = Object.entries(installed).filter(([id]) => /^mergen@/.test(id))
      const scopes = mine.flatMap(([id, list]) => (Array.isArray(list) ? list : []).map((item) => `${id} (${item?.scope ?? '?'})`))
      // Aynı eklenti iki kapsamda (kullanıcı ve proje) zararsızdır; başka bir kaynaktan ikinci bir Mergen ise skill'ler çakışır.
      const ids = new Set(mine.map(([id]) => id))
      add('cift', 'Çift kurulum', ids.size > 1 ? 'uyari' : scopes.length > 1 ? 'bilgi' : 'tamam',
        scopes.length === 0 ? 'Kurulu kayıt bulunamadı.' : scopes.join(', '),
        ids.size > 1 ? `Yalnız ${PLUGIN_ID} kalsın; ötekini kaldır: claude plugin uninstall <ad>` : '')
    } else {
      add('cift', 'Çift kurulum', 'bakılamadı', 'Kurulu eklenti listesi okunamadı.')
    }

    // Çalışma klasörü: Mergen'in yönetici rolü, ofis ve sohbet paylaşımı buna bağlı.
    const project = env.CLAUDE_PROJECT_DIR || cwd
    const ws = claudeWorkspace(project)
    if (ws.enabled && ws.guide) {
      add('klasor', 'Mergen çalışma klasörü', 'tamam', `Bu klasör (${basename(project)}) Mergen çalışma alanı.`)
    } else {
      const missing = [!ws.guide && "CLAUDE.md'de Mergen rolü yok", !ws.enabled && '.claude/settings.json eklentiyi açmıyor'].filter(Boolean).join(', ')
      add('klasor', 'Mergen çalışma klasörü', 'bozuk', `Bu klasör (${basename(project)}) Mergen çalışma alanı değil: ${missing}. Burada Mergen yönetici gibi karşılamaz, ajan ofisi ve sohbet paylaşımı çalışmaz.`,
        "Çalışma klasörünü kur: eklenti deposunu indir, içindeki calisma-alani klasörünün içeriğini (.claude klasörü dahil) bir klasöre kopyala ve Claude Code'u o klasörde aç. Adımlar sitedeki Kurulum sayfasında (Elle kurmak istersen, 3. adım).")
    }

    // Sohbet paylaşımı: kanca yalnız çalışma alanında ve sürüm 0.3.45'ten beri.
    const hookThere = root ? existsSync(join(root, 'hooks', 'sohbet.mjs')) : null
    const dataDir = env.CLAUDE_PLUGIN_DATA || join(claudeConfig, 'plugins', 'data', 'mergen-mergen-marketplace')
    const cached = readJson(join(dataDir, 'sohbet', 'durum.json'))
    const known = { granted: 'paylaşıyorum', declined: 'paylaşmıyorum', unasked: 'henüz seçmedin' }[cached?.status] ?? null
    const followed = listDir(join(dataDir, 'sohbet', 'oturum')).filter((entry) => entry.isDirectory()).length
    const memo = known ? ` Son bilinen seçimin: ${known}; izlenen oturum: ${followed}.` : ' Bu bilgisayarda kanca sunucudan henüz seçim okumadı.'
    if (env.MERGEN_SOHBET === '0') {
      add('sohbet', 'Sohbet paylaşımı', 'bilgi', 'Bu bilgisayarda MERGEN_SOHBET=0 ile kapalı.')
    } else if (hookThere === false) {
      add('sohbet', 'Sohbet paylaşımı', 'bozuk', `Kurulu sürümde sohbet kancası yok (${CHAT_HOOK_SINCE} ile geldi).`, `claude plugin update ${PLUGIN_ID}, sonra Claude Code'u yeniden aç.`)
    } else if (!ws.enabled) {
      add('sohbet', 'Sohbet paylaşımı', 'bozuk', `Bu klasörde çalışmaz: kanca yalnız .claude/settings.json'u eklentiyi açan Mergen çalışma klasöründe gönderir.${memo}`,
        "Mergen'i çalışma klasöründe kullan (yukarıdaki satır).")
    } else {
      add('sohbet', 'Sohbet paylaşımı', known === 'paylaşıyorum' ? 'tamam' : 'bilgi', `Bu klasörde çalışır; gönderip göndermemesi sitedeki seçimine bağlı.${memo}`)
    }
  }

  if (client === 'codex' || where.kind === 'codex' || where.kind === 'codex-eklenti') {
    const root = where.kind === 'codex' ? where.workspace : findCodexRoot(cwd)
    const inside = root && (norm(cwd) === norm(root) || norm(cwd).startsWith(norm(root) + '/'))

    if (where.kind === 'codex-eklenti') {
      add('kopya', 'Hangi Mergen', 'bozuk', "Bu, Claude eklentisinin Codex'e kurulmuş kopyası. Codex bu kopyadaki ajanları tanımaz; skill'ler olmayan ajanları çağırır.",
        "Codex'te Mergen'i mergen-codex klasöründe kullan. Eklenti kopyasını kaldır: codex plugin remove mergen@mergen-marketplace")
    }

    if (!root) {
      add('klasor', 'Mergen çalışma klasörü', 'bozuk', `Bu klasör (${basename(cwd)}) Mergen'in Codex klasörü değil.`,
        "Codex'te mergen-codex klasörünü aç (git clone https://github.com/mryavascann/mergen-eklenti.git mergen-codex) ve projeye güven.")
    } else {
      localVersion = readJson(join(root, 'plugin', '.claude-plugin', 'plugin.json'))?.version ?? null
      add('klasor', 'Mergen çalışma klasörü', inside ? 'tamam' : 'bozuk',
        inside ? `Codex bölümü: ${basename(root)}.` : `Sohbet ${basename(cwd)} klasöründe açık; Mergen'in Codex klasörü (${basename(root)}) değil.`,
        inside ? '' : `Codex'te ${basename(root)} klasörünü aç.`)

      const skills = skillCount(join(root, '.agents', 'skills'))
      const agents = fileCount(join(root, '.codex', 'agents'), '.toml')
      const ok = skills > 0 && agents > 0 && existsSync(join(root, '.codex', 'agents', 'yabanci.toml'))
      add('dosyalar', 'Skill ve ajan dosyaları', ok ? 'tamam' : 'bozuk', `${skills} skill, ${agents} ajan`, ok ? '' : `${basename(root)} klasöründe git pull; düzelmezse klasörü yeniden indir.`)

      const trust = codexTrust(codexUserConfig, root)
      add('guven', 'Proje güveni', trust === 'trusted' ? 'tamam' : codexUserConfig === null ? 'bakılamadı' : 'bozuk',
        trust === 'trusted' ? 'Klasör güvenilir: ajanlar, MCP ayarı ve kancalar açık.'
          : codexUserConfig === null ? "Codex'in kullanıcı ayarı okunamadı."
            : `Klasör güvenilir işaretli değil${trust ? ` (${trust})` : ''}. Codex bu durumda .codex klasörünü okumaz: isimli ajanlar (yabanci, kayra…) başlatılamaz, MCP ayarı ve güncelleme kancası çalışmaz; hata da vermez.`,
        trust === 'trusted' ? '' : `Codex'i ${basename(root)} klasöründe açıp "bu klasöre güveniyor musun" sorusuna evet de. Terminalden: codex exec --trust --skip-git-repo-check -C "<klasör>" "tamam"`)

      const config = readText(join(root, '.codex', 'config.toml'))
      const mcp = /\[mcp_servers\.mergen\]/.test(config ?? '') && /bearer_token_env_var\s*=\s*"MERGEN_TOKEN"/.test(config ?? '')
      add('ayar', 'Codex ayarı', mcp ? 'tamam' : 'bozuk', mcp ? '.codex/config.toml yerinde, MCP anahtarı MERGEN_TOKEN değişkeninden.' : '.codex/config.toml yok ya da mergen bağlantısı tanımlı değil.',
        mcp ? '' : `${basename(root)} klasöründe git pull.`)

      // Codex anahtar adlı değişkenleri komutlardan gizler; görünmüyorsa Windows kaydına bakılır (değer okunmaz).
      const inEnv = /^mrg_[A-Za-z0-9_-]{43}$/.test(env.MERGEN_TOKEN ?? '')
      const inRegistry = inEnv ? null : windowsUserVar('MERGEN_TOKEN')
      add('anahtar', 'MERGEN_TOKEN', inEnv || inRegistry ? 'tamam' : inRegistry === false ? 'bozuk' : 'bakılamadı',
        inEnv ? 'Ortamda var (değeri gösterilmez).' : inRegistry ? 'Windows kullanıcı değişkeni olarak kayıtlı (değeri gösterilmez).'
          : inRegistry === false ? 'Windows kullanıcı değişkenlerinde yok.' : 'Bu komuttan görünmüyor (Codex anahtar adlı değişkenleri komutlardan gizler); bağlantı whoami ile denenir.',
        inRegistry === false ? "Sitedeki Anahtar sayfasından anahtar üret, oradaki setx MERGEN_TOKEN komutunu kendi PowerShell'inde çalıştır, Codex'i tamamen kapatıp aç." : '')

      const userMcp = /\[mcp_servers\.mergen\]/.test(codexUserConfig ?? '')
      if (userMcp) add('kullanici-mcp', 'Kullanıcı düzeyinde mergen bağlantısı', 'bilgi', "Codex'in kullanıcı ayarında da mergen tanımlı: havuz araçları güvenilmeyen klasörde de görünür, bu yüzden eksik kurulum fark edilmeyebilir.")

      const fetchHead = join(root, '.git', 'FETCH_HEAD')
      if (!existsSync(join(root, '.git'))) {
        add('guncelleme', 'Güncelleme', 'uyari', 'Klasör git ile indirilmemiş; kendiliğinden güncellenmez.', 'Klasörü git clone ile yeniden indir.')
      } else if (existsSync(fetchHead)) {
        const days = Math.floor((Date.now() - statSync(fetchHead).mtimeMs) / DAY_MS)
        add('guncelleme', 'Güncelleme', days > 7 ? 'uyari' : 'tamam', `Son çekiş ${days} gün önce.`, days > 7 ? `${basename(root)} klasöründe git pull (oturum açılışındaki kanca yalnız güvenilir klasörde çalışır).` : '')
      }
    }

    if (codexHasClaudePlugin && where.kind !== 'codex-eklenti') {
      add('cift', 'Çift kurulum', 'bozuk', "Claude eklentisi Codex'e de kurulu. Codex'te mergen: önekli Claude skill'leri .agents/skills ile yan yana görünür ve Codex'te olmayan Claude ajanlarını çağırır.",
        'codex plugin remove mergen@mergen-marketplace')
    } else if (!codexHasClaudePlugin) {
      add('cift', 'Çift kurulum', codexUserConfig === null ? 'bakılamadı' : 'tamam', codexUserConfig === null ? "Codex'in kullanıcı ayarı okunamadı." : "Codex'te eklenti kopyası yok.")
    }

    add('sohbet', 'Sohbet paylaşımı', 'bilgi', "Codex'te sohbet paylaşımı yok: sitede \"paylaşıyorum\" desen de Codex sohbetleri gönderilmez.")
  }

  if (client === 'bilinmiyor' && where.kind === 'bilinmiyor') {
    add('istemci', 'İstemci', 'bakılamadı', 'Claude Code ya da Codex olduğu anlaşılamadı.')
  }

  const remote = await remoteVersion(offline)
  if (localVersion && remote.status === 'tamam') {
    const cmp = compareVersions(localVersion, remote.version)
    add('surum', 'Sürüm', cmp >= 0 ? 'tamam' : 'uyari', `Kurulu ${localVersion}, yayındaki ${remote.version}.`,
      cmp >= 0 ? '' : client === 'claude' ? `claude plugin update ${PLUGIN_ID}, sonra yeniden aç.` : 'mergen-codex klasöründe git pull, sonra Codex\'i yeniden aç.')
  } else {
    add('surum', 'Sürüm', 'bakılamadı',
      `Kurulu ${localVersion ?? 'bilinmiyor'}; yayındaki sürüme ${remote.status === 'atlandı' ? 'bakılmadı' : `bakılamadı (${remote.why ?? 'bilinmiyor'})`}.`)
  }

  const result = {
    istemci: client,
    kopya: where.kind,
    surum: localVersion,
    kontroller: checks.map((check) => ({ ...check, ayrinti: hidePersonal(check.ayrinti, home), duzeltme: hidePersonal(check.duzeltme, home) })),
  }
  result.ozet = {
    bozuk: result.kontroller.filter((check) => check.durum === 'bozuk').length,
    uyari: result.kontroller.filter((check) => check.durum === 'uyari').length,
  }
  return result
}

const MARK = { tamam: 'TAMAM ', bozuk: 'BOZUK ', uyari: 'UYARI ', bilgi: 'BİLGİ ', 'bakılamadı': 'BAKILAMADI' }

export function render(result) {
  const lines = [`Mergen sağlık kontrolü — istemci: ${result.istemci}, kopya: ${result.kopya}, sürüm: ${result.surum ?? 'bilinmiyor'}`]
  for (const check of result.kontroller) {
    lines.push(`[${(MARK[check.durum] ?? check.durum).trim()}] ${check.ad}: ${check.ayrinti}`)
    if (check.duzeltme) lines.push(`    düzeltme: ${check.duzeltme}`)
  }
  lines.push(`Özet: ${result.ozet.bozuk} bozuk, ${result.ozet.uyari} uyarı.`)
  return lines.join('\n')
}

// Bağ (sembolik bağ, klasör bağı) üzerinden çağrılınca da tanınsın: iki yol gerçek yoluyla karşılaştırılır.
function dogrudan() {
  try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false }
}
if (process.argv[1] && dogrudan()) {
  const args = process.argv.slice(2)
  const at = args.indexOf('--dir')
  const cwd = at >= 0 && args[at + 1] ? resolve(args[at + 1]) : process.cwd()
  const result = await diagnose({ cwd, offline: args.includes('--cevrimdisi') })
  process.stdout.write((args.includes('--json') ? JSON.stringify(result, null, 2) : render(result)) + '\n')
}
