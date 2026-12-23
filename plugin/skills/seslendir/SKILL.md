---
name: seslendir
description: Demo videosunun İngilizce anlatımını üyenin kendi sesinin yapay hâliyle hazırlar. Yarışmanın yapay sese izin verip vermediğine bakar, sesi üyenin bilgisayarında üretir, temizler, metinle karşılaştırır, altyazısını yazar. Kullanıcı "seslendir", "videoyu seslendir", "sesimi kullan", "anlatımı okut" dediğinde kendiliğinden kullan.
argument-hint: "<sahne metinleri ya da video klasörü>"
---

# /mergen:seslendir

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`.

Girdi: $ARGUMENTS

## 1. Bu yarışmada kullanılabilir mi?

Üretmeden önce etkinliğin kurallarında, sık sorulanlarda ve video ile ilgili duyurularda şunları ara: `AI voice`, `voiceover`, `text-to-speech`, `synthetic`, `narration`, `own voice`.

| Metin ne diyor | Ne yapılır |
|---|---|
| Yasak (22 Aralık 2026'da ETHGlobal 2026 ve Zama 5. sezon böyleydi) | Kullanılmaz, üye kendisi okur |
| Yasak yazmıyor ama organizatör özgün anlatım ya da kişinin kendi konuşmasını istemiş | Kullanılmaz, üye kendisi okur |
| Açıkça izin var | Kullanılır |
| Hiç söz etmiyor | Bulunan yer ve metin üyeye gösterilir, üye karar verir |

Kullanılırsa videonun açıklamasına tek satır girer: `Narration: my own voice, generated with a local AI voice model.` Jüri sorarsa doğrusu söylenir; "kendim okudum" denmez.

## 2. Değişmez sınırlar

- Yalnız sesin sahibi, kendi isteğiyle. Başkasının sesi üretilmez; "o izin verdi" yetmez, o kişi kendi bilgisayarında kurar.
- Ses örneği, üretilen sesler ve profil üyenin bilgisayarında kalır: depoya, havuza ve hiçbir internet hizmetine gitmez (dinletmek için öbür modele de). İstisnası yoktur.
- Üretilen sesle birinin söylemediği bir söz, onay ya da görüşme uydurulmaz; araç yalnız üyenin onayladığı anlatım metnini okur.

## 3. Kurulum (bir kez)

Yalnız Windows'ta denendi. Codex'te ağ kapalıysa ve yazma proje klasörüyle sınırlıysa model indirmesi ve `C:/ses` altına yazma izin ister. `ses.py saglik <profil>` "Hazır" diyorsa bu bölüm atlanır. Demiyorsa her indirme için ad, kaynak ve boyut yazılıp üyenin açık onayı alınır:

- Ses programı [audio.cpp v0.9.9](https://github.com/0xShug0/audio.cpp/releases/tag/v0.9.9). İki zip aynı klasöre açılır; ikincisi olmadan program işlemciyle de açılmaz:
  - `audio-v0.9.9-bin-windows-x64-cuda13.3.zip`, 289 MB, SHA-256 `fa125a53e4218e71927d7aaa2e879e0c619fa911a4f56adf2c680632992cd3f0`
  - `audio-v0.9.9-cudart-windows-x64-cuda13.3.zip`, 575 MB, SHA-256 `a93baa4b3807e32eac5aa7024fbaff2a7a4091d1b65cfac15b84e91382375c89`
- Model `VoxCPM2-GGUF/voxcpm2-q8_0.gguf`, [audio-cpp/audio.cpp-gguf](https://huggingface.co/audio-cpp/audio.cpp-gguf), 2.955 MB, SHA-256 `8df1faf274e1bdeedef1fd9ddd6aba6632536f66f2e080991d2352af35ceef72`. Lisansı Apache-2.0'dır ([modelin sayfası](https://huggingface.co/openbmb/VoxCPM2)); ödüllü yarışmada kullanılabilir.
- `ffmpeg` ve `python -m pip install numpy faster-whisper`. Döküm modeli `small.en` ilk çalıştırmada iner, ~480 MB.

Klasör yolu İngilizce harflerden oluşmalıdır (`C:\ses`): program "ğ" geçen yolu açamıyor.

**Örnek kayıt:** 10-15 saniye, İngilizce, sessiz oda, telefon ağza bir karış; üye anlatır gibi, kendi aksanıyla okur. Araç yalnız tek kanal, 24 kHz, 16 bit WAV kabul eder: `ffmpeg -i kayit.m4a -ac 1 -ar 24000 -c:a pcm_s16le C:/ses/ornek/p1.wav`. Kaydın başındaki ve sonundaki boşluğu kırp, yoksa konuşma hızı yanlış ölçülür. Dökümü kelimesi kelimesine, sayılar yazıyla profile girer; verilmezse model aksanı bırakıyor. Profil (`C:\ses\profil.json`):

```json
{
  "arac": "C:/ses/audiocpp/audiocpp_cli.exe", "model": "C:/ses/modeller/voxcpm2-q8_0.gguf", "aile": "voxcpm2",
  "oturum": ["voxcpm2.audiovae_tile_frames=128", "voxcpm2.audiovae_encoder_sample_capacity=320000"],
  "istek": {"ultimate_clone": "true", "guidance_scale": "1.5", "retry_badcase": "false"},
  "ornek": {"ses": "C:/ses/ornek/p1.wav", "dokum": "örneğin tam dökümü"}, "gecici": "C:/ses/gecici"
}
```

Üyenin konuşma hızını araç örnek kayıttan ölçer. İsteğe bağlı: `hiz` (ölçülenin yerine geçer: `[3.3, 4.9]`, hece/saniye), `oda` (aynı odada kaydedilmiş birkaç saniye sessizlik, biçimi örnek kayıtla aynı; duraklar yapay sessiz kalmaz), `ton` (ffmpeg süzgeci), `duzey_db`, `zemin_db`.

## 4. Metin

`sahneler.json`: `{"sinir": 175, "sahneler": [{"no": 1, "sure": 11, "altyazi": "ekranda görünen", "okunus": "modele giden"}]}`. `okunus` yazılmazsa `altyazi` okunur. Sesler toplam `sinir` saniyeyi aşarsa araç uyarır. Metni üye onaylar, sonra ses üretilir.

- Kısaltma harf harf, noktayla: `U.S.D.C.`. Sayı yazıyla: `twenty-six`. Adres: `farfield dot cash`.
- Döküm sayıyı rakamla yazar: `one hundred and fifty` ile `zero point five` doğru okunsa da fark çıkar; `a hundred` da `100`, `first` ve `June fifth` de `1st` ve `5th` diye yazılıp yalancı `DİNLE` (5. bölüm) verebilir. `one hundred fifty`, `half`, `one hundred` yaz.
- `altyazi` ile `okunus` aynı sayıyı ve aynı olumsuzluğu söylemeli. Ayrı görünürse araç durmaz, başta ve sonda uyarır: `$5M` ya da `June 5` gibi yazımda uyarı yalancıdır, 270 yazıp 260 okutmada değildir.
- Özel adlar (ürün, organizatör, teknik terim) metin onaya gitmeden listelenir. Okunuşu bilinmeyen adı üye organizatörün kendi videosundan dinler; orada yoksa metin onayından sonra, sahneler okutulmadan önce iki üç yazılış denenip üyeye dinletilir. Üyenin yadırgadığı ad aksan sayılıp geçilmez. Döküm bunu yakalamaz: doğru sesi de yanlış sesi de aynı yazdı ("virtax" hep "vertex"). Ekranda yazan ad seste geçen adla aynıdır.
- Ürün adından sonra iki nokta değil nokta: "Farfield: aid" bir solukta "Farfield eight" duyuldu.
- Metin sahneye sığmıyorsa cümle kısalır. Sesin hızı ve perdesi sonradan değiştirilmez: dinleyen "robot" ve "auto-tune" dedi.
- Bir sahne tek seferde okutulur; cümle cümle okutup birleştirmek akışı bozuyor.

## 5. Okut ve seç

Uzun sürer (işlemcide ses başına 2-3 dakika), arka planda çalıştırılır. Çıktı klasörü depo dışında olur (`C:/ses/<proje>`). Tohum, aynı metnin başka bir okumasıdır; araç her sahneyi 1 ve 2 numaralı tohumla iki kez okutur:

`python "${CLAUDE_PLUGIN_ROOT}/skills/seslendir/ses.py" yap <profil.json> <sahneler.json> <çıktı klasörü>`

Araç tıkırtıyı temizler, sesi yazıya döküp metinle karşılaştırır, uygun olanı altyazısıyla `secilen/` içine koyar. Kesilirse aynı komut kaldığı yerden sürer; `--sahne 1,2` ile başlandıysa yalnız kalan sahne verilir, yoksa biten de yeniden okunur. Seçilen ses yalnız yerine uygun yenisi konurken ya da sahnesi, okunuşu veya ses ayarı değişince değişir; altyazı dosyası her koşuda yenilenir. "Uygun ses çıkmadı" denen sahnede nedeni okunur: metin tutmuyorsa `okunus` düzeltilir, yalnız şanssızlıksa `--sahne 4` verilir, denenmemiş sıradaki iki tohum okunur (`--tohum 7,8` ile elle de seçilir). `fark` duyulan kelimenin metinden ayrıldığı yerdir. `DİNLE` farkın sayıda ya da olumsuzlukta olduğunu söyler: üye o sahneyi dinleyip onaylamadan iş bitmiş sayılmaz.

Varsayılan işlemcidir. `--ekran-karti` hızlıdır ama aynı anda ekran kartını kullanan başka iş (tarayıcı kaydı, oyun, 3B) varken verilmez: 6 GB'lık kartta sürücü çöktü ve bilgisayar kapandı.

## 6. Dinlet, sonra videoya koy

`python …/ses.py onizle <çıktı klasörü>` seçilenleri numara sırasıyla tek dosyada toplar. Üye dinler, beğenmediği sahnenin numarasını söyler; yalnız o sahne `--sahne` ile yeniden okunur, öbürlerinin sesi değişmez. Yenisi konunca eskisi elenir ve kendiliğinden geri gelmez; uygun yeni ses çıkmazsa önceki durur, çıkış 1 olur; yalnız o sahneye yeniden `--sahne` verilir, sıradaki tohumlar denenir. Ton, oda ya da düzey ayarı değişince `--sahne` vermeden koşulur, yoksa sahneler farklı düzeyde kalır. Tek sahne için dosyayı kısaltma, `--sahne` ver: dosyadan çıkan sahnenin sesi silinir. Üye dinlemeden ses videoya girmez: ölçüm tonlamayı duymaz, yanlış kelimeyi de kaçırabilir. Fark yazan kelimeyi özellikle dinle.

Videoda altyazı hep açıktır, görüntüye gömülür. `secilen/sNN.srt` zamanı sahnenin başından sayar: tek altyazı dosyası yapılırken her sahneye başladığı saniye eklenir. Görüntü sese göre kesilir, ses görüntüye uydurulmaz.
