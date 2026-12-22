#!/usr/bin/env node
// Bir sayfanın ekran görüntüsünü çeker ve göze çarpan kusurları ölçer.
//   node ekran.mjs <adres ya da dosya.html> <resim klasörü> [1366x650 …]
// Boy verilmezse dizüstü (1366x650), geniş ekran (1920x1080) ve telefon (390x844) çekilir.
// Kurulu Edge ya da Chrome'u boş bir profille, görünmeden açar; bitince profili siler.
// Ölçü göz yerine geçmez: resme bakılmadan "ekran tamam" denmez.
// Resim yalnız ilk ekranı gösterir; alttaki bölüm için boyu uzat (1366x3000).
// Çıkış: 0 çekildi, 1 sayfa açılamadı, 2 kullanım, 3 tarayıcı ya da Node 22 yok, 4 süre doldu.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const BOYLAR = ['1366x650', '1920x1080', '390x844']
const SURE = 90_000
const PROFIL = 'mergen-ekran-profil-'
const bekle = (ms) => new Promise((r) => setTimeout(r, ms))

/** Kurulu tarayıcının yolu; TARAYICI ortam değişkeni önce gelir. */
export function tarayiciBul() {
  const program = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean)
  return [
    process.env.TARAYICI,
    ...program.map((p) => join(p, 'Microsoft/Edge/Application/msedge.exe')),
    ...program.map((p) => join(p, 'Google/Chrome/Application/chrome.exe')),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
  ].find((p) => p && existsSync(p))
}

/** Sayfanın içinde koşar (metne çevrilip gönderilir), dışarıdan hiçbir şey kullanamaz. */
function olc(w, h) {
  const kok = document.documentElement
  const ad = (e) => (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
  const kirpar = (deger) => deger === 'hidden' || deger === 'clip'
  const gorunen = [...document.body.querySelectorAll('*')].filter((e) => {
    const r = e.getBoundingClientRect()
    return r.width > 1 && r.height > 1 && e.checkVisibility({
      opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true,
    })
  })

  // Düğme gibi duran bağlantı da düğmedir: dolgusu ve zemini ya da çerçevesi vardır.
  const dugmeler = gorunen.filter((e) => {
    if (e.matches('button, [role=button], input[type=submit]')) return true
    const s = getComputedStyle(e)
    return e.matches('a') && parseFloat(s.paddingLeft) >= 8
      && (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0)
  }).map((e) => ({ ad: ad(e), alt: Math.round(e.getBoundingClientRect().bottom) }))

  // Sayfanın yan kenarından çıkanlar; kaydırılan ya da kırpılan bir kutunun içindekiler sayılmaz.
  const cikan = gorunen.filter((e) => {
    const r = e.getBoundingClientRect()
    if (r.right <= w + 1 && r.left >= -1) return false
    for (let p = e.parentElement; p && p !== document.body && p !== kok; p = p.parentElement) {
      if (getComputedStyle(p).overflowX !== 'visible') return false
    }
    return true
  })
  const tasan = cikan.filter((e) => !cikan.includes(e.parentElement)).map(ad)

  // Yazının görünen parçası: kırpan ya da kaydırılan kutunun (kendi kutusu dahil) dışında kalanı sayılmaz: kapalı akordeon, kaydırılan liste, kısaltılmış adres.
  // Kaydırılamayan bir üst kutu yazının bir ucunu kesiyorsa `kesildi`; bütünü gizliyse kusur değildir.
  const yazi = (e) => {
    const aralik = document.createRange()
    aralik.selectNodeContents(e)
    const { left, right, top, bottom } = aralik.getBoundingClientRect()
    const k = { left, right, top, bottom }
    let kesildi = false, konum = 'static'
    for (let p = e; p && p !== document.body && p !== kok && konum !== 'fixed'; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (konum === 'absolute' && s.position === 'static') continue // bu kutu onu kırpmaz
      if (s.position !== 'static') konum = s.position
      const r = p.getBoundingClientRect()
      if (s.overflowX !== 'visible') {
        if (p !== e && kirpar(s.overflowX) && (k.right > r.right + 4 || k.left < r.left - 4)) kesildi = true
        k.left = Math.max(k.left, r.left); k.right = Math.min(k.right, r.right)
      }
      if (s.overflowY !== 'visible') {
        if (p !== e && kirpar(s.overflowY) && (k.bottom > r.bottom + 6 || k.top < r.top - 6)) kesildi = true
        k.top = Math.max(k.top, r.top); k.bottom = Math.min(k.bottom, r.bottom)
      }
    }
    return { e, ad: ad(e), k, kesildi, acik: k.right - k.left > 4 && k.bottom - k.top > 4 }
  }
  const yazili = gorunen.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).slice(0, 2000).map(yazi).filter((y) => y.acik)
  const kesik = yazili.filter(({ e, kesildi }) => {
    const s = getComputedStyle(e)
    return kesildi || (kirpar(s.overflowX) && e.scrollWidth > e.clientWidth + 1) || (kirpar(s.overflowY) && e.scrollHeight > e.clientHeight + 2)
  }).map((y) => y.ad)

  const kutular = yazili.filter((y) => !yazili.some((d) => d !== y && y.e.contains(d.e))).slice(0, 400)
  const ustuste = []
  kutular.forEach((a, i) => kutular.slice(i + 1).forEach((b) => {
    const en = Math.min(a.k.right, b.k.right) - Math.max(a.k.left, b.k.left)
    const boy = Math.min(a.k.bottom, b.k.bottom) - Math.max(a.k.top, b.k.top)
    if (en > 4 && boy > 4 && a.ad !== b.ad) ustuste.push(`${a.ad} / ${b.ad}`)
  }))

  return {
    genislik: innerWidth,
    yana: Math.max(0, kok.scrollWidth - w),
    ilk: dugmeler.filter((d) => d.alt > 0 && d.alt <= h).slice(0, 4),
    altta: dugmeler.filter((d) => d.alt > h).slice(0, 2),
    tasan: tasan.slice(0, 5), kesik: kesik.slice(0, 5), ustuste: ustuste.slice(0, 5),
  }
}

