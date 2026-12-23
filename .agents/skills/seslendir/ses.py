#!/usr/bin/env python3
"""Kendi sesinle İngilizce seslendirme: üret, temizle, ölç, seç, altyazısını yaz.

Ses örneği, model ve çıktılar bu bilgisayarda kalır; hiçbir ses dosyası dışarı gitmez.
Yöntem ve kurallar: SKILL.md.

    python ses.py saglik <profil.json>
    python ses.py yap    <profil.json> <sahneler.json> <çıktı klasörü> [--tohum 1,2,3] [--sahne 1,4] [--ekran-karti]
    python ses.py onizle <çıktı klasörü>

`yap` yarıda kesilirse aynı komut kaldığı yerden sürer.
Çıkış: 0 bütün sahneler hazır, 1 eksik, yenilenemeyen ya da özellikle dinlenecek sahne var ya da klasör eski sürümden, 2 ayar, kurulum ya da dosya hatası.
"""
import argparse
import difflib
import hashlib
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
import wave
import zlib
from itertools import count, islice
from pathlib import Path

import numpy as np

SR = 24000
METIN_ESIGI = 0.97
SURE_PAYI = 1.05  # görüntü sese göre kesilir, yüzde beşlik taşma sorun değildir
SON_HARF = 0.14  # sondaki t/d, hecenin bitişinden en geç bu kadar sonra patlar (sn; gerçek kayıtlarda ölçüldü)


class AyarHatasi(Exception):
    """Kullanıcının düzeltebileceği ayar ya da dosya eksiği."""


class Uretilmedi(AyarHatasi):
    """Sahnenin kimi sesi çıkmadı: öbür sahneler sürer. `coktu`: program hiç ses vermeden hata koduyla kapandı."""
    coktu = False


# ---------------------------------------------------------------- ses dosyası

def oku(yol):
    with wave.open(str(yol)) as w:
        sr, kanal, bayt = w.getframerate(), w.getnchannels(), w.getsampwidth()
        if bayt != 2:
            raise AyarHatasi(f'{yol}: 16 bit WAV olmalı')
        x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768
    return (x.reshape(-1, kanal).mean(axis=1) if kanal > 1 else x), sr


def yaz(yol, x, sr=SR):
    with wave.open(str(yol), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def ffmpeg(x, sr, suzgec):
    with tempfile.TemporaryDirectory() as d:
        a, b = Path(d, 'a.wav'), Path(d, 'b.wav')
        yaz(a, x, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(a), '-af', suzgec, '-ar', str(SR), '-ac', '1', str(b)], check=True)
        return oku(b)[0]


# ---------------------------------------------------------------- ses ölçüleri

def db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def _tikirtisiz(sesli, x, n, esik):
    """İki yanı sessiz, 40 ms'den kısa ses konuşma değil tıkırtıdır; hecenin hemen ardındaki ise son harftir."""
    kosular = np.flatnonzero(np.diff(np.concatenate([[0], sesli, [0]]))).reshape(-1, 2)
    ara = np.concatenate([[len(x)], kosular[1:, 0] - kosular[:-1, 1], [len(x)]])  # dosyanın başı ve sonu sessiz sayılır
    out = sesli.copy()
    for (i, j), once, sonra in zip(kosular, ara, ara[1:]):
        if once > SON_HARF * 100 and sonra >= 8:  # kare 10 ms; yumuşatma boşluğu iki yandan birer kare daraltır
            yer = np.flatnonzero(np.abs(x[max(0, i - 1) * n:(j + 1) * n]) > 1.5 * esik)
            if len(yer) and yer[-1] - yer[0] < 4 * n:
                out[i:j] = False
    return out if out.any() else sesli


def duraklar(x, sr=SR, en_az=0.1):
    """Konuşmanın içindeki sessiz aralıklar, konuşmanın başı ve sonu (örnek sayısıyla)."""
    n = int(sr * 0.01)
    e = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, axis=1) + 1e-12)
    e = np.convolve(np.pad(e, 1, mode='edge'), np.ones(3) / 3, 'valid')
    esik = np.percentile(e, 95) * 0.06
    sesli = _tikirtisiz(e > esik, x, n, esik)
    yer = np.where(sesli)[0]
    bas, son = yer[0], yer[-1] + 1
    out, i = [], bas
    while i < son:
        if sesli[i]:
            i += 1
            continue
        j = i
        while j < son and not sesli[j]:
            j += 1
        if (j - i) * 0.01 >= en_az:
            out.append((i * n, j * n))
        i = j
    return out, bas * n, son * n


def konusma_duzeyi(x, sr=SR):
    n = int(0.02 * sr)
    s = np.array([db(x[i:i + n]) for i in range(0, len(x) - n, n)])
    return float(np.percentile(s[s > s.max() - 35], 70))


def _tepeler(x, sr):
    """5 ms'lik parçaların 1,5 kHz üstündeki tepe düzeyi: dokunma sesi orada belirgindir, oda uğultusu sayılmaz."""
    spektrum = np.fft.rfft(x)
    spektrum[np.fft.rfftfreq(len(x), 1 / sr) < 1500] = 0
    y = np.fft.irfft(spektrum, len(x))
    n = int(sr * 0.005)
    m = len(y) // n
    return 20 * np.log10(np.abs(y[:m * n].reshape(-1, n)).max(1) + 1e-6), n


