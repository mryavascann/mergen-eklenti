# Üç kit: kurulum, canlı deneme, teslim

Bir üyenin beş hackathonluk ölçümünde en çok vakit fikirde değil burada gitti: kurulum ve hesap işleri, canlı deneme, teslim malzemesi. Hepsi önceden bilinen işlerdir. Mergen bunları kit hâlinde kendisi hazırlar; kullanıcıya yalnız onun yapabileceği adım kalır.

**Bölüşüm.** Mergen ya da geliştirici ajan: sayfayı açmak, ayarı bulmak, komutu çalıştırmak, dosyayı hazırlamak, sonucu denemek. Kullanıcı: hesap açma, şifre, doğrulama kodu, gizli anahtarı yerine yapıştırma, cüzdan imzası, ödeme, gönder ve yayınla düğmesi. Ajan bunları kullanıcı yerine yapmaz ve anahtarı sohbete istemez. Kullanıcıya bir iş kaldıysa tek mesajda gelir: sayfa açık, neye basacağı ve basınca ne göreceği yazılı. "Şu siteye girip ayarlardan bul" denmez.

## 1. Kurulum kiti (devirle birlikte)

`kurulum.md`: `iş | kim yapar | durum | nasıl denendi`. Satırlar ürüne göre seçilir:

- Makine denetimi (yol ve kullanıcı adı karakterleri, sürümler), depo, barındırma, alan adı, `.env.example` (yalnız adlar ve nereden alınacağı).
- Dış servisler: ücretsiz sınırı, sınır dolunca ne olacağı ve yedeği. Tek RPC'ye ya da tek ücretsiz servise bağlı canlı demo bırakma.
- Yeni alan adında cüzdanların göstereceği uyarı ve başvurusu: bekleme süresi olduğu için ilk gün.
- Hesap gerektiren her şeyin listesi tek seferde, ilk gün çıkar; kullanıcı parça parça çağrılmaz.

Her satır denenmiş sayılmak için çalıştırılır: canlı adres açılır, uç nokta cevap verir, doğru sürüm görünür.

## 2. Canlı deneme kiti (kullanıcıya "dene" demeden önce)

1. Ajan önce kendisi koşar: ilk adımın başarısız olduğu, iptal edilen, boş dönen, yenilenen, ikinci kez gelen, telefondan açılan ve yanlış sürüm senaryoları (`urun-denetimi.md` bölüm 2). İmza isteyen adıma kadar gelir, o adımı "kullanıcı deneyecek" diye ayırır.
2. Kullanıcıya hazır malzeme verir: açılacak adres ve sürüm, kullanılacak hesap ya da token ve neden o, en çok yedi numaralı adım, her adımda görmesi gereken şey, toplam imza sayısı ve beklenen süre.
3. Sonuç gelince hangi adımda kaldığı kayda geçer; düzeltmeden sonra kullanıcıya bütün listeyi değil, yalnız değişen adımı yeniden denettir.

## 3. Teslim kiti (tek seferde)

Teslim tarihinden önce, ürün donunca hepsi birlikte hazırlanır ve tek mesajda gelir:

- README ve anlatım, fikir kadar önemlidir. Kullanıcıya soru listesi gönderilmez: Mergen, araştırmadan ve onun önceki düzeltmelerinden yola çıkıp README'nin ilk ekranını iki ayrı açıyla (aynı gerçekler, farklı giriş cümlesi) hazır yazar. Kullanıcı birini seçer, karıştırır ya da neyin olmadığını söyler. Kalan bölümler, sayılar ve kurulum adımları Mergen'indir.
- README (ilk ekranı `vitrin` ölçüleriyle), form alanları (karakter sınırı sayılmış), kapak görseli, video başlığı ve açıklaması, altyazı (`.srt` ve görüntüye gömülü), duyuru gönderileri (karakteri sayılmış, görseli kesilmeden görünen), bağlantıların hepsi açılmış.
- Videoda anlatımı kullanıcı seslendiriyorsa metin, süreleriyle ve sahnesiyle gelir. Seslendirme, son ton ve pazarlama çerçevesi kullanıcıdadır; ona iki temiz seçenek getir.
- Kullanıcının önceki teslimlerde istediği düzeltmeler (`dersler.md`, darboğaz defteri, genel talimatındaki notlar) ilk taslakta uygulanmış olur. Aynı düzeltmeyi ikinci kez istetmek bir kusurdur ve deftere yazılır.
- Elçi denetler (`vitrin`). Gönderme kullanıcınındır.
