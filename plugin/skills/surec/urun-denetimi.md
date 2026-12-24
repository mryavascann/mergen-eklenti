# Ürün denetimi

Seçilen fikir ürüne dönüşürken kullanıcının sonradan isteyeceği düzeltmeleri önceden bulmak için. `devir`, `arayuz`, `vitrin` ve `sonuc` bu dosyaya başvurur. Kayıtlar etkinlik klasöründe durur: `mergen/<kisa-ad>/kanit.md`, `denetim.md`, `dersler.md`. Bunlara kişisel not, ham sohbet, anahtar ya da hesap bilgisi yazılmaz; ürünün reposuna ve teslim paketine girmez.

## 1. Özellik satırı (`kanit.md`)

Her özellik için satır, iş yapılırken açılır, sonra değil. Dosya Mergen'in etkinlik klasöründe durur, ürün deposuna girmez. Geliştirici ajan satırları raporunda verir (aynı makinedeyse Mergen'in verdiği mutlak yoldaki dosyaya yazabilir); Mergen satırları `kanit.md`'ye taşır ve her kanıtı kendisi açar:

`| özellik | kullanıcıya iddia | kabul testi | sürüm | demo anı | kanıt |`

- **Kullanıcıya iddia:** kullanıcının ekranda göreceği davranış; README'ye girecek cümle.
- **Kabul testi:** girdi ve beklenen sonuç. Mümkünse önce yazılır ve kırmızı görülür.
- **Sürüm:** commit ya da derleme kimliği ve ortam (yerel, test ağı, canlı).
- **Demo anı:** videoda ya da canlı sunumda göründüğü an; yoksa `demoda yok`.
- **Kanıt:** test çıktısı, ekran görüntüsü, işlem kimliği; yoksa `açık`.

Dosyanın başında `Güncel sürüm: <kimlik>` satırı durur. Kod değişince etkilenen satırlar yeni sürümde yeniden denenir; eski sürüme ait kanıt sayılmaz. Yerel, simülasyon ve test ağı kanıtı ortamıyla yazılır, canlı kanıt yerine geçmez.

Yeniden kullanılan bir üründe `Başlangıç sürümü: <kimlik>` da yazılır. Bu dönemin katkısı başlangıç sürümüyle farktır; README ve sunum "bu yarışmada yapıldı" diye yalnız bu farkı anlatır.

## 2. Kullanıcının bir sonraki itirazı

Bütün liste her işte sorulmaz; dokunulan akışa uyan sorular sorulur. Her soru sağlıklı davranışı sorar: cevap "hayır" ya da "bilmiyorum" ise kabul testi ve özellik satırı olur. Kişisel tercih herkes için kusur sayılmaz; tasarım ve kapsam kararı kullanıcınındır. Ürün oyunsa ya da kullanıcı süre içinde seçim yapıyorsa `oyun.md` de okunur.

**Onay ve işlem**
- Tek kullanıcı kararı tek onayla mı bitiyor? Farklı yetki ya da para hareketi aynı onaya sıkıştırılmadı mı? Cüzdanda gerçekte kaç imza çıkıyor?
- Bekleyen kişi hangi aşamada olduğunu, ne kadar süreceğini ve bu arada ne yapabileceğini görüyor mu?
- İlk işlem başarısız olursa, iptal edilirse ya da boş sonuç dönerse çıkış yolu var mı?
- Hazırlıkta iptal edilen işlem gerçekten duruyor mu? Çift tıklama ve yenilemede iş bir kez mi başlıyor?
- Kullanıcının temizlediği alan boş mu kalıyor (varsayılan değer sessizce geri dolmuyor)?
- Gösterilen işlem maliyeti bakiyedeki öteki hareketlerden ayrı mı görünüyor?
- Bağlantı ya da ağ hatası ekranda görünüyor mu?
- Otomatik bir adımı kullanıcı elle düzeltebiliyor mu?

**Kullanıcı ve oturum**
- İlk kez gelen, geri dönen ve deneyimli kullanıcı kendine uygun ekranı mı görüyor? Öğretici deneyimli kullanıcıya gizleniyor mu?
- Yenileyince ya da geri dönünce bağlantı ve seçim korunuyor mu? Açıkça çıkan kişi kendiliğinden yeniden bağlanmıyor mu?
- Misafir ya da cüzdansız biri ürünü deneyebiliyor mu? Az kullanıcıyla (tek oyuncu, boş eşleşme) başlangıç çalışıyor mu?
- Veri değişince hesap ve gösterge güncelleniyor mu? Okunamayan veri açık bir hata olarak mı görünüyor (yanlış bir moda düşmeden)?