/** Tarayıcının denetim kanalı. Kanal kapanırsa bekleyen her istek hataya düşer, asılı kalmaz. */
async function baglan(adres) {
  const ws = new WebSocket(adres)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('tarayıcıya bağlanılamadı')) })
  const bekleyen = new Map(), hatalar = [], durulan = new Set()
  let no = 0
  ws.onclose = () => { for (const { j } of bekleyen.values()) j(new Error('tarayıcı kapandı')); bekleyen.clear() }
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.id) {
      const b = bekleyen.get(m.id)
      bekleyen.delete(m.id)
      if (m.error) b?.j(new Error(m.error.message)); else b?.r(m.result)
    } else if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails
      hatalar.push((d.exception?.description ?? d.text).split('\n')[0])
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !m.params.entry.url?.endsWith('/favicon.ico')) {
      hatalar.push(m.params.entry.text)
    } else if (m.method === 'Page.lifecycleEvent' && m.params.name === 'networkIdle') durulan.add(m.params.loaderId)
    else if (m.method === 'Page.javascriptDialogOpening') iste('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}) // alert() sayfayı durdurur
  }
  const iste = (method, params = {}) => new Promise((r, j) => {
    if (ws.readyState !== WebSocket.OPEN) return j(new Error('tarayıcı kapandı'))
    bekleyen.set(++no, { r, j })
    ws.send(JSON.stringify({ id: no, method, params }))
  })
  return { iste, hatalar, durulan }
}

async function cek({ iste, hatalar, durulan }, adres, klasor, w, h) {
  // Ağ durulana kadar bekle; sürekli istek atan sayfada en çok 8 saniye.
  const durul = async (yukleme) => { for (let i = 0; i < 80 && !durulan.has(yukleme); i++) await bekle(100) }
  await iste('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 })
  // Önce boş sayfa: yoksa '#' içeren adres ikinci boyda yeniden yüklenmez. Yerleşmeden devam edilirse kapanışı dinleyen sayfada takılır.
  await durul((await iste('Page.navigate', { url: 'about:blank' })).loaderId)
  hatalar.length = 0
  const { loaderId, errorText } = await iste('Page.navigate', { url: adres })
  if (errorText) throw new Error(`sayfa açılamadı: ${errorText}`)
  await durul(loaderId)
  await iste('Runtime.evaluate', {
    expression: 'Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(() => new Promise((r) => setTimeout(r, 500)))',
    awaitPromise: true,
  })

  const { result, exceptionDetails } = await iste('Runtime.evaluate', { expression: `(${olc})(${w},${h})`, returnByValue: true })
  if (exceptionDetails) throw new Error(`ölçülemedi: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`)
  const o = result.value
  const yol = join(klasor, `${w}x${h}.png`)
  writeFileSync(yol, Buffer.from((await iste('Page.captureScreenshot', { format: 'png' })).data, 'base64'))

  const liste = (d) => d.join('; ') || '-'
  const dugme = (d) => d.map((x) => `${x.ad} (${x.alt})`)
  return [
    `${w}x${h}${o.genislik > w ? ` (sayfa ${o.genislik} genişlikte çizildi: içerik taşıyor ya da viewport etiketi eksik)` : ''}`,
    `yana taşma: ${o.yana ? `${o.yana} px` : 'yok'}`,
    `ilk ekrandaki düğme: ${dugme(o.ilk).join('; ') || 'YOK'}`,
    `altta kalan: ${liste(dugme(o.altta))}`,
    `sayfadan taşan: ${liste(o.tasan)}`,
    `kesilen yazı: ${liste(o.kesik)}`,
    `üst üste yazı: ${liste(o.ustuste)}`,
    `konsol hatası: ${hatalar.length}${hatalar.length ? ` (${hatalar[0].slice(0, 80)})` : ''}`,
    yol,
  ].join(' | ')
}

/** Kibarca "kapan" demek Edge'de 8 saniye sürebilir; Windows'ta yalnız ana süreci bitirmek yardımcılarını açık bırakabilir. */
function bitir(surec) {
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(surec.pid), '/T', '/F'], { stdio: 'ignore' })
  else surec.kill('SIGKILL')
}

