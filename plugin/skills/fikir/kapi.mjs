#!/usr/bin/env node
// Fikir hunisinin kapı denetçisi: node kapi.mjs <oturum klasörü> <tur> [<tur>…]
// pano/tur<N>.json kayıtlarını (sunulacak adayların bütün turlarını birlikte) okur ve seçim sorusundan önce hangi adımın eksik olduğunu söyler.
// Durum makinesi değildir, hiçbir dosyaya yazmaz. Kayıt biçimi ve denetlenen liste
// tek yerde durur: fikir/arena.md, "Kapı kaydı". Betik yalnız kanıt dosyasının varlığını,
// boş olmadığını, oturum içinde kaldığını ve okumaların birbirinden ayrı olduğunu sınar;
// içeriğin doğruluğunu ana oturum okur. Çıkış: 0 tam, 1 eksik var, 2 kayıt bozuk.
// Örnek kayıt (alanların anlamı arena.md, "Kapı kaydı"):
//   {"tur": 1, "olcutler": "pano/olcutler.md", "suzgec": "pano/suzgec.md", "guncelTarama": "pano/rakipler-guncel.md", "havuz": "pano/havuz.md", "begeniDefteri": {"atlandi": "takımın defteri yok"},
//    "fikirler": [{"id": "f4", "ad": "…", "uretici": "kayra-1", "karar": "geçti", "kullanici": "pano/kapilar.md",
//      "itiraz": {"okur": "kurultay-i1", "dosya": "pano/huni1-itiraz-a.md", "sorular": "++-++++", "havuz": 5, "acik": {"havuz": 0, "oturum": 1}},
//      "duzeltme": {"dosya": "fikirler.md", "okur": "kurultay-i2", "ikinci": "pano/huni1-itiraz-b.md", "sonuc": "kapandı"},
//      (ikinci okuma "kapanmadı" ise) "onarim": {"dosya": "fikirler.md", "okuma": "pano/huni1-itiraz-c.md", "okur": "kurultay-i3", "sonuc": "kapandı"},
//      "isaretli": true, "olcut": {"okur": "codex-o1", "dosya": "pano/huni1-olcut.md"}, "yabanci": "pano/huni1-yabanci.md", "yanki": "pano/huni1-yanki-a.md", "emsal": "pano/huni1-emsal.md",
//      "begeni": {"atlandi": "takımın defteri yok"}, "tore": ["puanlar/huni1-tur1.md", "puanlar/huni1-tur2.md", "puanlar/huni1-tur3.md"],
//      "persona": ["pano/kurultay-huni1-p1.md", "pano/kurultay-huni1-p2.md", "pano/kurultay-huni1-p3.md"],
//      "rakip": {"ad": "…", "fark": "…", "dosya": "pano/rakipler-tazeleme.md"}, "iddia": "pano/huni1-iddia.md"}]}
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { isAbsolute, join, resolve, sep, win32 } from 'node:path'

class Broken extends Error {}
const SORU = 7
const fold = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').trim()
const text = (s) => typeof s === 'string' && /[\p{L}\p{N}]/u.test(s)
const oldTurn = (v) => fold(v?.atlandi).startsWith('eski surum turu')
const skipped = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'atlandi' in v

