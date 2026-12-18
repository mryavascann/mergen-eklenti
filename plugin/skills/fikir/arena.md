# Gerçek hackathonda fikir arama

Bu dosya Adım 4'ün gerçek etkinlikteki yürütmesidir. Simülasyon bu dosyayı kullanmaz; kendi tur, durma ve seçim kuralları `simulasyon` skill'indedir.

Sıra: değerlendirme biçimi; (platform etkinliğinde) kaldıraç haritası; emsal profili ve güncel etkinlik taraması; takımın ölçüsü; üretim; etiketler ve kapılar; denetimler, işaretleme ve yan yana okuma; kapı denetimi; sunum. Bir üst basamak eksikken alttakine geçilmez.

## 1. İlkeler

- **Fikir haritadan doğar.** Platform etkinliğinde fikir, genel bir kullanıcı derdinden başlayıp platformu sonradan gerekçelendirerek yazılmaz. Platformun ölçülmüş bir yeteneği ile o platformun bugünkü kullanıcısının bir işi kesiştirilir. Kulübün Monad birinciliği böyle bulundu (örnektir, kalıp değil).
- **Takımın ölçüsü ile kazananın profili ayrı şeylerdir.** Ölçü takımın neyi yapmak istediğini söyler, neyin kazandığını değil: kurucu takımın ölçüsünü beş zincir etkinliğinde ödül alan 22 projenin yalnız 5'i taşıyordu (`docs/mimari.md` §39). Mergen "kazanır" ya da "kazanmaz" demez; emsalin sayılarını gösterir.
- **Etiket tarif eder, kapı eler.** Her fikir dört etiketle tarif edilir; `dağınık` dışında (kapı 1) etiket tek başına elemez. Eleyenler: etkinliğin kuralları, takımın ölçüsü, gösterim, olgular (bölüm 5), bölüm 6'daki kulüp denetimleri. Beğeni okuması ne eler ne ayırır: tahmini kartın yanına not olarak düşer (bölüm 6).
- **Mergen fikirleri puanla dizmez.** Puan, dört soru ve bağlamsız okur kazananı güvenilir biçimde ayırmadı (`docs/mimari.md` §36, §39); puan teşhistir. Mergen'in final sırası gerekçeli bir yargıdır (bölüm 7). Puan eşiği durma koşulu ya da seçim ölçütü olamaz: kullanıcı "3,75 üstü" isterse bunu "kapıları geçen" diye çevir ve çevirdiğini söyle. Seçimi takım yapar.
- **Fikir aşamasında kod yazılmaz.** Prototip, yerel çatal, emülatör, sözleşme derleme ve arayüz bu aşamada yoktur. Doğrulama salt okunur yapılır: resmî belge, kaynak kod, blok gezgini, herkese açık RPC ve API okuması. Prototip, takım bir fikri seçtikten sonra derin analizin işidir.
- **Yön ölür, yalnız sürüm değil.** Elenen fikrin ailesi ve neden o yönün yanlış olduğu yazılır; Kayra sonraki turda bu listeyi okur.
- **Kalite tokenden önce gelir.** Gerçek oturumda tur sınırı yoktur ve simülasyonun kısaltmaları uygulanmaz. Kullanıcı süre ya da tur bütçesi verdiyse o geçerlidir.
- **Mergen kendi seçeceğini açıkça söyler.** Kapıları geçen fikirler kısa kart olarak görünür; Mergen kendi seçeceklerini işaretler ve sıralar; işaretlemediği fikri öneri, finalist ya da "araştırma adayı" diye sunmaz; kapıdan geçmeyeni öneri diye sunmaz, yalnız "ayrılanlardan en çarpıcılar" listesinde gösterir (bölüm 7).

## 2. Değerlendirme biçimi

Fikir üretmeden önce etkinliğin her aşaması için (ön eleme, yerel gösterim, final, çevrimiçi teslim) şunları kaynağıyla `durum.md`'ye yaz: kararı kim veriyor (jüri, katılımcıların oyu, karma; payları), hangi ölçütle, neyi okuyarak, izleyerek ya da bizzat deneyerek, ne kadar sürede. Güncel organizatör kuralı esastır; önceki baskılar tarihli ipucudur. Biçim bilinmiyorsa açık bırak ve ürünün değerini izleyenden hiçbir eylem beklemeden anlatan teslimi varsay.

İki satır her aşama kaydında fikir üretiminden önce dolu ya da sorunun durumuyla işaretli olur (Bilge'ye Adım 1'de aratılır; bulunamazsa organizatöre soru taslağı yazılır). Durum üçtür: `sorulacak` (taslak hazır), `gönderildi` (kullanıcı gönderdiğini söyledi), `yanıtlandı` (cevap ve tarihi). Soruyu kullanıcı gönderir; taslak "soruldu" sayılmaz:

- **Yapay zekâ rolü:** ön elemeyi ya da puanı yapay zekâ veriyor mu, hangi girdileri okuyor (repo, açıklama, video dökümü)? Okuyorsa README, açıklama ve video metni ona da yazılır.
- **Teslim formu:** alanlar ve sınırları (tek cümle karakter sınırı, açıklama kelime sınırı, görsel saklanıyor mu, takım türü).

- **README ya da başvuru incelemesi:** ilk paragraf sorunu ve sonucu söyler; ardından gerçek bir örneğin öncesi ve sonrası gelir. Okurun bir şey kurması ya da cüzdan bağlaması gerekmez.
- **Kayıtlı video ya da ekip sunumu:** ürünü ekip kullanır. İzleyen girdiyi, mekanizmayı, çıktıyı ve neden önemli olduğunu sürenin içinde anlar.
- **Katılımcı oyu:** oy veren, kendi projesini bitirmeye çalışan başka bir ekiptir; yayımlanmış oy ölçütü jüri rubriği gibi okunur ve brifinglere aynen taşınır.
- **Uygulamalı değerlendirme:** jürinin ya da ziyaretçinin ürünü bizzat kullanacağı organizatörce doğrulandıysa o aşamaya bir deneme eklenir. Seyirci oyu, yüz yüze salon ya da "çalışan ürün" şartı tek başına bunun kanıtı değildir.

Jüriye ya da seyirciye iş yaptıran sahne (girdi seçtirmek, QR okutmak, oynatmak) yalnız doğrulanmış uygulamalı aşama için yazılır. `fikir` bölüm 2'deki salon girdisi, salondaki kullanıcı ve güncel araç sayımları ile Kayra'nın "jüri ilk 30 saniyede kendi girdisiyle" ölçüsü gerçek etkinlikte yalnız böyle bir aşama varsa uygulanır. Bu biçimi Kayra, Töre, Kurultay ve Atabey brifinglerine sen taşırsın; onların dosyaları biçimi bilmez.

## 3. Harita ve emsal

### Kaldıraç haritası (platform etkinliği)

Bir platform, zincir ya da teknoloji zorunluysa ya da etkinliğin ana hedefiyse uygulanır. Harita `pano/kaldirac.md`'dedir ve Adım 1–3'te kurulur (`hackathon` bölüm 2.1):

