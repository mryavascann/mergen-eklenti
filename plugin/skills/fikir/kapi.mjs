#!/usr/bin/env node
// node kapi.mjs <oturum klasörü> <tur> [<tur>…]
// pano/tur<N>.json kayıtlarını okur. Dosyaları ve okurların bağımsızlığını denetler.
// İçeriği ana oturum doğrular. Çıkış 0 tam, 1 eksik, 2 bozuk kayıt.
//
// olcutler etkinlik ölçütlerinin, paraAkisi ilk sorunun cevabının, guncelTarama
// güncel rakip taramasının dosyasıdır. Boş turda fikirYok, son listede işaretli
// yoksa son turda isaretYok ile gerekçeyi yaz.
// id turlar boyunca aynı kalır. Son kayıt geçerlidir. ad ve uretici zorunlu.
// karar geçti, araştır, ayrıldı veya elendi olur. Geçmeyene neden yaz.
// Geçen ve itirazdan ayrılan fikirde kullanici kaynak dosyasıdır. itiraz.acik
// yalnız ürünü bozan açıkta true'dur; sırayı düşüren açık karta yazılır, acik
// false kalır. true ise duzeltme ilk onarımı ve bağımsız ikinci okumayı gösterir. Sonucu
// kapandı veya kapanmadı olur. Yalnız kapanmadı ise onarim ikinci çözümü ve
// üçüncü okumayı gösterir. Kapandıysa geçer, kapanmadıysa ya da sonuç
// "fikir değişti" ise ayrılır. Geçende yabanci ve yanki okuma dosyalarıdır.
// İşaretli fikir en çok üçtür, sira listedeki yeridir. Birinci yoksa nedenini
// son turun isaretYok alanına yaz. İşaretlide olcut bağımsız okuma, rakip en yakın güncel ürün,
// esik katılma eşiğinin kanıtı, sayi ölçümdür. kosul ölçümden önceki bırakma
// koşuludur. Yollar oturuma göredir. Atlanan adımı {"atlandi":"neden"} ile
// bildir. Ölçülemeyen sayi böyle yazılır ve fikir birinci sıraya konmaz.
//
// {"tur":1,"olcutler":"pano/olcutler.md","paraAkisi":"pano/kaldirac.md",
//  "guncelTarama":"pano/rakipler-guncel.md","fikirler":[
//   {"id":"f4","ad":"Örnek","uretici":"kayra-1","karar":"geçti","kullanici":"pano/kapilar.md",
//    "itiraz":{"okur":"i1","dosya":"pano/itiraz.md","acik":true},
//    "duzeltme":{"dosya":"fikirler.md","okur":"i2","ikinci":"pano/ikinci.md","sonuc":"kapanmadı"},
//    "onarim":{"dosya":"fikirler.md","okuma":"pano/ucuncu.md","okur":"i3","sonuc":"kapandı"},
//    "yabanci":"pano/yabanci.md","yanki":"pano/yanki.md","isaretli":true,"sira":1,
//    "olcut":{"okur":"o1","dosya":"pano/okuma.md"},"esik":"pano/esik.md",
//    "rakip":{"ad":"Örnek ürün","fark":"Anında ödeme","dosya":"pano/rakipler-tazeleme.md"},
//    "sayi":{"ne":"bekleme","kosul":"5 saniyeyi aşarsa bırak","sonuc":"3 saniye","dosya":"pano/sayi.md"}}]}
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { isAbsolute, join, resolve, sep, win32 } from 'node:path'