/** Önceki çalıştırmada kilitli kalmış profilleri siler. On dakikadan yeni olanı başka bir çalıştırma kullanıyor olabilir. */
function eskiProfilleriSil() {
  for (const ad of readdirSync(tmpdir()).filter((a) => a.startsWith(PROFIL))) {
    const yol = join(tmpdir(), ad)
    try { if (Date.now() - statSync(yol).mtimeMs > 600_000) rmSync(yol, { recursive: true, force: true }) } catch { /* hâlâ kilitli, sonraki çalıştırma siler */ }
  }
}

async function kapat(surec, bitti, profil) {
  if (surec.pid && surec.exitCode === null) bitir(surec)
  let saat
  await Promise.race([bitti, new Promise((r) => { saat = setTimeout(r, 5000) })])
  clearTimeout(saat)
  for (let i = 0; i < 120 && existsSync(profil); i++) {
    try { rmSync(profil, { recursive: true, force: true }) } catch { await bekle(250) }
  }
  if (existsSync(profil)) console.error(`geçici tarayıcı profili kilitli, sonraki çalıştırma siler: ${profil}`)
}

async function main([hedef, klasor, ...boylar]) {
  const olculer = (boylar.length ? boylar : BOYLAR).map((b) => /^(\d{2,5})x(\d{2,5})$/.exec(b)?.slice(1).map(Number))
  if (!hedef || !klasor || olculer.includes(undefined)) {
    console.error('kullanım: node ekran.mjs <adres ya da dosya.html> <resim klasörü> [1366x650 …]')
    return 2
  }
  if (typeof WebSocket === 'undefined') { console.error(`Node 22 ya da yenisi gerekir, bu ${process.version}`); return 3 }
  const tarayici = tarayiciBul()
  if (!tarayici) { console.error('Edge ya da Chrome bulunamadı; yolunu TARAYICI ortam değişkeniyle ver'); return 3 }

  const adres = existsSync(hedef) ? pathToFileURL(resolve(hedef)).href : hedef
  mkdirSync(klasor, { recursive: true })
  eskiProfilleriSil()
  const profil = mkdtempSync(join(tmpdir(), PROFIL))
  const surec = spawn(tarayici, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--mute-audio',
    '--disable-component-update', '--disable-background-networking', 'about:blank', // yoksa bir dakika sonra kendi eklerini indirir
  ], { stdio: 'ignore', env: { ...process.env, TEMP: profil, TMP: profil, TMPDIR: profil } }) // geçicileri de profille silinsin
  let doldu = false, acik = true
  const bitti = new Promise((r) => { surec.once('exit', r); surec.once('error', r) }).then(() => { acik = false })
  const saat = setTimeout(() => { doldu = true; if (acik) bitir(surec) }, SURE)

  try {
    let kapi
    for (let i = 0; i < 200 && !kapi && acik; i++) {
      await bekle(100)
      try { kapi = readFileSync(join(profil, 'DevToolsActivePort'), 'utf8').split('\n')[0] } catch { /* henüz açılmadı */ }
    }
    if (!kapi) throw new Error('tarayıcı açılmadı')
    const sayfa = (await (await fetch(`http://127.0.0.1:${kapi}/json/list`)).json()).find((t) => t.type === 'page')
    const kanal = await baglan(sayfa.webSocketDebuggerUrl)
    for (const alan of ['Page', 'Runtime', 'Log']) await kanal.iste(`${alan}.enable`)
    await kanal.iste('Page.setLifecycleEventsEnabled', { enabled: true })
    for (const [w, h] of olculer) console.log(await cek(kanal, adres, klasor, w, h))
    return 0
  } catch (e) {
    console.error(doldu ? `${SURE / 1000} saniyede bitmedi` : e.message)
    return doldu ? 4 : 1
  } finally {
    clearTimeout(saat)
    await kapat(surec, bitti, profil)
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2))
}