def tikirtilar(x, sr=SR, esik=14):
    """Konuşulmayan yerlerdeki kısa tıkırtılar: (saniye, zeminden kaç dB yüksek)."""
    p, n = _tepeler(x, sr)
    ara, bas, son = duraklar(x, sr)
    sessiz = np.zeros(len(p), bool)
    sessiz[:max(0, bas // n - 12)] = True
    sessiz[son // n + 16:] = True
    for i, j in ara:
        sessiz[i // n + 12:max(i // n + 12, j // n - 10)] = True
    if sessiz.sum() < 6:
        return []
    zemin = np.median(p[sessiz])
    out = []
    for i in np.where(sessiz & (p > zemin + esik))[0]:
        t, yukseklik = i * 0.005, round(float(p[i] - zemin))
        if out and t - out[-1][0] <= 0.05:
            out[-1] = (out[-1][0], max(out[-1][1], yukseklik))
        else:
            out.append((round(float(t), 2), yukseklik))
    return out


# ---------------------------------------------------------------- temizlik

def bastir(x, sr=SR, pay=5.0, son_harf=13.0):
    """Duraklardaki tıkırtıyı zemine indirir, konuşmaya dokunmaz.

    Konuşma bittikten 40-140 ms sonrasında zeminin `son_harf` dB üstüne izin verilir: oradaki
    ses sondaki t/d'dir, silinince "testnet" "tesla" duyuluyordu.
    """
    p, n = _tepeler(x, sr)
    m = len(p)
    ara, bas, son = duraklar(x, sr)
    sessiz, izin = np.zeros(m, bool), np.zeros(m)
    sessiz[:max(0, bas // n - 10)] = True
    for i, j in ara + [(son, len(x))]:
        i, j = i // n, j // n
        sessiz[i + 8:max(i + 8, j - 9)] = True
        izin[i + 8:i + 28] = son_harf
    if sessiz.sum() < 6:
        return x
    zemin = np.median(p[sessiz])
    kisma = np.zeros(m)
    yuksek = sessiz & (p > zemin + np.maximum(izin, pay))
    kisma[yuksek] = zemin + izin[yuksek] - p[yuksek]
    kisma = np.array([kisma[max(0, i - 2):i + 3].min() for i in range(m)])
    kisma[~sessiz] = 0
    return x * 10 ** (np.interp(np.arange(len(x)), (np.arange(m) + 0.5) * n, kisma) / 20)


def kirp(x, sr=SR, pay=(0.05, SON_HARF + 0.02)):  # sonda 20 ms sönme payı
    _, bas, son = duraklar(x, sr)
    return yumusat(x[max(0, bas - int(pay[0] * sr)):son + int(pay[1] * sr)].copy(), sr)


def yumusat(x, sr=SR, sure=0.02):
    f = int(sure * sr)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    return x


def oda_sesi(oda, uzunluk, tohum, sr=SR):
    """Gerçek oda sesi; uzun cümle için 60 ms geçişle ileri geri döner, başlangıcı dosyaya göre değişir."""
    f = int(0.06 * sr)
    r = np.linspace(0, 1, f)
    y, ters = oda.copy(), True
    while len(y) < uzunluk + len(oda):
        ek = oda[::-1] if ters else oda
        ters = not ters
        y = np.concatenate([y[:-f], y[-f:] * np.sqrt(1 - r) + ek[:f] * np.sqrt(r), ek[f:]])
    k = int(np.random.default_rng(tohum).integers(0, len(y) - uzunluk))
    return y[k:k + uzunluk]


def temizle(ham, hedef, profil):
    """Model çıktısını yayına hazırlar. Hız ve perde değişmez: hız ayarı sesi robotlaştırıyordu."""
    x, sr = oku(ham)
    if sr != SR:
        x = ffmpeg(x * 0.8, sr, f'aresample={SR}')
    duzey, zemin = profil.get('duzey_db', -25), profil.get('zemin_db', -56)
    x = kirp(bastir(x))
    x = x * 10 ** ((duzey - konusma_duzeyi(x)) / 20)
    x = ffmpeg(x * 0.5, SR, ','.join(filter(None, [profil.get('ton'), 'highpass=f=70'])))
    x = x * 10 ** ((duzey - konusma_duzeyi(x)) / 20)
    if profil.get('oda'):
        oda = oku(profil['oda'])[0]
        x = x + oda_sesi(oda, len(x), zlib.crc32(Path(hedef).name.encode())) * 10 ** ((zemin - db(oda)) / 20)
    yaz(hedef, np.clip(bastir(yumusat(x), pay=9.0), -0.98, 0.98))


# ---------------------------------------------------------------- metin

SAYILAR = {k: i for i, k in enumerate(
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
SAYILAR.update({k: (i + 2) * 10 for i, k in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())})
HARF_HARF = re.compile(r'\b(?:[A-Za-z]\.){2,}')
PARA = re.compile(r'\$\s?(\d+(?:[.,]\d+)*(?: (?:thousand|million|billion))?)')
OLUMSUZ = {'no', 'not', 'never', 'without', 'cannot', 'nobody', 'nothing', 'impossible'}
BUYUKLUK = {'million', 'billion'}


def rakamla(kelimeler):
    """"two hundred fifty six" → "256": döküm sayıyı bazen yazıyla, bazen rakamla verir."""
    out, binler, parca = [], 0, None

    def bitir():
        nonlocal binler, parca
        if parca is not None:
            out.append(str(binler + parca))
        binler, parca = 0, None

    for k in kelimeler:
        v = SAYILAR.get(k)
        if v is None:
            if k == 'hundred' and parca:
                parca *= 100
            elif k == 'thousand' and parca:
                binler, parca = parca * 1000, 0
            else:
                bitir()
                out.append(k)
        elif parca is None or (parca == 0 and binler):
            parca = v
        elif (parca >= 100 and parca % 100 == 0) or (parca % 100 >= 20 and parca % 10 == 0 and 0 < v < 10):
            parca += v
        else:
            bitir()
            parca = v
    bitir()
    return out


def sozcukler(metin):
    """Karşılaştırma biçimi: harf harf okunan kısaltma birleşir, "dot" ve noktalama düşer, sayılar rakam olur."""
    metin = HARF_HARF.sub(lambda m: m.group().replace('.', ''), metin).lower().replace('’', "'")
    metin = re.sub(r'\s+(?=[.,]\d)', '', metin).replace('%', ' percent')  # döküm "1,000"i "1 ,000" diye bölüyor
    metin = re.sub(r'\bdollar\b', 'dollars', PARA.sub(r'\1 dollars', metin))
    return rakamla(re.findall(r"[a-z0-9]+(?:'[a-z]+)*", re.sub(r'\bdot\b', ' ', metin)))


def bitisik(sozler):
    return ''.join(sozler).replace("'", '')


def sade(metin):
    return bitisik(sozcukler(metin))


def farklar(yazilan, duyulan):
    """Yazılanla duyulan arasındaki kelime farkları: (yazılan, duyulan). Ayrı ya da bitişik yazım fark değildir."""
    a, b = sozcukler(yazilan), sozcukler(duyulan)
    if bitisik(a) == bitisik(b):
        return []
    return [(' '.join(a[i:j]), ' '.join(b[k:m])) for tur, i, j, k, m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
            if tur != 'equal' and bitisik(a[i:j]) != bitisik(b[k:m])]


def agir(fark):
    """Anlamı değiştiren farklar: sayısı ya da olumsuzluğu tutmayanlar ("can" yerine "can't", 250 yerine 215)."""
    def oz(metin):
        kelimeler = metin.split()
        return re.findall(r'\d', metin), [k for k in kelimeler if k in BUYUKLUK], sum(k in OLUMSUZ or k.endswith("n't") for k in kelimeler)
    return [f for f in fark if oz(f[0]) != oz(f[1])]


def yazim_farki(altyazi, okunus):
    """Altyazıyla okunuşun sayısı ya da olumsuzluğu ayrılan yerleri, üyenin yazdığı sözle: (altyazı, okunuş)."""
    if not agir(farklar(altyazi, okunus)):
        return []
    a, b, out = altyazi.split(), okunus.split(), []
    for _, i, j, k, m in difflib.SequenceMatcher(None, [sade(q) for q in a], [sade(q) for q in b], autojunk=False).get_opcodes():
        if agir(farklar(' '.join(a[i:j]), ' '.join(b[k:m]))):
            if i == j or k == m:  # bir yanı boşsa komşu kelimelerle yazılır
                i, j, k, m = max(0, i - 1), j + 1, max(0, k - 1), m + 1
            out.append((' '.join(a[i:j]).rstrip('.,;:!?'), ' '.join(b[k:m]).rstrip('.,;:!?')))
    return out or [(altyazi, okunus)]


def fark_yaz(fark):
    return ', '.join(f'"{y}" yerine "{d}"' if y and d else f'eksik "{y}"' if y else f'fazla "{d}"' for y, d in fark)


def hece(kelime):
    kelime = re.sub(r'[^a-z]', '', kelime.lower())
    n = len(re.findall(r'[aeiouy]+', kelime))
    if n > 1 and kelime.endswith('e') and not kelime.endswith('le'):
        n -= 1
    if n > 1 and kelime.endswith('ed') and not kelime.endswith(('ted', 'ded')):
        n -= 1
    return max(1, n)


def hece_say(metin):
    """Harf harf okunan kısaltmada her harf bir hecedir."""
    harfler = sum(len(m.group()) // 2 for m in HARF_HARF.finditer(metin))
    return harfler + sum(hece(k) for k in re.findall(r"[A-Za-z']+", HARF_HARF.sub(' ', metin)))


# ---------------------------------------------------------------- sahneler ve üretim

def json_oku(yol):
    try:
        return json.loads(Path(yol).read_text(encoding='utf-8'))
    except FileNotFoundError:
        raise AyarHatasi(f'{yol}: dosya yok') from None
    except json.JSONDecodeError as e:
        raise AyarHatasi(f'{yol}: JSON okunamadı ({e})') from None


def json_yaz(yol, veri):
    """Yazarken kesilirse eski dosya bozulmadan kalır."""
    yarim = yol.with_suffix('.tmp')
    yarim.write_text(json.dumps(veri, ensure_ascii=False, indent=1), encoding='utf-8')
    yarim.replace(yol)


def sahneleri_oku(yol):
    sahneler = json_oku(yol).get('sahneler') or []
    if not sahneler:
        raise AyarHatasi(f'{yol}: "sahneler" listesi boş')
    nolar = [s.get('no') for s in sahneler]
    if any(not isinstance(n, int) for n in nolar) or len(set(nolar)) != len(nolar):
        raise AyarHatasi(f'{yol}: her sahnenin kendine ait bir "no" sayısı olmalı')
    for s in sahneler:
        if not str(s.get('altyazi', '')).strip():
            raise AyarHatasi(f'{yol}: {s["no"]}. sahnenin "altyazi" metni yok')
        s.setdefault('okunus', s['altyazi'])
        if re.search(r'\d', s['okunus']):
            raise AyarHatasi(f'{yol}: {s["no"]}. sahnenin okunuşunda rakam var; sayıyı yazıyla yaz ("twenty-six")')
    return sahneler


def ad(no, tohum):
    return f's{no:02d}-{tohum}'


def tohumu(kimlik):
    return int(kimlik.split('-')[1])


def istekler(sahneler, profil, tohumlar):
    out = []
    for s in sahneler:
        sure = s.get('sure') or hece_say(s['okunus']) / profil['hiz'][0]
        for t in tohumlar:
            out.append({
                'id': ad(s['no'], t), 'text': s['okunus'], 'language': 'en', 'seed': t * 41 + s['no'],
                'voice_ref': profil['ornek']['ses'], 'reference_text': profil['ornek']['dokum'],
                'options': {**profil.get('istek', {}), 'max_tokens': str(math.ceil(sure * 12.5 * 1.5))},
            })
    return out


def izler(liste, profil):
    """Her sesin neyle okunduğu (metin, örnek kaydın içeriği, model ya da ayar değişince değişir) ve üst sınırı."""
    ornek = hashlib.sha256(Path(profil['ornek']['ses']).read_bytes()).hexdigest()
    ortak = [ornek, profil['aile'], profil['model'], profil.get('oturum', [])]
    out = {}
    for r in liste:
        secenek = {k: v for k, v in r['options'].items() if k != 'max_tokens'}
        oz = json.dumps([{**r, 'options': secenek}, ortak], sort_keys=True)
        out[r['id']] = f'{hashlib.sha256(oz.encode()).hexdigest()} {r["options"]["max_tokens"]}'
    return out


def dolu(yol, taban=1e-3):
    """Dosya okunuyor ve içinde `taban`dan yüksek ses var mı?"""
    try:
        x, sr = oku(yol)
    except (AyarHatasi, wave.Error, EOFError, OSError, ValueError):
        return False
    return len(x) > 0.2 * sr and np.abs(x).max() > taban


def guncel(ham, kimlik, iz):
    """Ham ses bu izle okunmuş ve sağlam mı? İz üst sınırsız da verilebilir."""
    dosya = ham / f'{kimlik}.iz'
    kayit = dosya.read_text(encoding='ascii', errors='replace') if dosya.exists() else ''
    return iz in (kayit, kayit.partition(' ')[0]) and dolu(ham / f'{kimlik}.wav')


def uret(liste, profil, ham, ekran_karti=False):
    """Eksik ya da başka metinle okunmuş sesleri modele okutur; yeni ses okutulduysa True döner.

    Model ASCII olmayan yolu açamadığı için iş, profildeki `gecici` klasöründe döner.
    """
    iz = izler(liste, profil)
    eksik = [r for r in liste if not guncel(ham, r['id'], iz[r['id']])]
    if not eksik:
        return False
    ham.mkdir(parents=True, exist_ok=True)
    gecici = Path(profil['gecici'])
    gecici.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=gecici) as d:
        istek = Path(d, 'istek.json')
        istek.write_text(json.dumps({'requests': eksik}, ensure_ascii=False), encoding='utf-8')
        komut = [profil['arac'], '--task', 'tts', '--family', profil['aile'], '--model', profil['model'],
                 '--backend', 'cuda' if ekran_karti else 'cpu', '--request-sequence', str(istek), '--out-dir', d]
        komut += [] if ekran_karti else ['--threads', str(profil.get('islemci', 8))]
        for o in profil.get('oturum', []):
            komut += ['--session-option', o]
        print(f'{", ".join(r["id"] for r in eksik)} okutuluyor ({"ekran kartı" if ekran_karti else "işlemci, ses başına 2-3 dakika"})', flush=True)
        with open(ham / 'gunluk.txt', 'a', encoding='utf-8') as gunluk:
            kod = subprocess.run(komut, stdout=gunluk, stderr=subprocess.STDOUT, cwd=Path(profil['arac']).parent).returncode
        for r in eksik:
            if dolu(Path(d, f'{r["id"]}.wav')):
                (ham / f'{r["id"]}.iz').unlink(missing_ok=True)
                shutil.move(str(Path(d, f'{r["id"]}.wav')), str(ham / f'{r["id"]}.wav'))
                (ham / f'{r["id"]}.iz').write_text(iz[r['id']], encoding='ascii')  # iz en son: yarım kalan ses hazır sayılmaz
    kalan = [r['id'] for r in eksik if not guncel(ham, r['id'], iz[r['id']])]
    if kalan:
        hata = Uretilmedi(f'model {", ".join(kalan)} için ses üretmedi (çıkış {kod}). Neden: {ham / "gunluk.txt"}')
        hata.coktu = bool(kod) and len(kalan) == len(eksik)
        raise hata
    return True


# ---------------------------------------------------------------- ölçüm ve seçim

def dokumcu():
    from faster_whisper import WhisperModel
    try:
        model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
    except Exception as e:  # ilk açılışta iner; ağ kapalıysa burada düşer
        raise AyarHatasi(f'döküm modeli açılamadı: {e}') from None

    def dok(yol):
        parcalar, _ = model.transcribe(str(yol), language='en', beam_size=3, word_timestamps=True, condition_on_previous_text=False)
        return [(k.word.strip(), float(k.start), float(k.end)) for p in parcalar for k in p.words]
    return dok


def olc(yol, sahne, dok):
    x, sr = oku(yol)
    ara, bas, son = duraklar(x, sr, 0.12)
    kelimeler = dok(yol)
    duyulan = ' '.join(k for k, _, _ in kelimeler)
    return {
        'ad': Path(yol).stem, 'sure': round(len(x) / sr, 2), 'hiz': round(hece_say(sahne['okunus']) / ((son - bas) / sr), 2),
        'metin': round(difflib.SequenceMatcher(None, sade(sahne['okunus']), sade(duyulan), autojunk=False).ratio(), 3),
        'fark': farklar(sahne['okunus'], duyulan),
        'tikirti': len(tikirtilar(x, sr)), 'durak': [round((j - i) / sr, 2) for i, j in ara], 'duyulan': duyulan, 'kelimeler': kelimeler,
    }


def kusurlar(o, sahne, profil):
    """Sesin seçilmesine engel olanlar; boşsa ses kullanılabilir."""
    az, cok = profil['hiz']
    out = []
    if o['metin'] < METIN_ESIGI:
        out.append(f'metin tutmuyor ({o["metin"]:.2f})')
    if o['tikirti']:
        out.append(f'{o["tikirti"]} tıkırtı')
    if sahne.get('sure') and o['sure'] > sahne['sure'] * SURE_PAYI:
        out.append(f'{o["sure"]:.1f} sn, sahne {sahne["sure"]} sn')
    if not az <= o['hiz'] <= cok:
        out.append(f'hız {o["hiz"]} hece/sn, gerçek ses {az}-{cok}')
    return out


def sec(olculer, sahne, profil):
    """Kusursuzlar içinde sırayla: anlamı değişmeyen, farklı kelimesi az olan, gerçek konuşma hızına yakın olan."""
    orta = sum(profil['hiz']) / 2
    uygun = [o for o in olculer if not kusurlar(o, sahne, profil)]
    return min(uygun, key=lambda o: (bool(agir(o['fark'])), sum(max(len(q.split()) for q in f) for f in o['fark']), abs(o['hiz'] - orta)), default=None)


# ---------------------------------------------------------------- altyazı

def parcala(metin, en_cok=84):
    """Altyazı parçaları: en çok iki satır, cümle sonundan ya da virgülden bölünür, çok kısa cümle yanındakine eklenir."""
    def bol(p):
        if len(p) <= en_cok:
            return [p]
        orta = len(p) / 2
        yerler = [m.end() for m in re.finditer(r'[,;:](?=\s)', p)] or [m.start() for m in re.finditer(r'\s', p)]
        if not yerler:
            return [p]
        k = min(yerler, key=lambda y: abs(y - orta))
        return bol(p[:k].strip()) + bol(p[k:].strip())

    out = []
    for cumle in re.split(r'(?<=[.!?])\s+', metin.strip()):
        for p in bol(cumle):
            if out and len(out[-1]) + len(p) + 1 <= en_cok and min(len(out[-1]), len(p)) < 25:
                out[-1] += ' ' + p
            else:
                out.append(p)
    return out


def altyazi(metin, kelimeler, sure):
    """Parçaları duyulan kelimelerin zamanına oturtur: yazılan ve duyulan metin harf harf hizalanır."""
    parcalar = parcala(metin)
    yazilan, sahip = '', []
    for i, p in enumerate(parcalar):
        s = sade(p)
        yazilan += s
        sahip += [i] * len(s)
    duyulan, zaman = '', []
    for k, bas, son in kelimeler:
        s = sade(k)
        duyulan += s
        zaman += [bas + (son - bas) * j / max(1, len(s)) for j in range(len(s))]
    ilk, sonra = {}, {}
    for blok in difflib.SequenceMatcher(None, yazilan, duyulan, autojunk=False).get_matching_blocks():
        for j in range(blok.size):
            i, t = sahip[blok.a + j], zaman[blok.b + j]
            ilk.setdefault(i, t)
            sonra[i] = t
    baslar = [ilk.get(i) for i in range(len(parcalar))]
    for i, b in enumerate(baslar):  # hiç eşleşmeyen parça komşularının arasına yerleşir
        if b is None:
            onceki = baslar[i - 1] if i else 0.0
            sonraki = next((q for q in baslar[i + 1:] if q is not None), sure)
            baslar[i] = onceki + (sonraki - onceki) / 2 if i else 0.0
    out = []
    for i, p in enumerate(parcalar):
        bas = max(0.0, baslar[i] - 0.05)
        sinir = baslar[i + 1] - 0.05 if i + 1 < len(parcalar) else sure
        son = min(sinir, max(sonra.get(i, bas) + 0.35, bas + 0.8))
        out.append({'bas': round(bas, 2), 'son': round(max(son, bas + 0.1), 2), 'metin': p})
    return out


def srt(satirlar):
    def saat(t):
        ms = round(t * 1000)
        return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
    return '\n'.join(f'{i}\n{saat(s["bas"])} --> {saat(s["son"])}\n{s["metin"]}\n' for i, s in enumerate(satirlar, 1))


# ---------------------------------------------------------------- komutlar

GEREKLI = ('arac', 'model', 'aile', 'ornek', 'gecici')


def kayit_denetle(yol, taban=1e-3):
    try:
        with wave.open(str(yol)) as w:
            uygun = (w.getnchannels(), w.getframerate(), w.getsampwidth()) == (1, SR, 2)
    except (wave.Error, EOFError):
        uygun = False
    if not uygun or not dolu(yol, taban):
        raise AyarHatasi(f'{yol}: kayıt tek kanal, 24 kHz, 16 bit WAV olmalı ve boş olmamalı. '
                         'Çevir: ffmpeg -i kayit.m4a -ac 1 -ar 24000 -c:a pcm_s16le kayit.wav')


def konusma_hizi(yol, dokum):
    """Örnek kaydın hece/saniyesinden kabul aralığı: yüzde yirmi altı ve üstü."""
    if re.search(r'\d', dokum):
        raise AyarHatasi('örneğin dökümünde rakam var; sayıyı okunduğu gibi yaz ("ninety-seven")')
    x, sr = oku(yol)
    _, bas, son = duraklar(x, sr)
    hiz = hece_say(dokum) * sr / int(son - bas)
    if not 2.5 <= hiz <= 6.5:
        print(f'Uyarı: örnek kayıtta ölçülen hız {hiz:.1f} hece/sn, konuşma 2.5-6.5 arasında olur. '
              'Kaydın başındaki ve sonundaki boşluğu kırp, dökümün kayıtla aynı olduğuna bak.')
    return [round(hiz * 0.8, 1), round(hiz * 1.2, 1)]


def profil_oku(yol):
    profil = json_oku(yol)
    eksik = [k for k in GEREKLI if k not in profil]
    if eksik:
        raise AyarHatasi(f'{yol}: eksik ayar: {", ".join(eksik)}')
    ornek, dokum = profil['ornek'].get('ses', ''), profil['ornek'].get('dokum', '')
    if not dokum.strip():
        raise AyarHatasi(f'{yol}: örneğin dökümü yok; döküm verilmezse model aksanı bırakıyor')
    for k, y in [('arac', profil['arac']), ('model', profil['model']), ('ornek.ses', ornek), ('oda', profil.get('oda'))]:
        if y is not None and not Path(y).is_file():
            raise AyarHatasi(f'{yol}: {k} bulunamadı: {y}')
    for k, y in [('model', profil['model']), ('ornek.ses', ornek), ('gecici', profil['gecici'])]:
        if not str(y).isascii():
            raise AyarHatasi(f'{yol}: "{k}" yolunda Türkçe harf olmamalı, program açamıyor: {y}')
    kayit_denetle(ornek)
    if profil.get('oda'):
        kayit_denetle(profil['oda'], taban=0)  # sessiz odanın kaydı zaten kısıktır
    if 'hiz' not in profil:
        profil['hiz'] = konusma_hizi(ornek, dokum)
    return profil


def program_acilir(profil):
    """Dosyanın yerinde olması yetmez: eksik kütüphaneyle program açılmıyor."""
    if sys.platform == 'win32':  # eksik kütüphane penceresi çıkıp komutu bekletmesin
        import ctypes
        ctypes.windll.kernel32.SetErrorMode(0x0001)
    try:
        kod = subprocess.run([profil['arac'], '--help'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60).returncode
    except (OSError, subprocess.TimeoutExpired) as e:
        kod = e
    if kod != 0:
        raise AyarHatasi(f'program açılmıyor ({kod}): {profil["arac"]}. İki zip de aynı klasöre açıldı mı?')


def denetle(profil):
    """Eksik araç, dakikalarca ses okutulduktan sonra değil başta söylenir."""
    program_acilir(profil)
    if not shutil.which('ffmpeg'):
        raise AyarHatasi('ffmpeg kurulu değil')
    try:
        import faster_whisper  # noqa: F401
    except ImportError:
        raise AyarHatasi('faster-whisper kurulu değil: python -m pip install faster-whisper') from None


def saglik(profil_yolu):
    profil = profil_oku(profil_yolu)
    denetle(profil)
    print('Hazır: araç, model, ses örneği, ffmpeg ve döküm yerinde.')
    print('Kabul edilen konuşma hızı {}-{} hece/sn (profilde "hiz" yoksa örnek kayıttan ölçülür).'.format(*profil['hiz']))
    return 0


def eski_surumden(rapor, secilen):
    """Seçilmiş ses var ama neyle okunduğu yazılı değil: neyin korunacağı bilinemez."""
    kayitli = {int(no) for no, k in rapor.items() if isinstance(k['adaylar'], dict)}
    return len(kayitli) < len(rapor) or any(int(y.stem[1:]) not in kayitli for y in secilen.glob('s*.wav') if y.stem[1:].isdigit())


def yap(profil_yolu, sahne_yolu, cikti, tohumlar=None, secili=None, ekran_karti=False):
    """`secilen/` içindeki ses yalnız yerine uygun yenisi konurken ya da okunuşu, ses ayarı veya sahnesi değişince değişir.

    Geçerliliği `olcum.json`'daki kaydından okunur: ham sesin silinmesi, programın çökmesi ya da koşunun kesilmesi onu bozmaz.
    """
    profil, sahneler, cikti = profil_oku(profil_yolu), sahneleri_oku(sahne_yolu), Path(cikti)
    sinir = json_oku(sahne_yolu).get('sinir')
    if sinir is not None and not isinstance(sinir, (int, float)):
        raise AyarHatasi(f'{sahne_yolu}: "sinir" saniye olmalı (175)')
    bilinmeyen = sorted(set(secili or []) - {s['no'] for s in sahneler})
    if bilinmeyen:
        raise AyarHatasi(f'böyle sahne yok: {", ".join(map(str, bilinmeyen))}')
    ham, son, secilen, olcum = (cikti / q for q in ('ham', 'son', 'secilen', 'olcum.json'))
    rapor = json_oku(olcum) if olcum.exists() else {}  # {sahne: {secilen: kimlik, adaylar: {kimlik: ölçü, iz, elendi}}}
    if eski_surumden(rapor, secilen):
        print(f'{cikti}: bu klasör eski sürümle üretilmiş ya da olcum.json silinmiş, yeni bir klasör ver. Hiçbir dosyaya dokunulmadı.', file=sys.stderr)
        return 1
    denetle(profil)
    for d in (son, secilen):
        d.mkdir(parents=True, exist_ok=True)
    uyarilar = [f'Uyarı: {s["no"]}. sahne: altyazıda "{a}", okunuşta "{o}" yazıyor; aynı şeyi söylediklerine bak'
                for s in sahneler for a, o in yazim_farki(s['altyazi'], s['okunus'])]
    print(''.join(f'{u}\n' for u in uyarilar), end='', flush=True)
    oda = Path(profil['oda']).read_bytes() if profil.get('oda') else b''
    temizlik = hashlib.sha256(json.dumps([profil.get(k) for k in ('ton', 'duzey_db', 'zemin_db')]).encode() + oda).hexdigest()
    dok, yenilenmeyen, coken = dokumcu(), [], 0

    def olculer(s, tohumlar, sinirli=True):
        out = []
        for kimlik, iz in izler(istekler([s], profil, tohumlar), profil).items():
            oz = iz.partition(' ')[0]
            if guncel(ham, kimlik, iz if sinirli else oz):
                temizle(ham / f'{kimlik}.wav', son / f'{kimlik}.wav', profil)
                out.append({**olc(son / f'{kimlik}.wav', s, dok), 'iz': oz, 'temizlik': temizlik})
        return out

    def bugunku(s):
        """Sahnenin bugünkü okunuşu ve ses ayarıyla ölçülmüş okumaları; süresine bakılmaz."""
        adaylar = rapor[str(s['no'])]['adaylar']
        iz = izler(istekler([s], profil, map(tohumu, adaylar)), profil)
        return {k: o for k, o in adaylar.items() if iz[k].partition(' ')[0] == o['iz']}

    def yerinde(s):
        """Seçilen sesin ölçüsü; dosyası yoksa, bozuksa ya da konurken kesildiyse None."""
        kayit = rapor[str(s['no'])]
        return bugunku(s).get(kayit['secilen']) if not kayit.get('konuyor') and dolu(secilen / f's{s["no"]:02d}.wav') else None

    def altyazi_yaz(s, o):
        (secilen / f's{s["no"]:02d}.srt').write_text(srt(altyazi(s['altyazi'], o['kelimeler'], o['sure'])), encoding='utf-8')

    def yerlestir(s, o):
        """Önce kayıt, sonra ses: arada kesilirse aynı komut ya da tam koşu tamamlar."""
        kayit = rapor[str(s['no'])]
        kayit['adaylar'][o['ad']] = {**o, 'elendi': False}
        kayit.update(secilen=o['ad'], konuyor=True)
        json_yaz(olcum, rapor)
        shutil.copy(son / f'{o["ad"]}.wav', secilen / f's{s["no"]:02d}.wav')
        kayit['konuyor'] = False
        json_yaz(olcum, rapor)
        altyazi_yaz(s, o)

    metin = {str(s['no']): s for s in sahneler}
    rapor = {**{no: {'secilen': None, 'adaylar': {}} for no in metin}, **rapor}
    for no, kayit in rapor.items():
        s, secim = metin.get(no), kayit['secilen']
        if secim and not (s and secim in bugunku(s)):
            print(f'{no}. sahnenin seçimi silindi: {"metni ya da ses ayarı değişti" if s else "sahne metin dosyasında yok"}', flush=True)
            for uzanti in ('wav', 'srt'):
                (secilen / f's{int(no):02d}.{uzanti}').unlink(missing_ok=True)
            kayit['secilen'] = None
        elif secim and (o := yerinde(s)):
            altyazi_yaz(s, o)
    json_yaz(olcum, rapor)

    for s in sahneler:
        no, kayit, simdiki, bilinen = s['no'], rapor[str(s['no'])], yerinde(s), bugunku(s)
        onceki, elenen, adaylar = kayit['secilen'], {k for k, o in bilinen.items() if o['elendi']}, []
        if secili and no not in secili:
            continue
        if onceki and (not secili or kayit.get('konuyor') and not tohumlar):  # seçim korunur; yerinde değilse ya da temizlik ayarı değiştiyse aynı okuma konur
            aday = [] if simdiki and simdiki['temizlik'] == temizlik else [tohumu(onceki)]
            adaylar = olculer(s, aday, sinirli=False)
        else:  # açıkça yazılan tohum geçerlidir; yazılmadıysa --sahne denenmemiş, tam koşu elenmemiş ilk iki tohumu okur
            atla = {tohumu(k) for k in (bilinen if secili else elenen)}
            aday = [t for t in tohumlar or [] if secili or t not in atla] or list(islice((t for t in count(1) if t not in atla), 2))
        if not adaylar and (secili or not simdiki):
            try:
                if uret(istekler([s], profil, aday), profil, ham, ekran_karti):
                    coken = 0
            except Uretilmedi as e:
                coken = coken + 1 if e.coktu else 0
                if coken == 2:
                    raise AyarHatasi(f'{e}. Art arda iki sahne böyle düştü, program çöküyor olabilir; koşu durduruldu') from None
                print(f'{no:2d}. sahne: {e}', flush=True)
            adaylar = olculer(s, aday)
        en_iyi = sec(adaylar, s, profil)
        kayit['adaylar'].update({o['ad']: {**o, 'elendi': o['ad'] in elenen} for o in adaylar if o['ad'] != onceki})
        if en_iyi:
            if onceki not in (None, en_iyi['ad']):
                kayit['adaylar'][onceki]['elendi'] = True
            yerlestir(s, en_iyi)
        elif simdiki and not secili:
            if aday:
                print(f'{no:2d}. sahne: {onceki} yeni temizlik ayarıyla yenilenemedi, önceki hâli duruyor', flush=True)
            en_iyi = simdiki
        else:
            if not simdiki and onceki in [o['ad'] for o in adaylar]:
                kayit['secilen'] = None
            json_yaz(olcum, rapor)
        if en_iyi:
            fark = f'{"DİNLE" if agir(en_iyi["fark"]) else "fark"}: {fark_yaz(en_iyi["fark"])}' if en_iyi['fark'] else 'metin tam'
            print(f'{no:2d}. sahne: {en_iyi["ad"]} · {en_iyi["sure"]:.1f} sn · {fark}', flush=True)
            continue
        if simdiki:
            yenilenmeyen.append(no)
        print(f'{no:2d}. sahne: {f"yeni ses çıkmadı, önceki ({onceki}) duruyor" if simdiki else "uygun ses çıkmadı"}', flush=True)
        for o in adaylar:
            fark = [f'fark: {fark_yaz(o["fark"])}'] if o['fark'] else []
            print(f'     {o["ad"]}: {"; ".join(kusurlar(o, s, profil) + fark)}', flush=True)

    # Bu koşuda okutulmayan sahnelerin bekleyen işi de sayılır.
    hazir = {s['no']: o for s in sahneler if (o := yerinde(s))}
    eksik = [s['no'] for s in sahneler if s['no'] not in hazir or s['no'] in yenilenmeyen]
    dinle = [no for no, o in hazir.items() if agir(o['fark'])]
    toplam = sum(o['sure'] for o in hazir.values())
    print(f'{len(hazir)}/{len(sahneler)} sahne hazır, toplam {toplam:.1f} sn: {secilen}')
    if eksik:
        print(f'Sesi eksik ya da yenilenmedi: {", ".join(map(str, eksik))}. sahne')
    if dinle:
        print(f'Özellikle DİNLE, sayı ya da olumsuzluk farklı duyuldu: {", ".join(map(str, dinle))}. sahne')
    if sinir and toplam > sinir:
        print(f'Uyarı: sesler toplam {toplam:.1f} sn, sınır {sinir} sn')
    for no, o in hazir.items():
        if kusurlar(o, metin[str(no)], profil):
            print(f'Uyarı: {no}. sahne: ses ({o["ad"]}) duruyor ama bugünkü ayara uymuyor: {"; ".join(kusurlar(o, metin[str(no)], profil))}')
    print(''.join(f'{u}\n' for u in uyarilar), end='')
    return 1 if eksik or dinle else 0


def onizle(cikti, ara=1.0):
    """Seçilenleri birer saniye arayla tek dosyada toplar; dinleyen kişi sahneyi numarasıyla söyler."""
    yollar = sorted(Path(cikti, 'secilen').glob('s*.wav'))
    if not yollar:
        raise AyarHatasi(f'{cikti}: seçilmiş ses yok, önce "yap"')
    parcalar, t = [], 0.0
    for y in yollar:
        x, sr = oku(y)
        print(f'{int(t // 60)}:{int(t % 60):02d}  {y.stem}')
        parcalar += [x, np.zeros(int(ara * sr))]
        t += len(x) / sr + ara
    hedef = Path(cikti, 'onizleme.wav')
    yaz(hedef, np.concatenate(parcalar))
    print(hedef)
    return 0


def sayilar(metin):
    try:
        return [int(q) for q in metin.split(',')]
    except ValueError:
        raise argparse.ArgumentTypeError(f'"{metin}": virgülle ayrılmış sayılar olmalı (1,2,3)') from None


def main(argv=None):
    p = argparse.ArgumentParser(prog='ses.py', description='Kendi sesinle İngilizce seslendirme')
    alt = p.add_subparsers(dest='komut', required=True)
    a = alt.add_parser('saglik')
    a.add_argument('profil')
    a = alt.add_parser('yap')
    a.add_argument('profil')
    a.add_argument('sahneler')
    a.add_argument('cikti')
    a.add_argument('--tohum', type=sayilar)
    a.add_argument('--sahne', type=sayilar)
    a.add_argument('--ekran-karti', action='store_true')
    a = alt.add_parser('onizle')
    a.add_argument('cikti')
    s = p.parse_args(argv)
    try:
        if s.komut == 'saglik':
            return saglik(s.profil)
        if s.komut == 'onizle':
            return onizle(s.cikti)
        return yap(s.profil, s.sahneler, s.cikti, s.tohum, s.sahne, s.ekran_karti)
    except (AyarHatasi, OSError) as e:  # OSError: dosya başka programda açık, disk dolu
        print(f'Hata: {e}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
    sys.exit(main())