**Ekran**
- Gösterilmeden önce masaüstünde (1366×650, 1440, 1920, 2560) ve telefonda (390) ekran görüntüsüne bakıldı mı: ilk ekranda ana eylem, taşma, çakışma, ortalama, kesik görsel? Çekip ölçen betik: `node "${CLAUDE_PLUGIN_ROOT}/skills/arayuz/ekran.mjs" <adres> <klasör> [1440x900 …]`.
- İlk ekranda kaç sözcük var? Hızlı kaydırınca da her sahne okunuyor mu, atlanan var mı?
- Bağlamı bilmeyen biri yalnız ilk ekrana bakıp ürünün kime ne yaptığını ve onu kullanmak için elinde önceden ne olması gerektiğini söyleyebiliyor mu? Yalnız denemek için konan bir adım (örneğin "telefonu uçak moduna al") ürünün şartı sanılıyor mu? Demo bitince asıl uygulamanın başladığı anlaşılıyor, demoyu atlama yolu görünüyor mu?
- Her basıştan sonra sonuç görünen alanda mı kalıyor (özellikle telefon boyunda; satırdaki bir düğme sonucu ekranın dışında göstermemeli)? Her ekranın görüntüsüne iki boyda (dizüstü 1536×730 ve telefon) tek tek gözle bakıldı mı: taşma, üst üste binme, kenara yapışma, vurgunun yan kelimeye değmesi? Otomatik taşma ölçümü ve "düğme çalışıyor mu" denemesi tek başına yetmez.
- Durmadan kaydıran, hiç tıklamayan ve demoyu atlamak isteyen kişi sona varabiliyor mu? Hızlı kaydırmayı tek adım saymak için konan süzgeç aralıksız kaydıranı durdurmuyor mu (deneme yalnız aralıklı kaydırmayla yapılmadı mı)?
- Sayfayı hiç elle kaydırmadan yalnız parlak düğmelere ve imlece uyarak baştan sona gezince görülmesi istenen her bölüm karşına çıkıyor mu? Rehberli demonun son düğmesi ve atlama yolu, girişlerin hepsini gösteren ekrana mı iniyor (doğrudan uygulamaya değil), düğme yazısı gittiği yeri söylüyor mu, aynı ekranda iki yarışan ana düğme yok mu, seçeneklerin hepsi telefonda da ilk bakışta görünüyor mu? Görünmeyen bölüm hatadır; mümkünse tarayıcı testine bağla.
- Kullanıcının bir yerde gösterdiği kusur bütün yüzeylerde arandı mı (ekranlar, video, kapak, README, paylaşım görseli)?
- Zevk isteyen yerde kullanıcıya tek sonuç değil, ikisi de temiz iki seçenek mi geliyor?
- Uzun ad ya da metinde ana eylem görünür ve taşmasız kalıyor mu?
- Yan yana seçenekler (örneğin iki cüzdan) bakınca ayırt ediliyor mu?
- Ses ve animasyon yalnız istenince mi başlıyor; göstergeler dolu mu?
- Çizim, karakter ve efekt görsel araçla üretildi ya da hazır kaynaktan alındı mı (oyunda can çubuğu, levha ve vuruş yazısı da)? Kod yalnız yerleştirir ve zamanlar.

**Teslim**
- Teslim adresi beklenen uygulamayı ve sürümü açıyor mu?
- Asıl kullanıcı siteye girince ilk işini kaç saniyede ve kaç basışta yapıyor? İlk ekranda tek belirgin yol ("Open the app" gibi) ve basılacak yeri gösteren işaret var mı; tanıtım sitesi kullanılan ürünün yerine geçmez.
- Denge ya da ayar kararı yeterli ve çeşitli örnekle mi verildi (uç değer, dağılım; uygunsa on varlık)? Birkaç benzer denemeyle karar verilmez.
- README'deki iddia, hata ekranındaki açıklama ve gerçek ücret aynı şeyi mi söylüyor?
- Seçilen teknolojinin kullanıcıya faydası üründe hangi anda görülüyor? O teknoloji olmasa ne bozulurdu?
- Demo videosunun ilk ve son sahnesi, sesi ve görüntüsü gerçek mi; jüri cüzdansız tekrar oynatabiliyor mu?
- Bugün uygulanabilen her özellik yapıldı mı? Ertelenmez. Bütçe ya da dış bağımlılık yüzünden yapılamayan, koşuluyla yol haritasına yazılır ve bitmiş gibi anlatılmaz.