class Broken extends Error {}
const fold = (s) => String(s ?? '').toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').trim()
const text = (s) => typeof s === 'string' && /[\p{L}\p{N}]/u.test(s)
const oldTurn = (v) => fold(v?.atlandi).startsWith('eski surum turu')
const isRecord = (v) => v && typeof v === 'object' && !Array.isArray(v)
const skipped = (v) => isRecord(v) && 'atlandi' in v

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
      let parent = rootReal
      for (const part of full.slice(rootReal.length + 1).split(sep)) {
        parent = join(parent, part)
        if (lstatSync(parent).isSymbolicLink()) throw new Broken(`Sembolik bağ veya oturum klasörü dışında yol: ${path}`)
      }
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
  // Önce bütün kayıtlar: kayıtlardan biri başka bir turun kanıtı da sayılmaz.
  const records = list.map((turn) => {
    const file = inside(join('pano', `tur${turn}.json`))
    if (!file) throw new Broken(`Kayıt yok: pano/tur${turn}.json`)
    recordIds.add(same(file))
    let record
    try { record = JSON.parse(readFileSync(file, 'utf8')) } catch { throw new Broken(`pano/tur${turn}.json okunamadı ya da JSON değil`) }
    if (!record || typeof record !== 'object' || !Array.isArray(record.fikirler)) throw new Broken(`pano/tur${turn}.json: "fikirler" listesi yok`)
    if (record.tur !== undefined && String(record.tur) !== turn) throw new Broken(`Kayıttaki tur ${record.tur}, istenen ${turn}`)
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

  const noMark = records.at(-1).record.isaretYok
  const ranks = new Set()
  let marked = 0
  for (const { turn, record } of records) {
    const tur = `tur ${turn}`
    function source(label, value) {
      const real = evidence(tur, label, value)
      if (real) done.push(`${tur}: ${label}`)
      return real
    }
    const criteria = source('etkinliğin ölçütleri', record.olcutler)
    source('para akışı', record.paraAkisi)
    const scan = source('güncel rakip taraması', record.guncelTarama)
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
      if (!['gecti', 'arastir', 'ayrildi', 'elendi'].includes(karar)) { missing.push(`${who}: karar geçti / araştır / ayrıldı / elendi olmalı`); continue }
      if (karar !== 'gecti' && !text(idea.neden)) missing.push(`${who}: ${idea.karar} kararının nedeni yok`)
      if (idea.isaretli && karar !== 'gecti') missing.push(`${who}: işaretli fikir kapıları ve itirazı geçmemiş`)
      if (idea.isaretli) {
        marked++
        const rank = Number(idea.sira)
        if (!Number.isInteger(rank) || rank < 1) missing.push(`${who}: işaretli fikrin sırası ("sira") yok`)
        else if (ranks.has(rank)) missing.push(`${who}: ${rank}. sırada başka bir fikir var`)
        else ranks.add(rank)
      }
      const first = Number(idea.sira) === 1
      if (idea.isaretli || first) {
        const { sayi } = idea
        if (skipped(sayi)) {
          evidence(who, 'ölçüm', sayi)
          if (first) missing.push(`${who}: sayı ölçülmeden fikir birinci sıraya konamaz`)
        } else {
          if (!text(sayi?.ne)) missing.push(`${who}: neyin ölçüldüğü yok`)
          if (!text(sayi?.kosul)) missing.push(`${who}: bırakma koşulu yok`)
          if (!text(sayi?.sonuc) && !Number.isFinite(sayi?.sonuc)) missing.push(`${who}: ölçüm sonucu yok`)
          evidence(who, 'ölçüm', sayi?.dosya)
          if (skipped(sayi?.dosya)) missing.push(`${who}: ölçülemediyse atlama nedenini sayi alanına yaz`)
        }
      }
      // İtirazda açığı olan fikir "elendi" yazılarak onarım denetiminden kaçamaz; onarımı tutan fikir başka denetimde elenebilir.
      const repaired = fold(idea.duzeltme?.sonuc) === 'kapandi' || fold(idea.onarim?.sonuc) === 'kapandi'
      if (karar === 'elendi' && idea.itiraz?.acik === true && !repaired) karar = 'ayrildi'
      if (karar === 'elendi' || karar === 'arastir') {
        if (missing.length === before) done.push(`${who}: ${idea.karar} (${idea.neden})`)
        continue
      }

      const reads = new Map()
      const readers = new Set([fold(idea.uretici)])
      function reading(label, path, role, name) {
        if (role) {
          if (!text(name)) missing.push(`${who}: ${role} kimliği yok`)
          else if (readers.has(fold(name))) missing.push(`${who}: ${role} yazardan ve diğer okurlardan bağımsız olmalı`)
          readers.add(fold(name))
        }
        const real = evidence(who, label, path)
        if (real) {
          const id = same(real)
          if (reads.has(id)) missing.push(`${who}: ${reads.get(id)} ve ${label} aynı dosya, bağımsız okumalar ayrı dosyada durur`)
          reads.set(id, label)
        }
        return real
      }

      const passed = karar === 'gecti'
      function repairs() {
        const fix = idea.duzeltme
        if (!isRecord(fix) || skipped(fix)) {
          if (skipped(fix)) evidence(who, 'düzeltme ve ikinci okuma', fix)
          if (passed || !oldTurn(fix)) missing.push(`${who}: düzeltme ve ikinci okuma yok. İtiraz ikinci kez okunmadan karar verilemez`)
          return ''
        }
        const card = evidence(who, 'düzeltme', fix.dosya)
        const second = reading('ikinci okuma', fix.ikinci, 'ikinci okur', fix.okur)
        if (!second || (!passed && !card)) missing.push(`${who}: ilk onarım ve ikinci okuma eksik`)
        const result = fold(fix.sonuc)
        if (result === 'kapandi') {
          if (!passed) missing.push(`${who}: ilk açık kapanmış, fikir itirazdan ayrılamaz`)
          return card ? ', düzeltildi ve ikinci kez okundu' : ', ikinci kez okundu'
        }
        if (result !== 'kapanmadi') {
          missing.push(`${who}: ikinci okumanın sonucu kapandı / kapanmadı olmalı`)
          return ''
        }

        const next = idea.onarim
        if (!isRecord(next) || skipped(next)) {
          if (skipped(next)) evidence(who, 'ikinci onarım', next)
          if (passed || !oldTurn(next)) missing.push(`${who}: ilk açık kapanmadı, ikinci onarım kaydı yok`)
          return ''
        }
        const revised = evidence(who, 'ikinci onarım', next.dosya)
        const third = reading('üçüncü okuma', next.okuma, 'üçüncü okur', next.okur)
        if (!revised || !third) missing.push(`${who}: ikinci onarımın kartı ve üçüncü okuması atlanamaz`)
        const last = fold(next.sonuc)
        if (!['kapandi', 'kapanmadi', 'fikir degisti'].includes(last)) missing.push(`${who}: üçüncü okumanın sonucu kapandı / kapanmadı / fikir değişti olmalı`)
        else if (passed !== (last === 'kapandi')) missing.push(`${who}: üçüncü okumanın sonucu kararla uyuşmuyor`)
        return ', üçüncü kez okundu'
      }

      let how = ''
      evidence(who, 'kullanıcı ve ödeyen kaynağı', idea.kullanici)
      const it = idea.itiraz
      if (skipped(it) || it == null) {
        evidence(who, 'itiraz okuması', it)
        if (!passed && !oldTurn(it)) missing.push(`${who}: itiraz okunmadan fikir ayrılamaz`)
      } else {
        reading('itiraz okuması', it.dosya, 'itiraz okuru', it.okur)
        if (typeof it.acik !== 'boolean') missing.push(`${who}: itiraz.acik true veya false olmalı`)
        else if (it.acik) how = repairs()
        else if (!passed) missing.push(`${who}: açığı olmayan fikir itirazdan ayrılamaz`)
      }
      if (passed) {
        reading('Yabancı', idea.yabanci)
        reading('Yankı', idea.yanki)
      }
      if (idea.isaretli) {
        const { olcut } = idea
        if (skipped(olcut)) evidence(who, 'ölçüt okuması', olcut)
        else {
          const read = reading('ölçüt okuması', olcut?.dosya, 'ölçüt okuru', olcut?.okur)
          if (read && criteria && same(read) === same(criteria)) missing.push(`${who}: ölçüt okuması ölçüt dosyasının kendisi`)
        }
        evidence(who, 'katılma eşiği', idea.esik)
        const rival = idea.rakip
        if (skipped(rival)) evidence(who, 'en yakın güncel rakip', rival)
        else if (!rival || !text(rival.ad) || !text(rival.fark)) missing.push(`${who}: en yakın güncel rakip ve somut fark yazılmamış`)
        else {
          const real = evidence(who, 'güncel rakip tazelemesi', rival.dosya)
          if (real && scan && same(real) === same(scan)) missing.push(`${who}: en yakın rakip ilk taramadan alınmış; seçimden önceki tazeleme ayrı dosyada durur`)
        }
      }
      if (missing.length === before) done.push(`${who}: ${idea.karar}${idea.isaretli ? ', işaretli' : ''}${how}`)
    }
  }
  const scope = list.length > 1 ? `tur ${list.join(', ')}` : `tur ${list[0]}`
  if (!marked) {
    if (text(noMark)) skips.push(`${scope}: hiçbir fikir işaretlenmedi: ${noMark}`)
    else missing.push(`${scope}: hiçbiri işaretlenmemiş ve nedeni ("isaretYok") yazılmamış`)
  }
  if (marked && !ranks.has(1)) {
    if (text(noMark)) skips.push(`${scope}: birinci sıra boş: ${noMark}`)
    else missing.push(`${scope}: birinci sırada fikir yok ve nedeni ("isaretYok") yazılmamış`)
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