export function check(root, turns) {
  const list = (Array.isArray(turns) ? turns : [turns]).map(String)
  for (const turn of list) if (!/^[1-9]\d{0,3}$/.test(turn)) throw new Broken(`Tur numarası geçersiz: ${turn}`)
  if (!list.length || new Set(list.map(Number)).size !== list.length) throw new Broken('Her tur bir kez verilir')
  let rootReal
  try { rootReal = realpathSync(root) } catch { throw new Broken(`Oturum klasörü açılamadı: ${root}`) }

  const done = [], missing = [], skips = []
  // Aynı dosya büyük/küçük harf farkıyla ya da sabit bağla iki ayrı kanıt gibi görünmesin.
  const same = (path) => { const s = statSync(path, { bigint: true }); return `${s.dev}:${s.ino}` }
  const recordIds = new Set()
  // Kanıt yolu oturum klasörünün içinde kalmalı: göreli, "..", mutlak yol ve sembolik bağ yok.
  function inside(path) {
    if (typeof path !== 'string' || !path || path.includes('\0') || isAbsolute(path) || win32.isAbsolute(path) ||
      /^[a-z]:/i.test(path) || path.split(/[\\/]/).includes('..')) throw new Broken(`Yol oturum klasörü dışında: ${path}`)
    const full = resolve(rootReal, path)
    let real
    try {
      if (lstatSync(full).isSymbolicLink()) throw new Broken(`Sembolik bağ kabul edilmez: ${path}`)
      real = realpathSync(full)
    } catch (error) {
      if (error instanceof Broken) throw error
      return null
    }
    if (!real.startsWith(rootReal + sep)) throw new Broken(`Yol oturum klasörü dışında: ${path}`)
    return real
  }
  // Bir kanıt: dosya yolu ya da {"atlandi": "neden"}. Yapıldıysa yolu döner.
  function evidence(who, label, value) {
    if (skipped(value)) {
      if (text(value.atlandi)) skips.push(`${who}: ${label} atlandı: ${value.atlandi}`)
      else missing.push(`${who}: ${label} atlandı ama nedeni yazılmamış`)
      return null
    }
    if (value === undefined || value === null || value === '') { missing.push(`${who}: ${label} kaydı yok`); return null }
    const real = inside(value)
    if (!real) { missing.push(`${who}: ${label} dosyası bulunamadı (${value})`); return null }
    if (recordIds.has(same(real))) { missing.push(`${who}: ${label} için kaydın kendisi gösterilmiş; kanıt ayrı bir dosyadır`); return null }
    if (!statSync(real).isFile() || !readFileSync(real, 'utf8').trim()) { missing.push(`${who}: ${label} dosyası boş (${value})`); return null }
    return real
  }
  function several(who, label, value, reads, count = 3) {
    if (skipped(value)) return evidence(who, label, value)
    const n = Array.isArray(value) ? value.length : 0
    if (n !== count) { missing.push(`${who}: ${count === 3 ? 'üç' : count} ayrı ${label} okuması gerekli, ${n} var`); return }
    value.forEach((v, i) => reads.push([`${label} ${i + 1}`, evidence(who, `${label} ${i + 1}`, v)]))
  }

  // Önce bütün kayıtlar: kayıtlardan biri başka bir turun kanıtı da sayılmaz.
  const records = list.map((turn) => {
    const file = inside(join('pano', `tur${turn}.json`))
    if (!file) throw new Broken(`Kayıt yok: pano/tur${turn}.json`)
    recordIds.add(same(file))
    let record
    try { record = JSON.parse(readFileSync(file, 'utf8')) } catch { throw new Broken(`pano/tur${turn}.json okunamadı ya da JSON değil`) }
    if (!record || typeof record !== 'object' || !Array.isArray(record.fikirler)) throw new Broken(`pano/tur${turn}.json: "fikirler" listesi yok`)
    if (record.tur !== undefined && String(record.tur) !== turn) throw new Broken(`Kayıttaki tur ${record.tur}, istenen ${turn}`)
    if (record.personaSayisi !== undefined && ![3, 4].includes(record.personaSayisi)) throw new Broken(`pano/tur${turn}.json: personaSayisi 3 ya da 4 olur`)
    const ids = new Set()
    for (const idea of record.fikirler) {
      if (!idea || typeof idea !== 'object' || typeof idea.id !== 'string' || !/^[\p{L}\p{N}][\p{L}\p{N}._-]{0,63}$/u.test(idea.id)) throw new Broken('Her fikrin geçerli bir "id" alanı olmalı')
      if (ids.has(fold(idea.id))) throw new Broken(`Aynı id iki kez: ${idea.id}`)
      ids.add(fold(idea.id))
    }
    return { turn, record }
  })
  // Aynı fikir sonraki bir turda yeniden kaydedildiyse o kayıt geçerlidir; değişmeyen kart eski turunda kalır.
  records.sort((a, b) => Number(a.turn) - Number(b.turn))
  const latest = new Map()
  for (const { turn, record } of records) for (const idea of record.fikirler) latest.set(fold(idea.id), turn)

  // Süzgeç sınaması itiraz yapılan ilk turundur; işaretsizlik nedeni yalnız son turun listesi için geçerlidir.
  const sieveTurn = records.find(({ record }) => record.fikirler.some((idea) => idea.itiraz && !skipped(idea.itiraz)))?.turn
  const noMark = records.at(-1).record.isaretYok
  let marked = 0, passed = 0
  for (const { turn, record } of records) {
    const tur = `tur ${turn}`
    let scan = null, criteria = null, noBook = false
    for (const [key, label] of [['olcutler', 'etkinliğin ölçütleri'], ['guncelTarama', 'güncel rakip taraması'], ['havuz', 'havuz sorgusu'], ['begeniDefteri', 'beğeni defteri okuması']]) {
      const real = evidence(tur, label, record[key])
      if (real) done.push(`${tur}: ${label}`)
      if (key === 'guncelTarama') scan = real
      if (key === 'olcutler') criteria = real
      if (key === 'begeniDefteri') noBook = skipped(record[key]) && text(record[key].atlandi)
    }
    if (turn === sieveTurn && evidence(tur, 'süzgeç sınaması', record.suzgec)) done.push(`${tur}: süzgeç sınaması`)
    if (!record.fikirler.length) {
      if (text(record.fikirYok)) done.push(`${tur}: kart yazılmadı (${record.fikirYok})`)
      else missing.push(`${tur}: hiç fikir yok ve nedeni ("fikirYok") yazılmamış`)
    }

    for (const idea of record.fikirler) {
      const who = text(idea.ad) ? `${idea.id} ${idea.ad}` : idea.id
      const later = latest.get(fold(idea.id))
      if (later !== turn) { done.push(`${who}: tur ${later} kaydı geçerli`); continue }
      const before = missing.length
      if (!text(idea.ad)) missing.push(`${who}: ad yok`)
      if (!text(idea.uretici)) missing.push(`${who}: üretici kimliği yok`)
      let karar = fold(idea.karar)
      if (!['gecti', 'ayrildi', 'elendi'].includes(karar)) { missing.push(`${who}: karar geçti / ayrıldı / elendi olmalı`); continue }
      if (karar !== 'gecti' && !text(idea.neden)) missing.push(`${who}: ${idea.karar} kararının nedeni yok`)
      if (idea.isaretli && karar !== 'gecti') missing.push(`${who}: işaretli fikir kapıları ve itirazı geçmemiş`)
      // Açığı kapanmayan fikir "elendi" yazılarak onarım denetiminden kaçamaz.
      if (karar === 'elendi' && fold(idea.duzeltme?.sonuc) === 'kapanmadi' && fold(idea.onarim?.sonuc) !== 'kapandi') karar = 'ayrildi'
      if (karar === 'elendi') { if (missing.length === before) done.push(`${who}: elendi (${idea.neden})`); continue }

      const reads = []
      evidence(who, 'kullanıcı ve ödeyen kaynağı', idea.kullanici)
      const it = idea.itiraz
      let open = false, reread = false, fixed = false
      if (skipped(it) || it === undefined || it === null) {
        evidence(who, 'itiraz okuması', it)
        if (skipped(it) && karar === 'ayrildi' && !oldTurn(it)) missing.push(`${who}: itiraz okuması atlanan fikir itirazdan ayrılamaz`)
      }
      else if (typeof it !== 'object' || Array.isArray(it)) missing.push(`${who}: itiraz okuması kaydı bozuk`)
      else {
        reads.push(['itiraz okuması', evidence(who, 'itiraz okuması', it.dosya)])
        if (!text(it.okur)) missing.push(`${who}: itiraz okurunun kimliği yok`)
        else if (fold(it.okur) === fold(idea.uretici)) missing.push(`${who}: itiraz okuru fikri yazanla aynı; okur bağımsız olmalı`)
        const answers = typeof it.sorular === 'string' ? it.sorular.replace(/\s/g, '') : ''
        if (answers.length !== SORU || !/^[+?-]+$/.test(answers)) missing.push(`${who}: 7 sabit sorunun her biri + - ? ile cevaplanmalı, ${answers.length} cevap var`)
        if (skipped(it.havuz)) evidence(who, 'havuz itirazları', it.havuz)
        else if (!Number.isInteger(it.havuz) || it.havuz < 0) missing.push(`${who}: havuz itirazlarının sayısı ya da "havuza erişilemedi" yok`)
        // Havuzdan ve oturumdan gelen itirazlardan açık kalanlar da ikinci kontrolü tetikler.
        const count = (n) => Number.isInteger(n) && n >= 0
        const acik = it.acik
        if (!acik || typeof acik !== 'object' || !count(acik.havuz) || !count(acik.oturum)) missing.push(`${who}: açık kalan havuz ve oturum itirazlarının sayısı yok ("acik": {"havuz": 0, "oturum": 0})`)
        open = /[?-]/.test(answers) || (acik && (acik.havuz > 0 || acik.oturum > 0))
        if (!open && karar === 'ayrildi') missing.push(`${who}: itirazda açığı olmayan fikir ayrılamaz; başka bir denetimde düştüyse kararı "elendi", nedeni o denetimdir`)
        if (open) {
          const fix = idea.duzeltme
          if (!fix || typeof fix !== 'object' || Array.isArray(fix)) missing.push(`${who}: açık itiraz var; düzeltme ve ikinci okuma yok`)
          else if (skipped(fix)) {
            evidence(who, 'düzeltme ve ikinci okuma', fix)
            if (karar === 'gecti') missing.push(`${who}: açık itiraz ikinci kez okunmadan fikir "geçti" olamaz; oku ya da ayır`)
            else if (!oldTurn(fix)) missing.push(`${who}: onarım denenmeden fikir ayrılamaz`)
          }
          else {
            fixed = Boolean(evidence(who, 'düzeltme', fix.dosya))
            const second = evidence(who, 'ikinci okuma', fix.ikinci)
            reads.push(['ikinci okuma', second])
            reread = Boolean(second)
            if (karar === 'ayrildi' && !(fixed && second)) missing.push(`${who}: ilk onarımın kartı ve ikinci okuması olmadan fikir ayrılamaz`)
            if (!second && karar === 'gecti') missing.push(`${who}: açık itiraz ikinci kez okunmadan fikir "geçti" olamaz; oku ya da ayır`)
            if (!text(fix.okur)) missing.push(`${who}: ikinci okurun kimliği yok`)
            else if ([it.okur, idea.uretici].some((o) => fold(o) === fold(fix.okur))) missing.push(`${who}: ikinci okur ilk okurdan ve yazardan bağımsız olmalı`)
            const result = fold(fix.sonuc)
            if (!['kapandi', 'yeni acik', 'kapanmadi'].includes(result)) missing.push(`${who}: ikinci okumanın sonucu kapandı / yeni açık / kapanmadı olmalı`)
            const repair = idea.onarim
            // İlk onarım tutmadıysa fikir ikinci kez onarılıp üçüncü bir okura gitmeden ne ayrılır ne geçer.
            if (result === 'kapanmadi') {
              if (skipped(repair) || !repair || typeof repair !== 'object' || Array.isArray(repair)) {
                evidence(who, 'ikinci onarım', skipped(repair) ? repair : undefined)
                if (skipped(repair) && karar === 'ayrildi' && !oldTurn(repair)) missing.push(`${who}: ikinci onarım yalnız eski sürümde yazılmış turda atlanabilir`)
                if (karar === 'gecti') missing.push(`${who}: ilk açık kapanmadı; ikinci kez onarılmadan fikir "geçti" olamaz`)
              } else {
                const card = evidence(who, 'ikinci onarım', repair.dosya)
                const third = evidence(who, 'üçüncü okuma', repair.okuma)
                reads.push(['üçüncü okuma', third])
                if (!card || !third) missing.push(`${who}: ikinci onarımın kartı ve üçüncü okuması atlanamaz`)
                if (!text(repair.okur)) missing.push(`${who}: üçüncü okurun kimliği yok`)
                else if ([it.okur, idea.uretici, fix.okur].some((o) => fold(o) === fold(repair.okur))) missing.push(`${who}: üçüncü okur yazardan ve ilk iki okurdan bağımsız olmalı`)
                const last = fold(repair.sonuc)
                if (!['kapandi', 'kapanmadi', 'fikir degisti'].includes(last)) missing.push(`${who}: üçüncü okumanın sonucu kapandı / kapanmadı / fikir değişti olmalı`)
                if (['kapanmadi', 'fikir degisti'].includes(last) && karar === 'gecti') missing.push(`${who}: açık iki onarımdan sonra da kapanmadı; fikir ayrılmalı`)
                if (last === 'kapandi' && karar === 'ayrildi') missing.push(`${who}: üçüncü okumada açık kapanmış; fikir itirazdan ayrılamaz`)
              }
            }
            if (['kapandi', 'yeni acik'].includes(result) && karar === 'ayrildi') missing.push(`${who}: ilk açık kapanmış; fikir itirazdan ayrılamaz, kalan açık karta yazılır`)
          }
        }
      }

      if (karar === 'gecti') {
        passed++
        const olcut = idea.olcut
        const measured = evidence(who, 'ölçüt okuması', skipped(olcut) ? olcut : olcut?.dosya)
        if (measured && !text(olcut.okur)) missing.push(`${who}: ölçüt okurunun kimliği yok`)
        else if (measured && fold(olcut.okur) === fold(idea.uretici)) missing.push(`${who}: ölçüt okuru fikri yazanla aynı; okur bağımsız olmalı`)
        if (measured && criteria && same(measured) === same(criteria)) missing.push(`${who}: ölçüt okuması ölçüt dosyasının kendisi; okuma ayrı dosyada durur`)
        reads.push(['ölçüt okuması', measured])
        reads.push(['Yabancı', evidence(who, 'Yabancı', idea.yabanci)], ['Yankı', evidence(who, 'Yankı', idea.yanki)])
        // Tur düzeyinde "defter yok" denmişse fikir başına yeniden atlama istenmez.
        if (!(noBook && idea.begeni === undefined)) several(who, 'beğeni', idea.begeni, reads)
      }
      if (idea.isaretli) {
        marked++
        evidence(who, 'emsal yan yana', idea.emsal)
        several(who, 'Töre', idea.tore, reads)
        several(who, 'persona', idea.persona, reads, record.personaSayisi ?? 3)
        const rival = idea.rakip
        if (skipped(rival)) evidence(who, 'en yakın güncel rakip', rival)
        else if (!rival || !text(rival.ad) || !text(rival.fark)) missing.push(`${who}: en yakın güncel rakip ve somut fark yazılmamış`)
        else {
          const real = evidence(who, 'güncel rakip tazelemesi', rival.dosya)
          if (real && scan && same(real) === same(scan)) missing.push(`${who}: en yakın rakip ilk taramadan alınmış; seçimden önceki tazeleme ayrı dosyada durur`)
        }
        evidence(who, 'taşıyıcı iddia doğrulaması', idea.iddia)
      }
      const seen = new Map()
      for (const [label, real] of reads) {
        if (!real) continue
        const id = same(real)
        if (seen.has(id)) missing.push(`${who}: ${seen.get(id)} ve ${label} aynı dosya; bağımsız okumalar ayrı dosyada durur`)
        else seen.set(id, label)
      }
      const how = reread ? (fixed ? ', düzeltildi ve ikinci kez okundu' : ', ikinci kez okundu') : ''
      if (missing.length === before) done.push(`${who}: ${idea.karar}${idea.isaretli ? ', işaretli' : ''}${how}`)
    }
  }
  const scope = list.length > 1 ? `tur ${list.join(', ')}` : `tur ${list[0]}`
  if (!marked && passed) {
    if (text(noMark)) skips.push(`${scope}: hiçbir fikir işaretlenmedi: ${noMark}`)
    else missing.push(`${scope}: geçen fikir var ama hiçbiri işaretlenmemiş ve nedeni ("isaretYok") yazılmamış`)
  }
  if (marked > 3) missing.push(`${scope}: en çok üç fikir işaretlenir, ${marked} var`)
  return { done, missing, skips }
}