## 3. Bağımsız denetim (`denetim.md`)

Yapan kendi işini onaylayamaz. Denetçi işi yazmamış, taze bağlamlı ayrı bir oturumdur: aynı ajan başka adla denetçi olmaz, aynı model ayrı oturumda olabilir. Gereken bakışlar:

| bakış | ne zaman | denetçi ne yapar |
|---|---|---|
| ekran | arayüz değişince | ürünü açar; dar ve geniş ekran, uzun metin, çakışma, ana eylem |
| ilk kullanıcı | kullanım akışı değişince | yalnız hedef ve başlangıç ekranıyla ilk işi yapmaya çalışır |
| geri dönen | akış ya da oturum değişince | seçimi değiştirir, yeniler, kapatıp döner |
| işlem | para, imza, zincir işlemi | aşamaları ölçer; hata, iptal, gecikme, tekrar |
| güvenlik | gerçek para, anahtar ya da başkasının verisi taşıyan sürüm yayımlanmadan önce | `guvenlik` (Turgut, `urun` kipi): kuralları yerelde bozmayı dener, düzeltileni ikinci oturum yeniden dener |
| jüri | teslimde | `vitrin` (Yabancı ve Elçi) ve teknoloji faydası sorusu |

Yalnız hizalama işi yalnız ekran bakışı ister. Kapsam sonradan daraltılarak açık iş gizlenmez.

- Denetçi ürünü gerçekten açar ve kendi senaryosunu çalıştırır; dosya okumak ya da derlemenin geçmesi bunun yerine geçmez. Açılamayan, denenemeyen ya da denetçinin yapmayı reddettiği bakış `denenmedi` olur, geçti sayılmaz; rapor neyin denendiğini ve neyin denenmediğini yazarak başlar.
- Gizli tasarım kuralları denetçiye verilmez.
- Ekran bakışını, ekran görüntülerini kendisi açıp bakan ve işi yazmamış bir alt ajan yapar; öbür model şart değildir.
- Ekran bakışında Gemini hazırsa ekran görüntülerine o bakar (`${CLAUDE_PLUGIN_ROOT}/skills/surec/ikinci-model.md` bölüm 4); bulduğunu Nakkaş düzeltir, kullanıcı ancak düzeltilmiş ekranı görür.
- Her denetim bir satırdır: `| tarih | bakış | sürüm | yapan | denetleyen | sonuç | kanıt |`. `sonuç`: `geçti`, `kusur` ya da `denenmedi`. Yapan ve denetleyen kısa takma adla yazılır (`nakkas-1`, `ekran-2`).
- Kusur ayrı tabloda izlenir: `| kusur | bakış | bulunan sürüm | kabul testi | düzelten | tekrar eden | tekrar sürümü | durum |`. `durum`: `açık` ya da `kapandı`. Kusur ancak düzeltme ve başka bir oturumun yeni sürümde yaptığı tekrar testiyle kapanır.
- Seçilen fikrin jüri denemesinde söylenen açık da izlenir (Kurultay'ın "yükseltecek tek değişiklik"i ve ortak itirazı, Yabancı'nın anlamadığı yer): `| jüri açığı | kim söyledi | durum | kanıt |`. `durum`: `açık`, `yapıldı` (kanıtıyla) ya da `yapılamadı` (nedeni `kanıt` sütununa; teslimden önce kullanıcıya söylenir). Plan yazmak kapatmaz: Long Tail'de "takım dışından kullanan yok" açığı plan yazılınca kapandı sayıldı ve ürün o açıkla teslim edildi; aynı eksik Dev3pack'te de vardı.
- **Aynı aileden ikinci kusur gelirse örnek düzeltme durur.** Kusur raporda yazan örnekle kapatılmaz: kuralın yapısı değişir; düzelten taraf ailenin tamamını (cümle kalıbı × bütün değerler) kendisi tarar ve eski sürümle yan yana koşar, sonra denetçiye gönderir. Tekrar denetçisi eski örnekleri değil, kodu okumadan önce yazdığı yeni örnek listesini koşar. Bir ürünün metin kuralında aynı aile dört turda dört kez geri geldi; yapı değişince (iki karşıt işaret ayrı arandı, çelişince ya da ikisi de yokken hüküm verilmedi) bitti. Ekranı etkilemeyen kural düzeltmesi, ekrana bağlı dış işi (onay yazısı, görüntü) bekletmez.
- Ödeme, gönderim, yayın ve teslim her zaman kullanıcının kararıdır. Denetim ücretli ya da sürekli çalışan iş başlatmaz.
- Açık denetim varken iş "hazır" ilan edilmez.

