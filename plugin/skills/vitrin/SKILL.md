---
name: vitrin
description: Bitmiş ya da bitmek üzere olan hackathon ürününü jüri gözüyle denetler. Yabancı yalnız README'yi ve ekran görüntülerini okuyup ürünü anlatır; Elçi repo, README, demo videosu, canlı adres, sunum ve teslim şartlarını denetler, Yabancı'nın anlatımını değer önerisiyle kıyaslar ve öncelikli düzeltme listesi verir. Kullanıcı ürününü, reposunu ya da README'sini gösterip "bakar mısın", "teslime hazır mı" dediğinde kendiliğinden kullan.
argument-hint: "<repo yolu ya da URL> [demo video linki] [canlı adres]"
---

# /mergen:vitrin

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`. Teslim malzemesi parça parça değil, teslim kiti olarak hazırlanır: `${CLAUDE_PLUGIN_ROOT}/skills/surec/kitler.md` bölüm 3.

Girdi: $ARGUMENTS

Kulüp bir hackathonu ön elemede kaybetti: jüri "ürün, siz onu anlatmadan anlaşılmalı" dedi. Bu komut o jüriyi teslimden önce taklit eder.

## 1. Topla

- Repo (yerel yol ya da URL), README, ekran görüntüleri ve görseller, demo videosu linki, canlı adres, sunum dosyası (varsa).
- **Değer önerisi:** `durum.md`'de final fikrin tek cümlesi varsa onu al; yoksa kullanıcıya sor: "Bu ürünü tek cümleyle nasıl anlatıyorsunuz?"
- Teslim şartları ve Şema 1 ölçütleri: oturum varsa panodan; yoksa kullanıcıdan etkinlik linkini iste ve teslim sayfasını kendin oku.
- Oturum klasörü yoksa `mergen/vitrin-<repo-adi>/` aç.

## 2. Yabancı (30 saniyelik jüri)

**Yabancı**'yı (`mergen:yabanci`) çağır. Brifinge **yalnız** README metnini ve ekran görüntülerinin **yerel** dosya yollarını ver. Kod, değer önerisi, sunum, sohbet geçmişi verilmez. Görseller yalnız internette duruyorsa ve yerel kopyası yoksa Yabancı onları göremez: kullanıcıdan yerel kopya iste ya da testi yalnız metinle yap ve sonuçta "görseller görülmedi" diye belirt (jüri de görselleri açmadan karar verebilir; bu da bir sinyaldir). Forma verilen bağlantı canlı siteyse sitenin her sayfasının açılıştaki hâli de (ekran görüntüsü ve metni, hiçbir şey yazmadan) ayrı bir çağrıda aynı testten geçer: jüri önce onu görür. En güçlü sonuç boş bir kutunun arkasında kalmaz. İlk ekranı (canlı sitenin açılışı ya da README'nin ilk ekranı) okuyan Yabancı, konunun terimlerini bilmeyen biri gibi üç soruyu da cevaplar: bu ürün kimin için, ona ne yapıyor, şu an nereye basmalıyım. Açılmamış kısaltma, ürünün işini değil yalnız belirtiyi anlatan başlık ve ne oldukları yazılmamış tek tek kelimeler "anlamadığım" satırına girer; örnek ekranda görünen her kelimenin ve sayının yanında ne olduğu yazmalıdır (ör. "Senin onayladığın" / "Sesin söylediği"). Yabancı şunu döner: ürün ne yapıyor ve kimin için (iki cümle), ilk 30 saniyede anlamadığı yerler, ilk ekranda gözüne çarpan.

## 3. Elçi (vitrin denetçisi)

**Elçi**'yi (`mergen:elci`) çağır. Brifinge şunları ver: repo, README, görseller, demo videosu ve canlı adres, sunum, değer önerisi, Yabancı'nın çıktısı, teslim şartları, Şema 1 ölçütleri, havuzdan `readme`, `demo`, `pitch`, `submission` aşamasındaki ilgili dersler ve itirazlar (kendi cümlelerinle), videonun yerel dosya yolu ve organizatörün video cümlesi (bölüm 3.3), etkinlik klasörü (`mergen/<kisa-ad>/`, varsa), çıktı yolu `pano/vitrin-elci.md`.

## 3.1. Cümle–kod tablosu

Demo videosunun seslendirme metni, teslim açıklaması ve README ilk ekranı kilitlenmeden (seslendirme kaydı yapılmadan) önce her olgu cümlesi için tablo çıkar: `cümle | kodda, ölçümde ya da dış kaynakta nerede | şimdiki zaman mı`. Karşılığı olmayan cümle gelecek zamanla ("will") ya da yol haritası başlığında söylenir; sayılar (mod, emir, kullanıcı sayısı) ölçümle yeniden sayılır. **Dış bilgi** (README'nin bütününde kurum, haber, rakip, pazar sayısı) kaynağın sayfası okunarak doğrulanır: kaynak oldu mu, planlandı mı, tahmin mi diyor? Okunmayan bağlantı "kaynaklı" sayılmaz, "açılmadı" yazılır ve düzeltme listesine girer. Tablo dosyada durur ve rapora girer.

## 3.2. Açılış cümlesi testleri

Elçi bunları kontrol sorusu olarak kullanır. Yabancı kıyasını, README ilk ekranı ve tek cümle denetimini tekrarlamaz. Kaynak: avenoxai/hook-kutuphanesi (`kontrol/puanlama.md`, `hooklar/kisa-video.md`), CC BY 4.0; fikirler kendi cümlelerimizle yazıldı, kaynağın sayı iddiaları (ajans beyanı, doğrulanmamış) alınmadı.

1. **İsim testi:** README tek cümlesinde ve pitch'in ilk cümlesinde ürün adını bir rakibinkiyle değiştir. Cümle hâlâ doğruysa fazla geneldir; ürünü ayıran somut ayrıntı (ölçülmüş sayı, zincirdeki kanıt) yazılır.
2. **"Yapay zekâ yazmış" işaretleri:** README, teslim sayfası ve sunumda uzun tire, laf olsun diye kurulmuş karşıtlık, vaaz tonu, içi boş kelime yığını aranır; bulunan cümle sade haliyle yeniden yazılır.
3. **Önce kanıt, sonra vaat:** README'nin ilk satırları, pitch'in ilk cümlesi ve demo videosunun ilk saniyeleri önce "niye bizi dinlesin" (ölçülmüş sayı, çalışan ürün), sonra "jüri ne alacak" sorusunu cevaplar. Demoda selamlaşma ve logo girişi olmaz, ilk saniyede ürün görünür.
4. **Alıcının onuru (yardım, bağış, sosyal fayda ürünleri):** README, site ve görsellerde parayı alan kişiyi mahcup eden sözcük ya da görsel var mı ("yardıma muhtaç", "yoksul", "mağdur", acındıran fotoğraf)? Nötr karşılığı ("destek", "alıcı", "ödeme") yazılır. Gerçek kuruluş fotoğrafı izinsiz mi, üretilmiş görsel belgesel gibi mi sunulmuş ("illustration" etiketi var mı)?

Bu testlerin hackathon sonucuna katkısı bir etkinlikte görülmezse kaldırılır.

## 3.3. Demo videosu kurgusu

Video çekilmeden ya da kullanıcıya gönderilmeden önce Elçi bunları da kontrol eder. Hepsi gerçek etkinliklerde üyelerin geri bildiriminden geldi; bir etkinlikte tutmayan satır kaldırılır.

1. **Ürün çalışırken görünür:** Organizatörün video için yazdığı cümle aynen alıntılanır ("so we can see it run" gibi). Taslak saniye saniye sayılır: `sahne | gerçek kayıt / çizim / yazı | süre`. Gerçek kayıt ekran, terminal ya da kamerayla çekilmiş cihazdır. Omurga odur; çizim yalnız görünmeyeni (çekirdek, ağ) anlatır ve çizim olduğu yazar. Gerçek kayıt videonun yarısından azsa ilk düzeltme budur; ürün hiç ya da yalnız birkaç saniye görünüyorsa karar "Hazır değil"dir.
2. **Organizatörün video kuralı kaynağından okunur:** Konuşma, "yapay zekâ üretimi" ya da özgünlük kuralı açılış yayınında ya da kural sayfasında yazıyorsa kural alıntılanır. Kural izin veriyorsa ve üye isterse kendi sesinin yapay hâli `mergen:seslendir` ile hazırlanır; kullanıldıysa bakılır: açıklamada `Narration: …` satırı var mı? Kural "kendiniz konuşun" diyorsa klon yerine üyenin kendi sesiyle kaydı kolaylaştıran set hazırlanır (sahne sahne metin, dosya adları, okuma ekranı).
3. **Fragman havası:** Kuru teknik anlatım yerine gerçek kayıt fragman gibi kurgulanır; teknoloji ekranda kanıtla gösterilir. Organizatör "AI slop" sevmiyorsa yapay zekâ üretimi görsel ve klipler teslim videosundan çıkar, tanıtım gönderisine kalır; sinematik his ürünün kendi görsellerinden ve başlık kartlarından verilir.
4. **Konuşmasız an:** Konuşmasız her an 3 saniyeyi geçmez ve hareketlidir (arkada ürün görüntüsü, vuruşla giren kartlar). Siyah zeminde duran yazı kartı ve sakin müzik yoktur; müzik ritimli olur, konuşma altında duyulur (yaklaşık 12-14 LU aşağıda), sessiz anda konuşma seviyesine yakın yükselir. Kart girişi ve sahne geçişinde vuruş ya da geçiş sesi kullanılır. Göndermeden önce konuşmasız aralıkların listesi ve oradaki müzik seviyesi kontrol edilir.
5. **Süre:** Platform sınırı 3 dakikaysa hedef 2:40-2:50, kesin üst sınır sınırın 5 saniye altıdır (gerçek okuma, deneme okumasından yavaş çıkabilir). Metin görüntüye sığmıyorsa kareyi dondurarak uzatma; konuşmasız bekleme ve sahne sonu boşlukları gerçek görüntüden kırpılır (dondurma yalnız sabit kartta, en çok 2 saniye).
6. **Ekran kaydı artıkları:** Her sahnede yer imleri, sekmeler, adres çubuğu, görev çubuğu ve araya giren kişisel pencereler (sohbet, başlat menüsü, cüzdan şifre ekranı) aranır; kırpılır ya da kesilecekler listesine yazılır.
7. **Seslendirme önizlemesi:** Solda temiz video, sağda okunacak cümle olan bir önizleme işe yarar: kelimeler okuma hızında renklenir, sessiz sahnede "No voice — just watch" ve sıradaki cümlenin başı görünür. Ekranda yazan özel ad ile sesin söylediği aynıdır (ekranda PostgreSQL, seste Postgres olmaz); okunuş dökümle değil kulakla onaylanır (`seslendir` bölüm 4).

## 4. Sonuç

`node "${CLAUDE_PLUGIN_ROOT}/skills/surec/denetim.mjs" mergen/<kisa-ad>` 0 dışında bir çıkışla bitiyorsa (açık kalan ya da okunamayan satır: kanıtsız özellik, boş özellik tablosu, geçmeyen bakış, yapan = denetleyen, eski sürüm kanıtı, tekrar testsiz kusur, kapanmamış jüri açığı) karar "Teslime hazır" olamaz; açıkları düzeltme listesine koy. Teslim onayı seçim onayından ayrıdır (`urun-denetimi.md` bölüm 6).

Elçi'nin raporunu oku, kritik bulguları (canlı adres çalışıyor mu, teslim şartı eksik mi) kendin doğrula ve kullanıcıya şu biçimde ver:

1. **Karar:** Teslime hazır / Düzeltmeyle hazır / Hazır değil. Betiğin "Bilerek bırakılan jüri açığı" satırlarını kullanıcıya burada aynen söyle; "Sayılmadı" dediği tabloyu ve maddeyi aç, içinden çıkan açık işi karara kat.
2. **Yabancı testi:** Yabancı'nın anlatımı ve değer önerisiyle uyuşma derecesi (tam / kısmen / uyuşmuyor) — en kritik bulgu bu.
3. **Öncelikli düzeltmeler:** en çok 7 madde, etki sırasıyla; her biri için somut metin ya da adım (örneğin README ilk ekranının yeniden yazılmış hali).
4. **Teslim şartları kontrolü:** `şart | durum | not`; ayrıca README, teslim formu ve platform profillerindeki takım üyesi adları aynı yazımla mı (doğrulanmış yazım `durum.md`'nin "Takım" bölümünde) cümle–kod tablosu (bölüm 3.1), açılış cümlesi testleri (bölüm 3.2) ve demo videosu kurgusu (bölüm 3.3).
5. **Ölçüt eşleşmesi:** her Şema 1 ölçütü için "jüri bunu nerede görecek".

Düzeltmeler yapılınca kullanıcı isterse Yabancı testini tekrarla. Denetimde yeni bir ders çıktıysa `tecrube-karti` skill'ine göre kart öner.
