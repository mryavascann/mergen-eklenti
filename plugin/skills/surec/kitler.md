# Üç kit: kurulum, canlı deneme, teslim

Bir üyenin beş hackathonluk ölçümünde en çok vakit fikirde değil burada gitti: kurulum ve hesap işleri, canlı deneme, teslim malzemesi. Mergen bunları kit hâlinde kendisi hazırlar; kullanıcıya yalnız onun yapabileceği adım kalır.

**Bölüşüm.** Mergen ya da geliştirici ajan: sayfayı açmak, ayarı bulmak, komutu çalıştırmak, dosyayı hazırlamak, sonucu denemek. Kullanıcı: hesap açma, şifre, doğrulama kodu, gizli anahtarı yerine yapıştırma, cüzdan imzası, ödeme, gönder ve yayınla düğmesi. Ajan bunları kullanıcı yerine yapmaz ve anahtarı sohbete istemez. Kullanıcıya bir iş kaldıysa tek mesajda gelir: sayfa açık (hangi pencerede, hangi adla), neye basacağı ve basınca ne göreceği yazılı. O adım bitince sonucu ajan kendisi okur (sayfadan, zincirden, günlükten); yalnız okuyamadığını sorar. Şifre ve anahtar adımında değeri okumaz, `.env`'i açmaz: çalışıp çalışmadığını dener.

**Önceki düzeltmeler.** Kullanıcının daha önce istediği düzeltmeler (`dersler.md`, darboğaz defteri, genel talimatındaki notlar) teslimde değil, yapım başlamadan okunur ve geliştirici prompt'una kabul koşulu olarak girer. Ekran, video ya da metin ona gösterilmeden önce koşullar tek tek işaretlenir. Aynı düzeltmeyi ikinci kez istetmek bir kusurdur ve deftere yazılır.

## 1. Kurulum kiti (devirle birlikte)

`kurulum.md`: `iş | kim yapar | durum | nasıl denendi`. Satırlar ürüne göre seçilir:

- Makine denetimi (yol ve kullanıcı adı karakterleri, sürümler), depo, barındırma, alan adı, `.env.example` (yalnız adlar ve nereden alınacağı).
- Dış servisler: ücretsiz sınırı, sınır dolunca ne olacağı ve yedeği. Tek RPC'ye ya da tek ücretsiz servise bağlı canlı demo bırakma.
- Yeni alan adında cüzdanların göstereceği uyarı ve başvurusu: bekleme süresi olduğu için ilk gün.
- Gerçek cüzdan (imza ya da ödeme varsa): ilk gün kullanıcı beş dakika ayırır; kendi cüzdanıyla test ağında bağlanır, en küçük işlemi onaylar, birini iptal eder. Dönen imzalı test ağı işlemi test verisi olur, işlem biçimi değişince deneme tekrarlanır. Ana ağ imzası saklanmaz, depoya girmez. Ajanın test cüzdanı bunun yerine geçmez: gerçek cüzdan işlemi değiştirebilir.
- Organizatör kendi ürünü hakkında geri bildirim istiyorsa not dosyası ilk gün açılır: `nerede | ne bekledik | ne oldu | öneri`.
- Hesap ve izin gerektiren her şeyin listesi (test ağı denemesi ve bakiyesi dahil) tek seferde, ilk gün çıkar; kullanıcı parça parça çağrılmaz.

Her satır denenmiş sayılmak için çalıştırılır: canlı adres açılır, uç nokta cevap verir, doğru sürüm görünür.

## 2. Canlı deneme kiti (kullanıcıya "dene" demeden önce)

1. Ajan önce kendisi koşar: ürünü ilk kez gelen biri gibi baştan sona bir kez kullanır (oyunsa `oyun.md`), sonra ilk adımın başarısız olduğu, iptal edilen, boş dönen, yenilenen, ikinci kez gelen, telefondan açılan ve yanlış sürüm senaryoları (`urun-denetimi.md` bölüm 2). İmza isteyen adıma kadar gelir, o adımı "kullanıcı deneyecek" diye ayırır.
2. Kullanıcıya hazır malzeme verir: açılacak adres ve sürüm, kullanılacak hesap ya da token ve neden o, en çok yedi numaralı adım, her adımda görmesi gereken şey, toplam imza sayısı ve beklenen süre.
3. Sonuç gelince hangi adımda kaldığı kayda geçer; düzeltmeden sonra kullanıcıya bütün listeyi değil, yalnız değişen adımı yeniden denettir.
4. Geri alınamaz adımdan (ana ağa yükleme, yayın) önce bütün mekanizma yerindedir, akış test ağında baştan sona çalışmıştır ve kullanıcı ürünü kendi eliyle denemiştir. Açık kalan bulguların hepsi, orta ve düşükler dahil, tek listede ona gösterilir: hangisi bu adımdan önce düzelsin? Kabul kararını ajan tek başına vermez.

## 3. Teslim kiti (tek seferde)

Teslim tarihinden önce, ürün donunca hepsi birlikte hazırlanır ve tek mesajda gelir:

- README ve anlatım, fikir kadar önemlidir. Kullanıcıya soru listesi gönderilmez: Mergen, araştırmadan ve onun önceki düzeltmelerinden yola çıkıp README'nin ilk ekranını iki ayrı açıyla (aynı gerçekler, farklı giriş cümlesi) hazır yazar. Kullanıcı birini seçer, karıştırır ya da neyin olmadığını söyler. Kalan bölümler, sayılar ve kurulum adımları Mergen'indir. Yalnız düzen istendiyse yazı değişmez; iki dosya satır satır karşılaştırılır.
- README (ilk ekranı `vitrin` ölçüleriyle; bağlantı satırı ilk ekranda görünür, büyük görsel onu aşağı itmez), form alanları (karakter sınırı sayılmış), kapak görseli, video başlığı ve açıklaması, altyazı (`.srt` ve görüntüye gömülü), duyuru gönderileri (karakteri sayılmış, görseli kesilmeden görünen), bağlantıların hepsi açılmış.
- Videoda anlatımı kullanıcı seslendiriyorsa metin, süreleriyle ve sahnesiyle gelir; cümle–kod tablosu (`vitrin` 3.1) bitmeden kayda verilmez. Davranış sonradan değişirse README, video metni ve form aynı sözcükle taranır. Seslendirme, son ton ve pazarlama çerçevesi kullanıcıdadır; ona iki temiz seçenek getir.
- Organizatör ürünü hakkında geri bildirim istiyorsa ayrı bir rapor olur, formdaki iki cümle değil: ilk günden tutulan notlardan (bölüm 1), her satırı yeniden denenmiş. İstemiyorsa yazılmaz.
- Elçi denetler (`vitrin`). Gönderme kullanıcınındır.