Açık kalanları görmek için `node "${CLAUDE_PLUGIN_ROOT}/skills/surec/denetim.mjs" mergen/<kisa-ad>` (çıkış 0 değilse, okunamayan satır dahil, iş hazır değildir; gereken her bakış güncel sürümde kanıtlı `geçti` ister, `kusur` sonucu kusur tablosunda satır ister; `Sayılmadı` satırı çıkışı değiştirmez, o tabloyu ya da maddeyi açıp oku); önceki etkinliklerin derslerini görmek için sonuna `--plan` (`tasinan-dersler.md`). Betik yalnız okur, kanıtın gerçek olup olmadığını bilemez; "açık yok" bir onay değildir. Node yoksa aynı denetimi elle yap.

## 4. Ders izi (`dersler.md`)

Çıkan her kusur ve kullanıcının istediği her düzeltme bir ders satırı olur:

`| ders | nereden | tekrar testi | durum | bulan |`

- `durum`: `öğrenildi` (gözlem ve kaynağı), `uygulandı` (değişiklik ve sürüm), `doğrulandı` (bağımsız tekrar testi geçti). Bir işaret ötekinin kanıtı değildir.
- `bulan`: `kullanıcı` (kullanıcı söyledi) ya da `mergen` (kullanıcı söylemeden denetimde bulundu). Hazırlık sonunda `sonuc` ikisini ayrı sayar. Tahmin edilen itiraz önlenmiş sayılmaz; önlendi demek için düzeltme ve bağımsız tekrar gerekir.
- Kişisel tercih ders değildir; `durum.md`'nin `Tercihler` bölümüne yazılır.
- Yeni projede denetim planı `--plan` çıktısından başlar; uyan derslerin tekrar testi yeni üründe de çalıştırılır. Tabloyla yazılmayan ders o listede yalnız dosya adıyla görünür.
- Aynı ders ikinci bir projede yine çıkarsa taşınan dersler defterine girer (`tasinan-dersler.md`) ve `tecrube-karti` biçiminde kart önerilir; kart onaylı akışla gider.

## 5. Kör sınama (isteğe bağlı)

Yöntemin işe yarayıp yaramadığını ölçmek için. Eski bir ürünün, sonradan istenen düzeltmelerden önceki sürümü Git bağlantısı olmayan ayrı bir kopyada açılır. Denetçi sonraki geri bildirimi, çözümleri ve onları içeren notları görmeden kusur arar.

- Cevap anahtarı (sonradan istenen düzeltmeler) denetimden önce, denetçinin tahminleri karşılaştırmadan önce tarihli dosyaya kilitlenir; sonradan değiştirilmez.
- Kusursuz olduğu bilinen temiz örnek de verilir; yanlış alarm sayılır.
- Tam, kısmi ve kaçan bulgu ayrı sayılır. Aynı örneğin ikinci turu öğrenmedir, başarı sayılmaz; doğrulama başka bir üründe yapılır.
- Teslim edilmiş ürüne, asıl repoya ve GitHub'a dokunulmaz. Ücret gerektiren deney kullanıcı onayı olmadan başlamaz.

## 6. İki ayrı onay

Fikir seçimi onayı, ürünü teslim etme onayı değildir. Seçim `durum.md`'nin `Final fikir` bölümüne, teslim onayı `Onaylar` bölümüne ayrı ve tarihli satırla yazılır. Teslim onayı olmadan gönderim, yayın ve başvuru yapılmaz.