1. **Yetenekler (Bilge):** `yetenek | ölçüsü (sayı, sürüm, kaynak) | en güçlü iki rakipte durumu (sayıyla) | bu farkın mümkün kıldığı iş (rakipte sığmaz / kat kat pahalı / üçüncü tarafa güven ister) | kanıt`.
2. **Bugünkü kullanıcılar ve işleri (Börü):** `kesim | bugün platformda yaptığı iş (protokol, hacim ya da sayı) | takıldığı yer (kaynak) | bugünkü geçici çözümü | sinyal gücü`. Tablo önce ağın bugün en çok ne için kullanıldığını hacim sırasıyla gösterir ve o işlerde neyin eksik olduğunu sayıyla yazar; fikirlerin çoğu bu eksiklerden doğar, ağa yeni bir iş türü getiren fikir azınlıkta kalır.
3. **Organizatörün ölçüsü (Kam):** organizatörün ve ekosistemin açıkça istediği yönler, kaynağı ve tarihiyle.
4. **Yalnız burada birlikte:** platformda aynı anda olan, en iyi rakiplerin hiçbirinde aynı anda olmayan yetenek bileşimleri (örnek: hem gizli hem saniyede 20 kez değişen durum; hızlı zincirde gizlilik, gizlilik zincirinde hız yok). Her yetenek kendi en iyi rakibiyle kıyaslanır: hız hızlı zincirlerle, gizlilik gizlilik zincirleriyle. Bu satırlar üretim başlamadan yazılır, brifingin başında durur ve ilk turun fikirlerinin en az yarısı buradan doğar.

"Hızlı" ve "ucuz" tek başına yetenek değildir. Ölçülmüş bir eşik etkisi ise yetenektir: adı konmuş bir hesap ya da etkileşim rakipte bir bloğa, bir işleme ya da makul bir ücrete sığmıyor ve burada sığıyorsa, sayılarıyla yazılır.

Yetenek tablosunda rakiple sayıyla (sayı bulunamayan satırda iki rakibin kaynaklı mimari kıyasıyla) kıyaslanmış en az beş satır ve kullanıcı tablosunda kaynaklı en az beş kesim yoksa eksik tabloyu ilgili ajana geri gönder. Eksik haritayla fikir yazdırma.

### Emsal profili (her gerçek etkinlik)

Bitigçi aynı organizatörün geçmiş teslimlerini iki dosyaya yazar: `pano/emsal-liste.md` (`no | proje | teslim metni`; sonuç ve bağlantı yok) ve `pano/emsal-sonuc.md` (`no | derece ya da ödül | bağlantı | kaynak`). Teslim metni iki cümleden kısaysa açık deponun README girişindeki ilk açıklama paragrafı (sonuç ve bağlantılar çıkarılmış) eklenir. Sonra:

1. Kurultay'ı kör okur modunda çağır: yalnız `pano/emsal-liste.md`'yi ve aşağıdaki emsal tanımlarını ver, başka hiçbir şey verme. Sonucu bilen etiketlemez: sen ve Bitigçi etiketlemezsiniz.
2. Etiketleri sonuçlarla birleştir ve `pano/kaldirac.md`'ye (açık konulu etkinlikte `pano/emsal-profil.md`'ye) say olarak yaz: `etiket değeri | ödüllülerde kaç / kaç | ödülsüzlerde kaç / kaç`. Başına şunları yaz: emsalde kararı kim verdi ve bu etkinliktekiyle aynı mı; kaç ödüllü var; emsal başka organizatörden mi.
3. Sayıları yorumlama: "öne çıkan", "geride kalan" gibi işaret koyma. Ödüllü proje sayısı yirmiden azsa bir iki projelik fark gürültüdür. Profilin iki işi vardır: takıma ölçüsünün bedelini göstermek (bölüm 5) ve sunumda fikrin yanına konmak (bölüm 7).

Emsal tanımları (yalnız teslim metninden okunur; açık konulu etkinlikte ilk ikisi atlanır):

- **Kullanıcı:** `platformda` (platformu bugün kullanan bir kesim: alım satım yapan, likidite sağlayan, borç veren ya da alan, stake eden, doğrulayıcı işleten, geliştirici, zincir üstü oyun ve koleksiyon kullanıcısı) ya da `dışarıdan` (öğrenci, esnaf, kurum, genel tüketici).
- **Fark:** `A` (iş başka zincirde ya da zincirsiz yapılamıyor ya da anlamlı biçimde kötüleşiyor ve proje bunu platformun belirli bir yeteneğine bağlıyor), `B` (iş başka zincirde o zincirin kullanıcısı için de kurulabilir; burada olmasının nedeni kullanıcının ve varlığın burada olması), `yok` (zincirsiz de aynı çalışır; platform yalnız kayıt, makbuz ya da ödeme rayıdır; ya da gerekçe her zincir için söylenebilir). "Hızlı" ve "ucuz" tek başına yetenek sayılmaz. Kendi fikrimizde en iyi rakibin durumu "doğrulanmadı" ise etiket `A` olamaz: ya kaynağından bakılır ya `B` yazılır.
- **Bağımlılık:** `kendi başına` (herkese açık durum ve arayüzlerle ve kullanıcının kendi hesabıyla çalışır; açık bir API ya da hazır protokol kullanmak bunu bozmaz) ya da `dış taraf gerekir` (bir kurumun, ortağın, özel iznin, kapalı verinin ya da fiziksel bir ağın gelmesini bekler).
- **Odak:** "⟨kullanıcı⟩ artık ⟨iş⟩ yapabiliyor; bugüne kadar yapamıyordu çünkü ⟨neden⟩." Üç boşluk doluyorsa `yeni iş`; neden doldurulamıyorsa `iyileştirme`; tek bir kullanıcı ve iş söylenemiyorsa `dağınık`.

Emsal bulunamıyorsa "profil yok" yaz ve neyin ödüllendirildiğine dair cümle kurma.

### Güncel etkinlik taraması (her gerçek etkinlik)