function report({ done, missing, skips }, turns) {
  const out = [`Kapı denetimi · tur ${turns.join(', ')}`]
  if (skips.length) out.push('', 'BİLEREK ATLANANLAR (sunumda kullanıcıya aynen söyle):', ...skips.map((s) => `- ${s}`))
  out.push('', missing.length ? `EKSİK (${missing.length}):` : 'EKSİK YOK', ...missing.map((s) => `- ${s}`))
  out.push('', 'YAPILANLAR:', ...done.map((s) => `- ${s}`))
  out.push('', missing.length ? 'Seçim sorusundan önce eksik adımları yap ya da nedeniyle "atlandi" yaz.' : 'Seçim sorusuna geçilebilir.')
  return out.join('\n')
}

const entry = process.argv[1] ?? ''
if (/kapi\.mjs$/.test(entry)) {
  const [root, ...turns] = process.argv.slice(2)
  if (!root || !turns.length) {
    console.error('Kullanım: node kapi.mjs <oturum klasörü> <tur> [<tur>…]')
    process.exit(2)
  }
  try {
    const result = check(root, turns)
    console.log(report(result, turns))
    process.exit(result.missing.length ? 1 : 0)
  } catch (error) {
    if (!(error instanceof Broken)) throw error
    console.log(`Kapı denetimi · tur ${turns.join(', ')}\nKAYIT BOZUK: ${error.message}\nKaydı düzelt ve yeniden çalıştır.`)
    process.exit(2)
  }
}
