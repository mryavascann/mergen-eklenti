---
name: devir
description: Seçilen fikri kodlayacak ayrı bir geliştirici ajana verilecek, kendi başına yeterli devir prompt'unu Kalemşor'a yazdırır (Adım 9). Fikir, teknoloji yığını, platform tuzakları, doğrulanmış veriler, mimari, kapsam, güvenlik ve test, bütçe, teslim listesi, README ve vitrin şartları. Final fikir onaylandıktan sonra, kullanıcı geliştirmeye geçmek istediğinde ya da "kodlamaya başlayalım" dediğinde kendiliğinden kullan.
---

# /mergen:devir

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`.

`durum.md`'de onaylı final fikir yoksa dur ve `/mergen:derin` öner.

**Önce: kim kodlayacak?** Ayrı oturum ya da kişiyse aşağıdaki 13 bölüm tek metin olur. Bu oturum işi görev görev dağıtacaksa tek büyük metin yazılmaz, çünkü okunmuyor: Kalemşor yalnız `mergen/<kisa-ad>/devir/temel.md`'yi yazar (en çok 120 satır: masraf ve test ağı kararı, sabit kurallar, doğrulanmış veriler, tuzaklar, açık kararlar, çelişkiler, kabul testleri; 7, 9, 12 ve 13. bölümlerin kuralları: sırlar, önce test, etkinlik kuralları, kendi işini hazır ilan etmemek; `surec` bölüm 8'deki "Ardını topla"); ana oturum her görev brifinginin ilk satırına onun yolunu koyar.

**Kalemşor**'u (`mergen:kalemsor`) devir modunda çağır. Brifinge şunları ver: final fikir kartı ve Adım 5–6 çıktıları, primitif tablosu ve "gerçekte ne çalışıyor" bulguları, tasarım kısıtları, geçmiş projelerden dersler, etkinlik kuralları ve teslim şartları, havuzdan ilgili uyarı ve tarif kartları (kendi cümlelerinle), vitrin planı, çıktı yolu `mergen/<kisa-ad>/devir-promptu.md` (görev görev yolda `devir/temel.md`).

Prompt'un ilk ekranında (fikirden önce, bir sayfada) masraf tablosu ve test ağı kararı durur: `kalem | tutar | geri gelir mi | parasız yol | ne zaman gerekir`. Para, onay anında ilk kez duyulmaz; test ağı kopyası ya da simülatör "doğrulanmadı" bırakılmaz, devir öncesi denenir. Test ağındaki kolaylığın (musluk, otomatik bakiye) ana ağda neyle karşılanacağı da yazılır. İlk kilometre taşı iki şey içerir: makine denetimi (kullanıcı adı ve yol karakterleri, örneğin "ğ" gibi harfler; yerel ayar; hesap bağlantıları) ve dış bağımlılıkla en basit uçtan uca deneme (örneğin kullanıcının gerçek cüzdanıyla test ağında boş bir işlemi imzalayıp gönderme; `kitler.md` bölüm 1). Geliştirici prompt'u `surec` bölüm 8'deki "Ardını topla" ile ana oturum için bölüm 7'deki "Çalışma düzeni" kurallarını taşır: ağır işler alt ajana, bağlam eşiği sayıyla.

Prompt şunları içerir:

1. **Fikir ve odak.** Tek cümle, kullanıcı, demo senaryosu, karar verenlerin baktığı şeyler. "Demoda ya da videoda görünmüyorsa yapma" kuralı.
2. **Teknoloji yığını.** Araçlar ve okunacak doküman linkleri.
3. **Platforma özgü kurallar ve tuzaklar.** Tasarım kısıtları ve geçmiş projelerden çıkan dersler.
4. **Doğrulanmış veriler.** Adresler, parametreler, uç noktalar, sürümler; kaynağıyla. Ajanın tahmin etmemesi gereken her şey.
5. **Mimari.** Parçalar, veri hattı ve her riskli parça için B planı.
6. **Kapsam ve sıra.** Çekirdek / olsa iyi olur / kapsam dışı. Saat içermeyen, sıralı kilometre taşları; "bir öncekini bitirmeden sonrakine geçme" kuralı. Ekranı olan üründe görünüm ayrı taştır, Nakkaş yapar (`/mergen:arayuz`).
7. **Güvenlik ve test.** Erişim kontrolü, girdi sınırları, sırların saklanması. Testler önce yazılır; hepsi yeşil olmadan commit, deploy ya da "bitti" yok.
8. **Bütçe ve kota.** Test bakiyesi, işlem ücreti, API kotası gibi harcanınca geri gelmeyen şeyler.
9. **Etkinlik kuralları ve teslim listesi.** Önceden yazılmış kod kuralı dahil.
10. **README ve vitrin.** README ilk ekranı (vitrin planındaki son hali), "nasıl denenir" bölümü, canlı adres, demo videosu ve ekran görüntüleri teslimin parçasıdır; README kodla birlikte güncel tutulur. Kulüp bir hackathonu README yüzünden ön elemede kaybetti.
11. **Yapma listesi.**
12. **Ortam değişkenleri.** Anahtarlar prompt'a ve repoya yazılmaz; nereye konacakları tarif edilir.
13. **Ürün denetimi.** `${CLAUDE_PLUGIN_ROOT}/skills/surec/urun-denetimi.md` bölüm 1'deki özellik satırı biçimi ve bölüm 2'den bu ürünün akışlarına uyan sorular, kabul testi olarak prompt'a yazılır; önceki etkinliklerin dersleri ve kullanıcının önceki düzeltmeleri de (`kitler.md`). Geliştirici satırları raporunda verir (aynı makinedeyse prompt'ta yazan mutlak yoldaki `kanit.md`'ye yazar); `kanit.md` ürün deposuna girmez, Mergen taşır ve kanıtı açar. Geliştirici kendi işini "hazır" ilan etmez: bağımsız denetim ve teslim kararı Mergen oturumunda ve kullanıcıdadır.

Kalemşor'un komut aracı yoktur: önceki ürün derslerini Mergen `node "${CLAUDE_PLUGIN_ROOT}/skills/surec/denetim.mjs" mergen/<kisa-ad> --plan --deftersiz` ile çıkarır, elle okunacak dosyaları da açar ve Kalemşor'un brifingine yalnız uyan dersleri koyar. Taşınan dersler defteri ve dosya yolları kişiseldir, prompt'a girmez.

**Sıra.** Yeni bir site ya da uygulama ekranı için ajan iki yönü çizer, gerekçeli önerisini kendisi seçer, kodlar ve demo filmini çeker; ara taslakta "A mı B mi" diye sormaz. İnsan durağı bitmiş üründedir: kullanıcı bitmiş ürünü ve filmi birlikte görüp yorum yapar. Kullanıcı görüp beğenmeden site yayına çıkmaz, film yüklenmez, form gönderilmez. Film, tasarım kendi içinde bitmeden çekilmez (yeniden çekim masrafı ajanın riskidir). Kullanıcı yoksa iş durmaz: ürün ve film hazır bekletilir, ajan ekrana bağlı olmayan başka parçaya geçer. Elle yürütülen üye oturumunda yön seçimi üyenindir: üye isterse iki yönü görüp kendisi seçer. Bu durak kullanıcı "artık gerek yok" diyene kadar geçerlidir. Ön yüz istemeyen, yalnız mühendisliğe bakan bir etkinlikte organizatörün neyi puanladığı, videoyla birlikte kullanıcıya tek cümleyle yazılır.

**Depo.** Ürün deposu ilk günden gizli açılır ve her yeşil adım aynı gün itilir; teslim günü geçmişiyle birlikte herkese açılır (jüri ilerlemeyi görür, "yalnız yarışma süresinde yapılan iş" şartı GitHub'ın kendi kayıtlarıyla desteklenir, bilgisayar bozulursa iş kaybolmaz). Açmadan önce geçmişte anahtar ve kişisel bilgi taranır; commit yazarı GitHub'ın gizli e-posta adresidir. Geçmiş sonradan süslenmez, tarih oynanmaz.

Kullanıcı bu etkinlikte gerisini Mergen'in yürütmesini istediyse `${CLAUDE_PLUGIN_ROOT}/skills/surec/kendi-basina.md` uygulanır.

Prompt'la birlikte kurulum kiti (`kurulum.md`) ve canlı deneme kiti hazırlanır: `${CLAUDE_PLUGIN_ROOT}/skills/surec/kitler.md` bölüm 1–2. Kullanıcıya kalan işler ilk gün, tek listede verilir.

Anlatı işleri (pitch, sunum, video metni) Mergen oturumunda kalır; geliştirici ajan karışmaz.

İkinci model açıksa dar ve testi yazılabilen parçalar ona verilebilir (`${CLAUDE_PLUGIN_ROOT}/skills/surec/ikinci-model.md` bölüm 5).

Prompt'u kendin oku; eksik ya da çelişkili yer varsa Kalemşor'a düzelttir.

**"Bitti" ölçütü.** Şu yedisi sağlanmadan "devir hazır" denmez; durak mesajında her biri işaretlenir:

1. Veri paketi varsa tek temiz klasörde (en çok birkaç MB), ham veri dışarıda, betiklerin sırası yazılı, söz verilen temizlik yapılmış.
2. Gizli değer taraması yapılmış.
3. Bir `OKU` dosyası var.
4. Yeniden üretilmemiş sayılar "önce yeniden üret" diye işaretli.
5. Kullanıcıya klasörün tam yolu verilmiş.
6. Kurulum kiti (`kurulum.md`) ve canlı deneme kiti hazır.
7. Prompt'ta kabul testleri, özellik satırı biçimi, `--plan --deftersiz` çıktısından uyan önceki dersler ve kullanıcının önceki düzeltmeleri var.

**Durakta istenecekler:** Prompt'a girecek anahtarların ve adreslerin nereden geleceği; dışarıda bırakılanlara itiraz.