Üretimden önce Bitigçi tarar (`pano/rakipler-guncel.md`), seçim sorusundan önce Yankı tazeler (bölüm 6, adım 7; `pano/rakipler-tazeleme.md`). İlk taramayla seçim yapılmaz. Üç kayıt birbirine karışmaz: önceki kazananlar (emsal dosyaları), güncel rakipler (bu dosya), genel ürün benzerleri (Yankı'nın benzer dosyaları).

- **Nerede:** etkinliğin kendi adı ve baskısıyla resmî galeri, açık depolar (GitHub'da depo adı ve README içi) ve demo duyuruları (X, araştırma ajanıyla, Chrome'la; `surec` bölüm 5). Yalnız platform adıyla aramak yetmez; takvimden önce açılmış ya da başka yarışmadan taşınmış projeler de girer. Düzenleyicinin etkinlik ve açılış yayını gönderilerinin yanıt dizileri tek tek açılır: katılımcılar projelerini çoğunlukla orada gösterir, yanıttaki her demo videosu ve bağlantı satıra girer (gerçek bir etkinlikte kullanıcı en iyi rakip demolarını tam orada gördü). Etkinliğin Telegram ya da Discord grubu da kaynak listesine yazılır; giriş gerekiyorsa kullanıcıdan ilk gün istenir. Açılış yayınının kaydı altyazısızsa ses indirme izni ilk durakta sorulur, seçimden sonraya kalmaz. Bu taramalar ilk üretim turundan önce yapılır, kullanıcının hatırlatması beklenmez.
- **Satır:** `proje | bağlantı | ne yapıyor, kimin için | durum | kanıt | bakılma tarihi`. Durum üçtür: `geliştiriliyor` (depo ya da paylaşım var), `demosu açık` (çalışan adres açıldı), `resmî teslim` (galeride ya da teslim kaydında). Depoda olmak teslim kanıtı değildir.
- **Bakılamayan:** okunamayan kaynak (giriş isteyen galeri, açılamayan X araması) adıyla "bakılamadı" diye yazılır. Kapalı ya da boş görünen galeri "sıfır teslim" sayılmaz.
- En yakın projelerin README'sini ve açık demosunu Mergen kendisi açar; işaretli her kartta en yakın güncel rakip ve somut fark durur.

### Etkinliğin ölçütleri (her gerçek etkinlik)

Üretimden önce Mergen bu etkinlikte güçlü fikrin ne olduğunu 3–5 ölçütle `pano/olcutler.md`'ye yazar: `ölçüt (tek soru) | neden, kaynağıyla | güçlü fikir böyle görünür (örnek) | zayıf fikir böyle görünür (örnek)`. Önem sırasıyla dizilir. Kaynaklar sırayla: resmî ölçüt ve duyurunun kendi cümlesi; kazananların ortak yanı ve aynı baskıda kaybedenlerde eksik olan; organizatörün övdüğü ve sıkıldığı şeyler (Kam); takımın ölçüsü ve beğeni defteri (o satır "takım" diye işaretlenir).

- **Platform etkinliğinde bir ölçüt her zaman platformun kendisidir:** öne çıkan yetenek ya da "yalnız burada birlikte" bileşimi işin kalbinde mi, sahnede görünüyor mu, en iyi rakipte neden olmuyor? Yeteneğin kartta anılması yetmez.
- **Etkinliğin istediği ölçülür, alışkanlık değil.** Gelir bekleniyorsa kimin neden ödediği ölçüttür; eğlence bekleniyorsa turun oynaması ve izlemesi keyifli mi, bir daha oynanır mı ölçüttür ve gelir ölçüt olmaz. Beklenmeyen şey ölçüt diye eklenmez; beklenti kaynağından okunamıyorsa "tahmin" yazılır.
- **Ölçüt okuması öngörü değildir.** Okur adsız verilen geçen baskının birincisini ve ikincisini bile `zayıf` sayabilir; ölçütler fikri tarif eder, kazananı bilmez ve sunumda öngörü diye söylenmez.
- **Nerede kullanılır:** üretim brifinginin başında (fikirler bunlara göre yazılır), itiraz brifinginde, işaretlemede ve sıralamada. Bağımsız okur her fikre ölçüt başına `güçlü`, `orta` ya da `zayıf` ve tek cümle kanıt yazar. Puan toplanmaz, ortalama alınmaz. "En güçlü" sözü yalnız bu ölçütlerle ve adı söylenerek kullanılır; ilk sıradaki ölçütte `zayıf` olan fikir işaretlenmez (hiçbiri kalmıyorsa kayda `isaretYok` nedeniyle yazılır ve sunumda söylenir). Platform ölçütü ilk sıraya ancak organizatör bunu açıkça istiyorsa ya da takımın ölçüsündeyse konur.
- **Kullanıcı düzeltir:** ölçütler sıralı listenin başında üç dört satırla gösterilir, ayrıca onay istenmez. Tepkisinden yeni bir ölçüt çıkarsa dosyaya "kullanıcı" kaynağıyla eklenir, eldeki fikirler ona göre yeniden okunur ve yeni tur ona göre yazılır.
- Skor kartı (`hackathon` bölüm 5) Töre'nin teşhisi içindir; bu dosyanın yerini tutmaz.

## 4. Üretim

**Kim, kaç fikir.** Gerçek etkinlikte üreticileri ve sayıları bu bölüm belirler. Kayra üretir: ilk turda en az 12 fikir; sonraki turlarda sayıyı brifing yazar, dar bir öğrenme turunda birkaç fikir yeter.
Öbür modeller hazırsa onlar da aynı brifingle üretir ve tur kör birleştirmeyle yürür (`${CLAUDE_PLUGIN_ROOT}/skills/surec/ikinci-model.md` bölüm 3).
Öbür model yoksa (çoğu üyede tek model vardır; bu eksik sayılmaz, üyeye bir kez "istersen eklenir" denir ve susulur): Kayra birbirinden habersiz en az iki taze çağrıyla üretir, çağrılardan biri beğeni defterini görmez; mümkünse biri o oturumda sunulan başka bir modelle yapılır (ad ezberden yazılmaz). İlk itirazı fikri yazmamış taze bir Kurultay çağrısı okur, mümkünse üreticiden başka modelle.

**Kullanıcı iç turlara girmez, finale bakar.** Üretim, itiraz, düzeltme, yeniden üretim ve denetim kullanıcı beklenmeden döner; sonunda Mergen sıralı final listesini getirir (bölüm 7). Kullanıcının tepkisi asıl yönlendirmedir:

- **Tepki iste, anket yapma.** "Seni ne heyecanlandırır" gibi soyut ya da kişisel soru sorulmaz; cevabı olmayan soru uydurma cevap doğurur. Takımın cevaplamadığı soru "cevap yok" kalır; Mergen onun yerine cevap yazmaz, beğeni defterine tahmin girmez.
- **Karar sorusu** yalnız ekipten bilgi gelmeden ilerlenemeyen yerde sorulur, iki seçeneği yazılı gelir ve cevap beklenirken öteki işler sürer.
- **Beğenmezse yeni tur:** tepkisi (aynen; beğeni defterine de girer) ve ret nedenleri yeni turun brifingi olur, tur yeniden koşar. "Hiçbiri" geçerli cevaptır. Turun yolu ve sonucu `durum.md`'ye ve darboğaz defterine yazılır.

Önceki oturumlardan saklanan adaylar üretim bitene kadar Kayra'ya söylenmez; sonra aynı numara dizisine girer ve aynı kapılardan geçer. Brifinge etkinliğin ölçütlerini (bölüm 3), haritayı, güncel etkinlik taramasını, takımın ölçüsünü, varsa beğeni defterini (bölüm 5), aile defterini ve ikinci turdan itibaren önceki turun itiraz derslerini ve takımın tepkisini (bölüm 6) ver. Fikirler takımın ölçüsünü karşılayacak biçimde yazılır.

**Ürün türü çeşitliliği.** Her kart ürün türünü yazar (koruma ya da sigorta aracı, yeni iş, oyun, pazar, altyapı gibi; aile motoru böler, tür ürünün ne olduğunu). Takımın tepkisinden ya da bir itirazdan çıkan ölçü ürün türünü fiilen daraltıyorsa (örneğin "gerçekten kullanacakları" ölçüsü yalnız oyunu ödüllendiriyorsa) Mergen brifing yazarken bunu fark eder, brifinge yazar ve takıma söyler: tepki türü kapatmaz, tepkinin kendisini karşılayan fikir aranır. Final listesindeki tür sınırı bölüm 7'dedir.

**Kartın ortak satırları.** Her kartta, etkinlik türü ne olursa olsun: **Bugün kim yapıyor:** platformda bugün aynı işi yapan gerçek kullanıcı grubu, adıyla ve ölçülebilir bir iz ya da kaynakla (uydurma persona ve örnek meslek ikna etmez; brifinge ilk turdan önce "platformda bugün kim, ne için var" envanteri girer, kaynaklı ve adlarıyla); **Karşı taraf:** alıcı bir şey indirmek ya da hesap açmak zorunda mı; **Para ya da değer nereye çıkıyor:** doğrudan alıcının bankasına ya da nakde gidebiliyor mu; **Yayılma motoru:** kitlenin bugün kendiliğinden yaptığı hangi davranış ürünü taşır, kullanıcı bunu neden başkasına gösterir (talep satırı yalnız hacim sayısı vermez, hangi mevcut alışkanlığa bindiği yazılır). Paralı fikirde **parasız ilk deneme** de yazılır: cüzdanı ya da parası olmayan biri nasıl dener.

**Belirli bir yetenek eleme nedeni değildir.** "Şu platform yeteneği şart değil, daha ucuz eşdeğer hesap var" bir kartı elemez: yeni yetenek bağı tek parçadan gelse de yeter. Onun yerine "başka hangi yenilik eklenebilir" diye araştırılır; onarım brifinginde "platform bağı zayıf" kartlar elenmez, "bağ güçlendirilebilir mi" notuyla kullanıcıya gider. Takımın kendi teslim ettiği projeye benzeyen fikir, platformun yeteneği benzerliği doğal kılıyorsa elenmez; benzerlik notu kartta kalır, eleme nedeni olmaz.

**Şuna bakın sorusu.** Kapıların hepsi kapansa bile jüri "şuna bakın" der mi? Hayırsa kart elenmez, sunumda "savunulabilir ama heyecansız" diye işaretlenir; böylece yalnız savunulabilir adaylardan oluşan bir final fark edilir. Boşluk ve akış aynı yerde aranır; mekanizma yazılmadan önce karşı tarafın parası ölçülür. Oyun ve benzeri ürünlerde "oyunu neye entegre ederiz" sorusu "ne ekleriz"den önce sorulur (var olan alışkanlığa gömmek).

Platform etkinliğinde her fikir haritadaki bir kesişimden doğar ve kartının başında şu beş satır bulunur:

- **Kaldıraç:** yetenek tablosunun hangi satırı.
- **Kullanıcı:** kullanıcı tablosunun hangi kesimi ve bugün yaptığı iş.
- **Başka zincirde:** aynı iş en güçlü rakipte yapılınca ne olur (sayıyla; sayı yoksa kaynaklı mimari farkla). Rakip, platformun kendi düz yolu değil, o yeteneği en iyi sunan zincirdir: gizlilik işinde gizlilik zincirleri, hız işinde hızlı zincirler. İş orada sığmıyorsa neyin sığmadığı yazılır.
- **Zincirsiz:** aynı iş sıradan bir sunucuyla yapılınca ne kaybedilir.
- **İlk gün:** işin başlaması için aynı anda kaç kişi gerekir; tek başına gelen kullanıcı ve demo, kalabalık toplanmadan ne yapabilir. Kalabalık isteyen fikir bu yüzden elenmez, MVP sürümü küçültülür (aşağıda).

**Fikir büyük, MVP küçük.** Hackathonda pazara hazır ürün değil, fikrin en çarpıcı anını gerçekten çalıştıran çok iyi bir MVP sunulur. Fikir ve anlatım üst düzey düşünülür; kart iki ölçeği ayırır: **MVP** bir iki kişiyle ya da hazır hesaplarla çalışan en küçük tam akış, **yol haritası** kalabalıkla büyüyen hali. Yüz alıcı, dolu bir havuz gibi eşikler MVP'ye değil yol haritasına yazılır.

**Süre fikri elemez, sırasını düşürmez.** "Yetişmez", "kapsam ağır", "yarım kalır" ret, itiraz ya da sıralama gerekçesi olamaz; kartta, itirazda ve jüri sorgusunda süre tahmini yazılmaz (ajanların süre tahmini güvenilir değildir, kapsamı takım ayarlar). İş büyükse MVP daraltılır. Kurulamayacağı gösterilen ya da doğrulanmamış teknik parça süre değil olgu konusudur; kapı 4'te bakılır.

Bir satırın dürüst cevabı "yok" ya da "aynı çalışır" ise öyle yazılır; her zincir için söylenebilen gerekçe ("site kapanınca kayıt kalır", "sahiplik kullanıcıda", "şeffaf") bu satırları doldurmaz. Fikirler en az dört ayrı yetenek satırından ve dört ayrı kullanıcı kesiminden gelir. Üretim yolları: yetenek × kesim kesişimi; organizatörün işaret ettiği yön; bir kazananın ya da ekosistemde beğenilen bir ürünün mekanizmasını başka bir platform kullanıcısının işine taşımak (girdi ve gözlenen sonuç iki kullanımda da yazılır; yalnız sektör adı değişiyorsa bırakılır); takım üyelerinin bu platformun kullanıcısı olarak bizzat yaşadığı takılma (`durum.md`'deki "Takımın kendi dertleri"; kulübün bir projesi böyle seçildi: fikir ilk puanlamada gerideydi, takım onu kendi yaşadığı dert yüzünden seçti).

Açık konulu etkinlikte harita yoktur: fikirler `fikir` bölüm 2'deki tarama yollarıyla ve takımın kendi dertlerinden üretilir; kartın başında beş satır yerine iki satır bulunur: **Sade çözüm:** aynı iş bugünkü en güçlü hazır çözümle yapılınca ne eksik kalır; **İlk gün:** yukarıdaki gibi.

En çok iki kontrast fikir türüyle yazılabilir; kontrast önerilmez. Takım benzerlikten ya da heyecan eksikliğinden yakındıysa Kayra'nın ilk çağrısına eski liderleri ve puanları verme; aile defterini ver. Aynı fikri yeni adla getirmek tur sayılmaz. Dar bir öğrenme turunda Kayra yedi itiraz sorusunu (`juri` bölüm 3) önce kendisi yanıtlayabilir; bu bağımsız itirazın yerini tutmaz. Sonuç vermeyen kesişim kart açılmadan, takıldığı soruyla kaydedilir; sıfır kartlı tur yön raporuna girer (bölüm 7).

## 5. Etiketler, takımın ölçüsü ve kapılar

Mergen her fikri önce etiketler, sonra kapılardan geçirir ve sonucu `pano/kapilar.md`'ye yazar: `fikir | kullanıcı | fark | bağımlılık | odak | kurallar | ölçü | gösterim | olgular | karar | kararı değiştirecek tek gözlem`.

### Etiketler

Dört etiket bölüm 3'teki tanımlarla aynıdır; kendi fikirlerimizde harita elde olduğu için iki ek koşul aranır: `platformda` için kesimin o işi bugün platformda yaptığının kaynağı ya da sayısı kullanıcı tablosunda durur; `A` için dayanak yetenek tablosunun yürütme, ücret, durum modeli ya da yerleşik protokol satırında sayıyla durur. Sayıyla kıyas kurulamayan satırda kaynaklı mimari fark da `A`'yı taşır. Yalnız ekosistemde biriken varlığa, likiditeye ya da veriye yaslanan fikir `B`'dir. Bu ek koşullar yüzünden kendi etiketlerimiz emsalinkinden sıkıdır; yan yana gösterirken bunu söyle.

### Kullanıcı ve ödeme kanıtı

Kullanıcısı platformda olmayan fikir (sıradan bir mağazaya ağ kullandırmak gibi) burada yakalanır:

- **Üç rol ayrı:** işi üreten, sonucu kullanan ve ödeyen ayrı yazılır. Üreticinin ağda olması kullananın ağda olduğunu göstermez.
- **Bugün ne yapıyor:** kullanan bu işi bugün platformda nasıl yapıyor ve nerede takılıyor, kaynağıyla. Kaynak yoksa etiket `platformda` olamaz.
- **Kanal:** ilk kullanıcıya hangi ürün, iş akışı ya da topluluk üzerinden ulaşılır.
- **Para:** ödeme önerisi, yayımlanmış fiyat ve gerçek satış ayrıdır. Ağın dağıttığı ödül (emisyon, teşvik) müşteri geliri değildir.
- **Zincirin işi:** zincir hangi kararı ya da ödemeyi değiştiriyor; aynı bütçeyle tek işletmecili bir hizmete göre ne ölçülecek. Teşvikli ağda: katılımcıların yarışı çıktıyı aynı bütçede tek sunucudan iyi yapıyor mu, sonucu bulmak zor doğrulamak kolay mı. Kayıt tutmak ya da token kullanmak tek başına gerekçe değildir.

### Takımın ölçüsü

Hangi etiket değerlerinin bu takım için şart olduğunu takım söyler; `durum.md`'ye "Takımın ölçüsü" başlığıyla yazılır.

- Oturumun başında sorulur (`hackathon` bölüm 1): kullanıcı platformda mı olmalı; fark en az hangi sınıf olmalı; dış tarafa bağlı fikir istenir mi; iyileştirme kabul mü. Bu makinedeki önceki etkinlik klasörlerinde yazılı bir ölçü varsa onu öner ve onaylat. Örnek, kurucu takımın ölçüsü: kullanıcı platformda; fark A, ya da kullanıcı tablosundaki sinyali güçlü olan B; kendi başına.
- Takımın adını anmadığı etiket elemez; yalnız sunumda görünür. Takım büyüklüğü de ancak takım açıkça şart koyduysa eler; kartta önerilen takım yazar. Takım hiç ölçü vermediyse `dağınık` dışında (kapı 1) hiçbir etiket elemez.
- Emsal profili çıkınca (Adım 2'den sonra) ölçüyü onunla yan yana koy ve bir kez söyle: emsalde ödül alan projelerin kaçı bu ölçüyü karşılıyordu, karşılamayanlar hangi etikette ayrılıyordu. Karar takımındır; söyledikten sonra ölçüyü tartışmaya açma.
- **Şart ve artı ayrıdır.** Takımın ölçüsü iki türlü yazılır: `şart` eler, `artı` elemez, sırada öne geçirir. Takımın açıkça şart koştuğu söz `şart`tır; bir tepkiden Mergen'in çıkardığı, takımın şart demediği ölçü `artı` yazılır. Artı fikre zorla eklenmez: onu eklemek oyunu ya da işi karıştırıyor, başka bir güçlü yanı kısıyorsa artı sayılmaz ve eklenmemiş sürüm tercih edilir.
- Oturum içinde yeni bir şart doğarsa emsalle bir kez yan yana konur: ödül alan kaç proje bunu karşılıyordu. Mergen'in ders defterinden çıkardığı kural şart olamaz.
- Şarta takılan fikrin elenme nedeni "takımın ölçüsü" diye yazılır.

### Beğeni defteri

Dört etiket takımın beğenisinin tamamını anlatmaz. Takım geçmiş fikirlere verdiği tepkileri kendi sözleriyle tutuyorsa (`fikir | tek cümlesi | platformla ilişkisi | tepkisi, aynen | hüküm: reddetti / olabilir / beğendi | neden`, ve fikirler hakkındaki genel sözleri) bu beğeni defteridir. Defter takıma aittir ve takımın bilgisayarında durur: genel talimatında bir yol yazıyorsa orası, yoksa `~/.mergen/begeni-defteri.md`. Defter yoksa takımın ilk tepkisinde Mergen açar ve bir kez söyler: "Fikirlere verdiğin tepkileri senin bilgisayarında bir dosyada tutuyorum; sonraki hackathonda seni daha iyi tanımak için. İstemezsen tutmam." İstemeyen üyede tutulmaz ve yeniden sorulmaz (`durum.md`'ye ve deftere "tutma" yazılır). Yolu `durum.md`'de yazar; havuza ve depoya girmez. İlk birkaç etkinlikte defter incedir: dayanağı olmayan tahmin yapılmaz, takımın ölçüsü ve o turdaki sözleri esas alınır. Defter fikre verilen tepkiyi tutar: puana verilen tepki ("düşük geldi", "4 üstü olsun") fikir tepkisi olarak girmez.

- Defter üretimde okunur (bölüm 4) ve beğeni okumasında kullanılır (bölüm 6).
- Defter her oturumda büyür: takımın bir fikre verdiği her tepki, alıntısı, hükmü ve nedeniyle deftere eklenir; beğeni okumasının o fikir için tahmini de yanına yazılır. Defteri yorumla doldurma; yalnız takımın sözü girer.
- Takımın beğendiği bir örnek geldiğinde (kendi projesi, başkasının projesi, bir mekanizma) onu iyi yapan şeyi adlandır, takıma sor ve yalnız onayladığını deftere genel söz olarak ekle.
- Defter yoksa ya da tepki satırı ondan azsa beğeni okuması yapılmaz.

### Kapılar

Sırayla sorulur; fikir ilk takıldığı kapıda durur.

1. **Kurallar:** etkinliğin kuralları, takımın `durum.md`'deki bu etkinliğe özel ŞART'ları ve girmediği alanlar, ve `tercihler.md` madde 1 (tek kullanıcı, tek ana akış). `dağınık` fikir Kayra'ya bir kez daralttırılır; daralmıyorsa elenir.
2. **Ölçü:** takımın ölçüsündeki şart koşulan etiket değerleri. Beğeni defteri varsa fikrin mekanizması (adı değil, işleyişi) defterde `reddetti` hükmü almış bir mekanizmayla aynı mı bakılır; aynıysa ve ret nedeni kalkmadıysa fikir burada elenir, neden tek bir tasarım değişikliğiyle kalkıyorsa bir kez onarılır. Şarta tek bir tasarım değişikliğiyle uydurulabilen fikir bir kez onarılıp aynı kapıdan yeniden geçirilir; olmuyorsa elenir. `tercihler.md` madde 3 (platforma yaslanma) gerçek platform etkinliğinde yalnız burada, takım ölçüsüne koyduysa uygulanır.
3. **Gösterim:** değer, etkinliğin teslim biçiminde (bölüm 2) izleyenden bir şey istemeden, MVP ölçeğinde gösterilebiliyor mu? Süre sorulmaz (bölüm 4). (`tercihler.md` madde 2 budur.) Eksik donanım ya da erişim, resmî belgede simülasyon, sahte hesap, öykünücü ya da ana ağ kopyası yolu arandıktan sonra eleme nedeni olur; yol varsa fikir "gerçek ortamda denenmedi" notuyla geçer. Cihaz eksikliğiyle elenen fikrin kapı satırında aranan yol yazılır.
4. **Olgular:** fikri taşıyan iddiaları `iddia | kaynak | doğrulandı / varsayım` diye yaz ve salt okunur doğrula. Taşıyıcı bir iddia varsayım kaldıysa karar "araştır"dır. "X yapılamaz" türü olumsuz teknik iddialar da taşıyıcı iddiadır: kaynağı aranır, belgede böyle bir cümle yoksa "varsayım" kalır. Ücreti ya da erişim anahtarı belirsiz dış servis ve başka bir kaynaktan bugüne taşınmış, ölçülmemiş oran da varsayımdır. Belgeli bir olaya ya da talebe dayanan fikirde olayın kaç kez yaşandığı, kaç kişiyi ya da işlemi etkilediği ve kaçında fikrin işe yarayacağı sayıyla yazılır; sayı yoksa iddia varsayımdır ve fikir birinci sıraya konmaz. Fikri taşıyan mekanik sayıyla işliyorsa (kaldıraç, serbest takas, gizlilik kalkınca oyun) beş on dakikalık bir hesap (prototip değil) yapılıp kapı satırına eklenir; fikrin hesapta öldüğü yer olgu hatasıdır.

Karar üç türlüdür: **geçti**, **araştır** (yalnız olgularda tek bir gözlem eksik; gözlem ve nasıl bakılacağı yazılır), **elendi**. Araştırılan fikirlerin gözlemleri tek bir ölçüm brifingiyle Bilge'ye verilir ve itiraz okumasıyla paralel, aynı turda aranır; bulunamıyorsa fikir elenmiş gibi işlenir.

Elenen her fikir için `pano/aileler.md`'ye satır yaz: `aile | takıldığı kapı (ölçüyse hangi etiket) | bu yön neden yanlış (yalnız bu sürüm değil) | ne olursa dirilir`. Kayra her turda bu dosyayı okur; ölü bir aileden fikir, diriliş koşulu sağlanmadan yazılmaz. Kullanıcının bir fikri reddederken söylediği neden de buraya ve `fikir` bölüm 5'teki ders defterine `kullanıcı` türüyle girer; aynı neden iki kez geldiyse takımın ölçüsüne madde olarak eklemeyi öner.

## 6. Denetimler, işaretleme ve yan yana okuma

Yalnız kapıları geçen ve araştırılan fikirler buraya gelir; itiraz okuması kapı kararlarının hemen ardından başlar, araştırılan fikir doğrulanmadan işaretlenmez. İlk turun itirazlarından tekrar edenler ve doğrulanan yapısal hatalar ikinci üretim turunun brifingine "kaçınılacak hata" diye girer. 3–6. adımlar yalnız işaretli fikirlere uygulanır; kartı ya da dayanağı değişmeyen işaretli fikir sonraki öğrenme turunda yeniden puanlatılmaz ve sorgulatılmaz, kaydı eski turunda kalır. Takım işaretsiz bir kartı derinleştirmek isterse o kart da aynı adımlardan geçer.

1. **Kulüp denetimleri:** `fikir` bölüm 3'ün itiraz ön filtresi, Yabancı testi ve benzer kontrolü (adım 3–5; `tercihler.md` madde 4 ve 5 burada uygulanır). İtiraz yedi sabit soruyla yapılır; açık bulunan fikir ayrılmadan önce iki kez onarılmaya çalışılır (`juri` bölüm 3). **Süzgeç sınaması:** itiraz yapılan ilk turda itiraz brifinglerine emsalden iki ödüllü projenin adsız, aynı biçimde yazılmış fikir kartı karıştırılır (okura söylenmez; ödül, depo ve sonuç yazılmaz). Okur ödüllü kartlardan birinde bile bir nedeni (örneğin "düz zincirde de kurulur", "bot kazanır") `bozar` diye yazdıysa yalnız o somut neden bu oturumda ürün notu sayılır. Kural ihlali, yanlış çıkan taşıyıcı iddia ve takımın şartı bu istisnaya girmez. Sonuç `pano/suzgec.md`'ye yazılır; yalnız sonucu açık, önceki baskılardan proje kullanılır, uygun iki proje yoksa `atlandi` yazılır. Yabancı'ya tek sahneden sonra bir kullanım turu paragrafı da verilir, tam döngüyü sorar (`yabanci`); "metinde yok" kalan soru kartın en büyük açığına yazılır. Yankı'ya kulübün bu makinedeki öteki etkinlik klasörleri de taratılır: başka bir etkinlik için önerilmiş bir fikir yeni adla gelmişse elenir. Burada elenen fikir de aile defterine yazılır. Takımın ölçüsünde kabul edilmiş bir etiket değerini sorgulayan itiraz fikri ayırmaz, kartın "en büyük açık" satırına not olur: ölçü takımın kararıdır. İtiraz kullanıcıyı değiştirmeyi gerektiriyor ve bu takımın tercihiyle çatışıyorsa iki sürüm yazdırılır, ikisi de aynı kapılardan geçer.
2. **İşaretleme:** önce bağımsız bir okur geçen fikirleri etkinliğin ölçütleriyle okur (bölüm 3). Sonra Mergen kendi seçeceği en çok üçünü işaretler ve her biri için hangi ölçütte neden güçlü olduğunu tek cümleyle yazar. Bunu Töre okumadan önce yapar: işaret bir yargıdır, puana dayanmaz ve takıma öyle söylenir.
3. **Emsal yan yana:** işaretli her fikir için etkinliğin teslim biçiminde tek paragraf yaz ve emsalin en üst derecedeki (en çok üç) ödüllü projesinin teslim metniyle yan yana koy. Hüküm yazma.
4. **Töre (teşhis):** onaylı rubrikle üç bağımsız okuma (`fikir` bölüm 3, adım 6). Töre'ye eski puanlar ve sıralar gösterilmez. Sonuç orta değer ve aralıkla, "teşhis" başlığı altında durur; fikir aşamasında hiçbir fikrin gösteremeyeceği şeyler (yazılmış kod, depo, canlı kullanıcı) için puan kırılmaz. Töre'nin rakip testi ölçülmüş eşik etkisini tanımaz; `A` etiketli fikirde bunu teşhise yaz. Aynı kuralın "önerilmez" hükmü gerçek platform etkinliğinde uygulanmaz; platforma yaslanma burada yalnız takımın ölçüsüyle eler. 0,2'den küçük puan farkı fark değildir.
5. **Kurultay sorgusu** (`fikir` bölüm 3, adım 7) işaretli fikirlere uygulanır; kapıyı kaldırmaz.
6. **Taşıyıcı iddia doğrulaması:** Bilge, fikre taşıyıcı olan ve üçüncü tarafa bağlı iddiaları (cüzdan, protokol, API davranışı) salt okunur doğrular; sonuç ayrı dosyadadır.
7. **Rakip tazelemesi** (seçim sorusundan hemen önce, her zaman): Yankı bölüm 3'teki güncel taramayı `pano/rakipler-tazeleme.md`'ye tazeler ve işaretli her fikir için son 12 ayda aynı kullanıcıya aynı işi yapan ürünleri adıyla arar: platform adını taşıyan açık depoların dökümü iş fiilleriyle süzülür; en az beş iş terimi (eş anlamlılar dahil), aday ürün adları, paket dizinleri (npm, PyPI), duyurular ve kullanıcının bugün elle açtığı uygulama taranır. Her kaynağın sorgusu ve sonucu yazılır; okunamayan kaynak kartta "benzer taraması eksik: <kaynak>" diye kalır. 6. ve 7. adımın sonucu seçim sorusundan önce kartlarda durur; final belge ve devir prompt'u bunlar bitmeden yazılmaz.
8. **Beğeni okuması** (beğeni defteri varsa; sunumdan önce bir kez, sunulacak bütün kartlarla birlikte, iç turlarda tekrarlanmaz): Kurultay'ı kör okur modunda üç kez, birbirinden habersiz çağır; her çağrıya yalnız beğeni defterini ve sunulacak kısa kartları (ad, tek cümle, platformla ilişkisi; puan ve sıra olmadan) ver. Her okuma her fikir için `reddeder`, `olabilir` ya da `beğenir` tahminini dayandığı defter satırıyla verir. Takımın eski güçlü projeleri varsa (defterde ya da önceki etkinlik klasörlerinde) onlar adsız, aynı biçimde yazılmış kartlarla ayrı bir okumaya karıştırılır; hiçbir fikir onların yanına çıkamıyorsa okurların ortak nedeni (örneğin "derinlik yok") sonraki turun ölçütü ve brifingi olur. Bu karışık okuma sunumdan hemen önce değil her öğrenme turunun sonunda yapılır; tahmin okuması sunumdan önce bir kez kalır. Okuma ayırmaz ve elemez: üç tahmin, defter satırlarıyla kartın yanına not olarak düşer ("beğeni tahmini: 2 reddeder, 1 olabilir; satır 14"; dayanak yoksa "dayanak yok"). Tahmin gerçek bir hazırlıkta yedi kartın üçünde tuttu (`docs/mimari.md` §39).
9. **Kapı denetimi:** seçim sorusundan önce kapı kaydını (bölüm 8) güncelle ve sunulacak adayların bütün turlarıyla birlikte `node "${CLAUDE_PLUGIN_ROOT}/skills/fikir/kapi.mjs" <oturum klasörü> <tur> [<tur>…]` çalıştır. Çıkış 0 değilse eksik adımı yap ya da kayda `"atlandi": "<neden>"` yaz; atlananlar sunumun başında kullanıcıya aynen söylenir. Çıkış 2 kayıt bozuk demektir. Node yoksa aynı listeyi elle işle ve bunu söyle.

## 7. Sunum, devam ve kapanış

Sunum kartlardan önce "bu etkinlik ne istiyor" diye üç cümleyle açılır: kararı kim veriyor, neye bakıyor, neyi ödüllendiriyor (bölüm 2 ve 3); altında fikirlerin tartıldığı ölçütler ve her fikrin ölçüt tablosu durur. Kapı denetiminin atladıkları hemen ardından söylenir. Sonra huni tablosu: kaç kesişim denendi, kaç kart yazıldı, kaç fikir hangi kapıda ya da denetimde kaldı (örnek: 88 kesişim → 14 tam kart → 10 kapıdan geçen → 7 → 5 → 3). 

**Sıralı final listesi.** Kapıları ve denetimleri geçen bütün fikirler takıma kısa kart olarak, Mergen'in sırasıyla sunulur (genellikle 5–10). Üstte işaretli en çok üç fikir: her biri için neden birinci, neden ikinci; dayanak etkinliğin ölçütleri ve takımın beğenisidir, puan sırası değildir ve bu söylenir. Altında öteki geçenler yine Mergen'in gerekçeli sırasıyla. Puana göre dizmek yasaktır. **Aynı ürün türünden en çok iki fikir** sunulur (işaretliler dahil; tür kartta yazılıdır, bölüm 4); fazlası yalnız tek satırla listelenir, gizlenmez. Aile sınırı motora, bu sınır ürünün türüne bakar. En altta **ayrılanlardan en çarpıcılar**: elenen ya da ayrılan fikirlerden sahnesi en güçlü en çok beşi, her biri tek cümle ve düştüğü nedenle; "önerim değil, görmeni istedim" diye. Takım birini geri isterse o fikir onarılıp aynı denetimlerden geçer. Kural ihlali ve takımın açıkça reddettiği tür bu listeye girmez. Üç sınırı yalnız işaretlilere uygulanır: doğrulanmış bir sıralayıcı olmadığı için listeyi üçe indirmek takımın seçeceği fikri kesebilir. Kartın ilk üç satırı: kim kullanır, ne yapar, ne kazanır; teşhis, puan ve emsal paragrafı altta ya da ayrı dosyada. Aşağıdaki en çok on iki sınırı iç kuraldır, sunumda geçmez. Kısa kart: tek cümle (odak cümlesi); kullanıcı ve kanıtı; kaldıraç, sayısıyla (sayı yoksa kaynaklı mimari farkla); başka zincirde ne olur (açık konulu etkinlikte bu iki satır yerine sade çözüm satırı); ilk gün; MVP ve yol haritası; ölçüt başına güçlü, orta ya da zayıf; teslim biçiminde nasıl gösterilir; alan dışından birine (jürinin çoğu alan dışındaysa ikinci satıra çıkar); önerilen takım; en büyük açık; etiketleri; beğeni tahmini notu. On ikiden çok fikir geçtiyse önce aynı aileden en çok ikisi, yine aşıyorsa aile başına biri kart olur; işaretli fikir her durumda kart olur; kart olmayanlar tek satırla listelenir, hiçbiri gizlenmez.

Mergen'in işaretlediği fikirler (bölüm 6) kartın başında gerekçesiyle belirtilir ve onlar için ayrıca verilir: etiket değerlerinin emsalde ödüllü ve ödülsüz kaç projede görüldüğü; emsal yan yana paragrafı; en yakın güncel rakip ve fark; bir tam tur (ne yapar, ne verir, neden geri gelir, karşı taraf neden ister); teşhis (puanın orta değeri ve aralığı). Oyun ya da elle yapılan bir iş varsa işaretli fikrin bir turu üç dört karelik basit çizimle de gösterilir (çizim kod sayılmaz); takım hareketi yazıdan anlamayabilir. İşaretli oyun fikrine iki satır daha girer: **oyuncunun bir oturumu, adım adım** (ekranda ne görür, ne yapar) ve **bu kural olmasa ne olurdu** (kural çıkarılınca oyunun neye indiği); çizim hareketi gösterir, kuralın neden var olduğunu göstermez. Aynı kurulumun iki farklı kararla iki farklı sonuç verdiği tek bir karşılaştırma çizimi kuralı anlatmaktan daha hızlı anlaşılır. Sonra sor: "Hangilerini derinleştirelim, neden? Hiçbiri de olabilir." Olumlu tepki ve beğenme nedeni seçim değildir; seçim açık sözle gelir ("derin analize geçebilirsin" gibi). Kullanıcı okurken ya da nedenlerini yazarken iş başlatılmaz. Cevabı gerekçesiyle `durum.md`'ye, beğeni defterine ve aile defterine yaz; "hiçbiri" ya da ret yeni tur demektir (bölüm 4). Seçim ise derin analizi başlatır (`derin` skill'i): kullanıcının anlamadığı yer önce orada çözülür, fikir orada gelişir. Derin analiz yalnız kullanıcı açıkça istemezse atlanır ve bu `durum.md`'ye yazılır. Kullanıcıyla yürütülen kör denemede (`simulasyon` skill'inin koşuları değil) geçmiş sonuçlar, hedef etkinliğin galerisi ve güncel taraması derin analiz bitince ya da kullanıcı onu istemediğinde, açılacağı söylenip onayı alınarak açılır.

- Kullanıcı bir sayı ya da nitelik istediyse ("üç fikir bulana kadar") bu, bitiş koşuludur: haritada denenmemiş kesişim kaldıkça üretmeye devam et; durup kısmi sonuç sunma. Kesişimler tükendiyse haritayı genişlet (yeni yetenek satırı, yeni kesim) ve sürdür.
- Açık bir koşul yoksa ilk üretimi izleyen en az iki öğrenme turu yapılır. Ardından iki tur üst üste geçen fikir listesi değişmiyorsa kapat.
- Harita da tükendiyse ya da bütçe bittiyse dur ve yön raporu ver: hangi aileler hangi kapıda öldü, hangi kesişimler denendi, haritada ne eksik, ölçünün hangi maddesi en çok fikri eledi ve o madde emsalde kaç ödüllü projede karşılanıyordu. "Bu turda önereceğim proje çıkmadı" cümlesi tek başına rapor değildir.
- İç turlar tek adımdır; kullanıcının kararı gerekmeden durulmaz (`surec` bölüm 8). Her biten aşamada `durum.md`'ye tur, son aşama, üretilen dosyalar ve sıradaki iş yazılır; kesintide ilk eksik aşamadan sürdürülür.
- Takım bir fikri seçince derin analize (`derin`) geçilir (istisnası yukarıda). Seçilen fikri geliştirmek istenirse aynı kullanıcı ve aynı sonuç korunur; eski ve yeni sürüm aynı kapılardan geçer ve yan yana gösterilir.

## 8. Dosyalar

`pano/kaldirac.md` (harita ve emsal profili; açık konulu etkinlikte profil `pano/emsal-profil.md`'dedir), `pano/emsal-liste.md` ve `pano/emsal-sonuc.md` (emsal), `fikirler.md` (bütün turların ham fikirleri), `pano/kapilar.md` (etiketler ve kapı kararları), `pano/aileler.md` (aile defteri), `pano/ders-defteri.md` (`fikir` bölüm 5), `puanlar/` (Töre okumaları), `pano/rakipler-guncel.md` ve `pano/rakipler-tazeleme.md` (güncel etkinlik taraması ve seçim öncesi tazelemesi), `pano/tur<N>.json` (kapı kaydı), `durum.md` (değerlendirme biçimi, takımın ölçüsü, beğeni defterinin yolu, takımın kendi dertleri, bitiş koşulu, aşama ve sıradaki adım). Çalışma dosyasında takımın ilk gördüğü bölüm kısa kartlardır; elenenler ve eski puanlar tarihli arşivde durur.

### Kapı kaydı

`pano/tur<N>.json`'u Mergen her turun sonunda yazar, `kapi.mjs` okur; denetlenen liste yalnız burada durur. Aynı fikir sonraki bir turda yeniden kaydedilirse o kayıt geçerlidir. Her kanıt oturum klasörü içinde göreli bir dosya yoludur; yapılamayan adım `{"atlandi": "<neden>"}` olur. Eski sürümde yazılmış turda o gün olmayan alanın (`olcutler` 0.3.49, `suzgec` ve `onarim` 0.3.51) nedeni "eski sürüm turu"dur; son turun fikirleri yine ölçütlerle okunur.

- **Tur:** kart çıkmadıysa `fikirler` boş, nedeni `fikirYok`; `olcutler` (etkinliğin ölçütleri dosyası, bölüm 3), itiraz yapılan ilk turda `suzgec` (süzgeç sınaması, bölüm 6; o tur denetime her zaman verilir), hiçbir fikir işaretlenemiyorsa `isaretYok` (neden), `guncelTarama` (bölüm 3), `havuz` (havuz sorgusu), `begeniDefteri` (defterin okunduğu not; burada atlandıysa fikirlerde `begeni` istenmez); dört persona seçildiyse `personaSayisi: 4`.
- **Her fikir:** `id`, `ad`, `uretici` (yazan okurun kimliği; isteğe bağlı `model`), `karar` (`geçti`, `ayrıldı`, `elendi`; geçmeyende `neden`; ikinci okuması `kapanmadı` çıkan her fikirde ayrıca `onarim`: ikinci onarımın `dosya`sı, üçüncü okumanın dosyası `okuma` ve yazandan ve ilk iki okurdan ayrı `okur`, `sonuc` (`kapandı`, `kapanmadı`, `fikir değişti`)); itiraz dışında bir denetimde düşen fikrin kararı `ayrıldı` değil `elendi`dir. Elenmeyen fikirde `kullanici` (kullanıcı ve ödeyen kaynağı) ve `itiraz`: `okur` (yazardan ayrı), `dosya`, `sorular` (yedi sorunun `+ - ?` işareti), `havuz` (havuz itirazı sayısı ya da `{"atlandi": "havuza erişilemedi"}`), `acik` (`{"havuz": n, "oturum": n}`: kapanmamış havuz ve oturum itirazları). `-`, `?` ya da açık itiraz varsa `duzeltme`: `dosya`, `okur` (ilk okurdan ve yazardan ayrı), `ikinci`, `sonuc` (`kapandı`, `yeni açık`, `kapanmadı`).
- **Geçen her fikir:** `olcut`: `dosya` (ölçüt okuması; ölçüt dosyasının kendisi sayılmaz) ve `okur` (yazardan ayrı), `yabanci`, `yanki` ve üç ayrı dosyayla `begeni`. Açık itirazı ikinci kez okunmamış fikir geçemez.
- **İşaretli fikir** (`"isaretli": true`, en çok üç; geçen varsa en az bir ya da son turun kaydında `isaretYok`): `emsal`, üç ayrı dosyayla `tore`, seçilen persona sayısı kadar dosyayla `persona`, `iddia` (adım 6) ve `rakip`: `ad`, `fark`, `dosya` (adım 7'nin tazelemesi; ilk tarama sayılmaz). Bir fikrin bağımsız okumaları aynı dosyayı paylaşmaz. Örnek kayıt `kapi.mjs`'in başındadır.

