#!/usr/bin/env node
// Yabancı kodun çalıştığı kap. Sınırlar burada durur ki komut her seferinde elle yazılıp biri unutulmasın. Proje klasöründen çalışır.
//   node kap.mjs indir mergen/guvenlik-<kisa-ad>/kopya "npm ci --ignore-scripts --git=git"   internetli; yalnız indiren komut yazılır
//   node kap.mjs derleyici mergen/guvenlik-<kisa-ad>/kopya 0.8.28                  Solidity derleyicisini indirir; kopya bağlanmaz
//   node kap.mjs sina mergen/guvenlik-<kisa-ad>/kopya "forge test --offline"       ağ kapalı, kopya salt okunur; iş kabın içindeki geçici kopyada yapılır
// kapsam.md'den iki satır okur: "Onay:" ad, tarih ve kullanıcının cümlesini, "Kap görüntüsü:" ad@sha256:özet'i taşır. İkisinden de tek satır olmalı.
// Özet ister, çünkü "nightly" gibi bir etiket yarın başka bir görüntüyü gösterebilir. Docker yerine başka program: KAP_PROGRAM=podman
// Çıkış: kaptaki komutunki; 2 kural eksik ya da yanlış kullanım, 3 kap programı yok.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { indirmeIzi, indireniKapat, kapAdi, kopyaKlasoru } from './kopya-temizle.mjs'

const SINIR = ['run', '--rm', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges', '--pids-limit', '512', '--memory', '8g']

function main([is, klasor, komut]) {
  const dur = (neden, kod = 2) => { console.error(neden); return kod }
  const kopya = kopyaKlasoru(klasor)
  if (!kopya || !komut || !['indir', 'derleyici', 'sina'].includes(is) || (is === 'derleyici' && !/^\d+\.\d+\.\d+$/.test(komut))) {
    return dur('kullanım (proje klasöründen, kopyanın içinden değil): node kap.mjs <indir|sina> mergen/guvenlik-<kisa-ad>/kopya "<komut>" ya da derleyici … <sürüm>')
  }
  const yol = join(dirname(kopya), 'kapsam.md'), kapsam = existsSync(yol) ? readFileSync(yol, 'utf8') : ''
  // Aynı satırdan iki tane varsa hangisinin bizim olduğu belli değildir: program sayfasından yapıştırılmış olabilir.
  const satir = (ad) => { const s = [...kapsam.matchAll(new RegExp(`^${ad}:(.*)$`, 'gm'))]; return s.length === 1 ? s[0][1].trim() : '' }
  if (!/^[^,"“<]+,[^,"“<]+,\s*["“].{3,}["”]$/.test(satir('Onay'))) return dur("kapsam.md'de tek bir onay satırı olmalı: Onay: <ad>, <tarih>, \"<kullanıcının cümlesi>\". Yoksa iş başlamaz")
  const goruntu = satir('Kap görüntüsü')
  if (!/^[a-z0-9]\S*@sha256:[0-9a-f]{64}$/.test(goruntu)) return dur("kapsam.md'de tek bir \"Kap görüntüsü: <ad>@sha256:<özet>\" satırı olmalı")
  if (is === 'sina' && existsSync(join(kopya, '.git'))) return dur('kopyada .git duruyor: önce kopya-temizle.mjs <kopya klasörü> --git')
  if (is === 'indir' && !indireniKapat(kopya)) return dur('önceki indirme kabı kapanmadı ya da kapandığı görülemedi')

  // Derleyicinin klasörünü Docker açarsa yöneticinin olur, kaptaki kullanıcı yazamaz. forge onu XDG_DATA_HOME altında arar.
  const derleyici = join(dirname(kopya), 'derleyici'), yer = (son) => ['-e', 'XDG_DATA_HOME=/derleyici', '-v', `${derleyici}:/derleyici${son}`]
  mkdirSync(derleyici, { recursive: true })
  const kap = {
    indir: ['--name', kapAdi(kopya), '-v', `${kopya}:/kopya`, '-w', '/kopya', goruntu, 'bash', '-c', komut],
    derleyici: [...yer(''), goruntu, 'bash', '-c', `mkdir -p /tmp/b/src && cd /tmp/b && echo "pragma solidity ${komut}; contract B {}" > src/B.sol && forge build`],
    sina: ['--network', 'none', '-v', `${kopya}:/kopya:ro`, ...yer(':ro'), goruntu, 'bash', '-c', `cp -r /kopya /tmp/is && cd /tmp/is && ${komut}`],
  }[is]
  const program = process.env.KAP_PROGRAM || 'docker', iz = indirmeIzi(kopya)
  if (is === 'indir') writeFileSync(iz, program) // yarım kalırsa durur; temizlik, kabın kapandığını görmeden başlamaz
  const s = spawnSync(program, [...SINIR, ...kap], { stdio: ['ignore', 'inherit', 'inherit'] })
  if (is === 'indir' && (s.error || s.status === 0)) rmSync(iz, { force: true })
  if (s.error) return dur(`${program} çalışmıyor. Kap yoksa yabancı kod derlenmez ve çalıştırılmaz, yalnız okunur.`, 3)
  return s.status ?? 1
}

process.exitCode = main(process.argv.slice(2))
