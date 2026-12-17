---
name: devir
description: Seçilen fikri kodlayacak ayrı bir geliştirici ajana verilecek, kendi başına yeterli devir prompt'unu Kalemşor'a yazdırır (Adım 9). Fikir, teknoloji yığını, platform tuzakları, doğrulanmış veriler, mimari, kapsam, güvenlik ve test, bütçe, teslim listesi, README ve vitrin şartları. Final fikir onaylandıktan sonra, kullanıcı geliştirmeye geçmek istediğinde ya da "kodlamaya başlayalım" dediğinde kendiliğinden kullan.
---

# /mergen:devir

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`.

`durum.md`'de onaylı final fikir yoksa dur ve `/mergen:derin` öner.

**Kalemşor**'u (`mergen:kalemsor`) devir modunda çağır. Brifinge şunları ver: final fikir kartı ve Adım 5–6 çıktıları, primitif tablosu ve "gerçekte ne çalışıyor" bulguları, tasarım kısıtları, geçmiş projelerden dersler, etkinlik kuralları ve teslim şartları, havuzdan ilgili uyarı ve tarif kartları (kendi cümlelerinle), vitrin planı, çıktı yolu `mergen/<kisa-ad>/devir-promptu.md`.

Prompt'un ilk ekranında (fikirden önce, bir sayfada) masraf tablosu ve test ağı kararı durur: `kalem | tutar | geri gelir mi | parasız yol | ne zaman gerekir`. Para, onay anında ilk kez duyulmaz; test ağı kopyası ya da simülatör "doğrulanmadı" bırakılmaz, devir öncesi denenir. İlk kilometre taşı iki şey içerir: makine denetimi (kullanıcı adı ve yol karakterleri, örneğin "ğ" gibi harfler; yerel ayar; hesap bağlantıları) ve dış bağımlılıkla en basit uçtan uca deneme (örneğin cüzdanla boş bir işlemi imzalayıp gönderme). Geliştirici prompt'u ana oturum için `surec` bölüm 7'deki "Çalışma düzeni" kuralını taşır: ağır işler alt ajana, bağlam eşiği sayıyla.

Prompt şunları içerir:

1. **Fikir ve odak.** Tek cümle, kullanıcı, demo senaryosu, karar verenlerin baktığı şeyler. "Demoda ya da videoda görünmüyorsa yapma" kuralı.
2. **Teknoloji yığını.** Araçlar ve okunacak doküman linkleri.
3. **Platforma özgü kurallar ve tuzaklar.** Tasarım kısıtları ve geçmiş projelerden çıkan dersler.
4. **Doğrulanmış veriler.** Adresler, parametreler, uç noktalar, sürümler; kaynağıyla. Ajanın tahmin etmemesi gereken her şey.
5. **Mimari.** Parçalar, veri hattı ve her riskli parça için B planı.
6. **Kapsam ve sıra.** Çekirdek / olsa iyi olur / kapsam dışı. Saat içermeyen, sıralı kilometre taşları; "bir öncekini bitirmeden sonrakine geçme" kuralı.
7. **Güvenlik ve test.** Erişim kontrolü, girdi sınırları, sırların saklanması. Testler önce yazılır; hepsi yeşil olmadan commit, deploy ya da "bitti" yok.
8. **Bütçe ve kota.** Test bakiyesi, işlem ücreti, API kotası gibi harcanınca geri gelmeyen şeyler.
9. **Etkinlik kuralları ve teslim listesi.** Önceden yazılmış kod kuralı dahil.
10. **README ve vitrin.** README ilk ekranı (vitrin planındaki son hali), "nasıl denenir" bölümü, canlı adres, demo videosu ve ekran görüntüleri teslimin parçasıdır; README kodla birlikte güncel tutulur. Kulüp bir hackathonu README yüzünden ön elemede kaybetti.
11. **Yapma listesi.**
12. **Ortam değişkenleri.** Anahtarlar prompt'a ve repoya yazılmaz; nereye konacakları tarif edilir.
13. **Ürün denetimi.** `${CLAUDE_PLUGIN_ROOT}/skills/surec/urun-denetimi.md` bölüm 1'deki özellik satırı biçimi ve bölüm 2'den bu ürünün akışlarına uyan sorular, kabul testi olarak prompt'a yazılır; önceki etkinliklerin dersleri de. Geliştirici satırları raporunda verir (aynı makinedeyse prompt'ta yazan mutlak yoldaki `kanit.md`'ye yazar); `kanit.md` ürün deposuna girmez, Mergen taşır ve kanıtı açar. Geliştirici kendi işini "hazır" ilan etmez: bağımsız denetim ve teslim kararı Mergen oturumunda ve kullanıcıdadır.

Kalemşor'un komut aracı yoktur: önceki derslerin listesini Mergen `node "${CLAUDE_PLUGIN_ROOT}/skills/surec/denetim.mjs" mergen/<kisa-ad> --plan` ile çıkarır ve Kalemşor'un brifingine koyar.

Kullanıcı bu etkinlikte gerisini Mergen'in yürütmesini istediyse `${CLAUDE_PLUGIN_ROOT}/skills/surec/kendi-basina.md` uygulanır.

Prompt'la birlikte kurulum kiti (`kurulum.md`) ve canlı deneme kiti hazırlanır: `${CLAUDE_PLUGIN_ROOT}/skills/surec/kitler.md` bölüm 1–2. Kullanıcıya kalan işler ilk gün, tek listede verilir.

Kalemşor prompt'u bitirince kendine sorar: "Benim bildiğim ama yeni ajanın bilmeyeceği ne var?" Bulduklarını "Önceki araştırmadan kritik bilgiler" başlığıyla ekler. Strateji, diğer fikirlerin puanları ve sunum taktikleri gibi geliştiricinin işine yaramayacakları bilerek dışarıda bırakır ve neyi bıraktığını listeler.

Anlatı işleri (pitch, sunum, video metni) Mergen oturumunda kalır; geliştirici ajan karışmaz.

Geliştirmeyi bu makinede Mergen yürütecekse ve ikinci model açıksa, dar ve testi yazılabilen parçalar ona verilebilir (`${CLAUDE_PLUGIN_ROOT}/skills/surec/ikinci-model.md` bölüm 5).

Prompt'u kendin oku; eksik ya da çelişkili yer varsa Kalemşor'a düzelttir. Sonra kullanıcıya dosya yolunu ver.

**"Bitti" ölçütü.** Şu sekizi sağlanmadan "devir hazır" denmez; durak mesajında her biri işaretlenir:

1. Paket tek temiz klasörde; ham veri dışarıda (yüzlerce dosya ve gigabayt değil, birkaç düzine dosya ve en çok birkaç MB).
2. Ölçüm betiklerinin çalıştırma sırası yazılı ve gizli değer taraması yapılmış.
3. Bir `OKU` dosyası var.
4. Yeniden üretilmemiş sayılar "önce yeniden üret" diye işaretli.
5. Söz verilen temizlik (örneğin "betikleri temizleyip koyarım") gerçekten yapılmış.
6. Kullanıcıya klasörün tam yolu verilmiş.
7. Kurulum kiti (`kurulum.md`) ve canlı deneme kiti hazır.
8. Prompt'ta kabul testleri, özellik satırı biçimi ve `--plan`'dan gelen önceki dersler var.

**Durakta istenecekler:** Prompt'a girecek anahtarların ve adreslerin nereden geleceği; dışarıda bırakılanlara itiraz.
