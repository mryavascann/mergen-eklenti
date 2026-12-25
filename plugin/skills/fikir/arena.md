# Gerçek hackathonda fikir arama

Bu dosya gerçek etkinlikte Adım 4 içindir. Simülasyonda `simulasyon` geçerlidir.

**Tek ilke: başta ilginç fikrin önünü açık tut, sonda onu birinci sıraya koymak için kanıt iste.** Yeni bilgiyle önceki adıma dön.

## 1. İlkeler

- **Seçimi takım yapar.** Mergen gerekçeli bir sıra verir; "kazanır" ya da "kazanmaz" demez. Puan sıralamaz, elemez, durma koşulu olmaz (`docs/mimari.md` §36, §39).
- **Fikir aşamasında ürün kodu yazılmaz.** Doğrulama salt okunurdur: belge, kaynak kod, gezgin, herkese açık uç. Fikri taşıyan sayı için küçük bir ölçüm ya da benzetim serbesttir.
- **Kalite tokenden önce gelir.** Tur sınırı yoktur; kullanıcı bütçe verdiyse o geçerlidir.
- **Zayıf fikri parlatma.** Eşiğe gelen yoksa bunu söyle (bölüm 7).

## 2. Değerlendirme biçimi

`durum.md`'ye karar vereni, neyi okuyup denediğini, ölçüt ağırlıklarını, yapay zekânın rolünü ve süreyi kaynaklarıyla yaz. Bilinmeyen "bilinmiyor" kalır. **Üretimden önce** canlı kanallar için `hackathon` bölüm 3'ü uygula, açılış yayınını ve soru-cevabı incele. Kayıt altyazısızsa ilk durakta ses indirme izni iste. Düzenleyicinin ne istediğini, neden bıktığını ve ne beklemediğini kısa alıntıyla yaz. Değer teslim biçiminde görünür olsun (klonlayana tek komut, video izleyene ilk 30 saniye).

## 3. Harita ve alan

### İlk soru: para nerede dönüyor

**Bu ağda para en çok nerede dönüyor, kim kime, neden gönderiyor?** Platform etkinliğinde cevaptan önce kullanıcı tablosu kurulmaz.

- **Tek göstergeyle hüküm verme.** Aynı dönem için üçü yan yana: taşınan değer, ayrı gönderen ve alan, yoğunlaşma (en büyük birkaç hesap ve çift çıkınca ne kalıyor; ortanca tutar). Botlar adedi, dev aktarımlar toplamı şişirir. Hesap sayısı kişi sayısı değildir.
- Botları, iç aktarımları ve teşvikli hareketi ayır. İşleri taşınan değere göre sırala.
- Hacim talebi kanıtlamaz. Her büyük akışta kim takılıyor, bugün nasıl çözüyor, bedeli ne?
- Cevap organizatörün ya da kullanıcının bildiğiyle çelişiyorsa ölçümü yeniden sına.
- **Yeni varlık × eski yapıtaşı.** En hızlı büyüyen varlık ya da kullanıcı grubu için takas, teminatlı borç, kaldıraç, likidite ve getiriyi tek tek ara. Ürünü açıp her hücreye "var", "yok" ya da "doğrulanmadı" yaz. Kelime eşleşmesi yetmez. Boş hücre ("yok") bir üretim yoludur.
- Para dışı etkinlikte aynı soru kullanım süresi ve tekrar eden davranışla sorulur.

### Kaldıraç haritası

`pano/kaldirac.md` iki tablodur. **Yetenek** tablosuna ölçümü, o yetenekte en güçlü rakibi ve yalnız burada birleşen yetenekleri yaz. Rakibi doğrulamadan "yalnız burada" deme. **Kullanıcı** tablosunda bugünkü işleri hacme göre sırala. Her işte gerçek grubun adını, takıldığı yeri, ölçülen bedeli ve kaynağı yaz. Mekanizmayı yazmadan önce aynı akışta karşı tarafın ne kadar ödediğini ölç. Kullanıcının ve paranın burada olması da geçerli bir başlangıçtır. Eksik satır "bilinmiyor" kalır, üretim sürer.

### Emsal

Aynı düzenleyicinin ve benzer konudaki baskıların ödüllülerini tarihli örnek diye oku: ne yapmışlar, tek cümleleri ne, jüri neyi övmüş. Sonucu bulunamayan proje ödülsüz sayılmaz. Başka konudaki bir yarışmanın kazananı ölçüt olmaz. Emsalden tür yasağı çıkarılmaz.

### Güncel etkinlik taraması

Üretimden önce bu baskının teslimlerini, açık depoları, duyuruları ve düzenleyicinin etkinlik ve açılış gönderilerinin yanıt dizilerini tara. Kalabalık yönleri, her demo videosunu ve bağlantısını `pano/rakipler-guncel.md`'ye yaz. Açık depo resmî teslim sayılmaz.

### Etkinliğin ölçütleri

Üretimden önce `pano/olcutler.md`'ye 3–5 ölçütü önem sırasıyla ve kaynağıyla yaz. Resmî ölçütler ve ağırlıkları her zaman geçerlidir. Platform etkinliğinde platformu da ölç. Yetenek işin kalbinde mi, sahnede görünüyor mu, en iyi rakipte neden yok? Etkinliğin istemediğini ekleme.

## 4. Üretim

**Üreticiler.** Kayra ve hazırsa öbür modeller ayrı ayrı yazar (`${CLAUDE_PLUGIN_ROOT}/skills/surec/ikinci-model.md` bölüm 3).

İlk turda en az 12 farklı fikir; tek model varsa Kayra iki kez, taze çağrılır. **Brifing ortaktır, başlangıç yolu ayrıdır.** Biri **kullanılmayan yetenek × gerçek kullanıcı** birleşiminden, biri bugün o işi yapan gerçek gruptan ya da haritadaki boş hücreden, varsa üçüncüsü en cesur birleşimden başlar. Birine "beğeni defteri sana verilmedi, arama" yaz. Aynı modelin ikinci çağrısı ilkini bekler, tek cümlelik listesini "aynı kullanıcıya aynı işi yazma" notuyla alır.

**Brifing.** Değerlendirme biçimi, ölçütler, harita, kalabalık yönler, `pano/dort-tablo.md` (`hackathon` bölüm 2.1), takımın şartları ve artıları, beğeni defteri (biri hariç), taşınan dersler (`durum.md`) ve tur dersleri. Tepkiyi fikriyle aynen aktar, yorumu ayır. Yalnız açıkça reddedilen tür kapanır. Ölçü türü daraltıyorsa yaz ve takıma söyle. Her turda en az üç ayrı ürün türü olsun, dağılımı yaz.

**Kart.** Kim kullanır, ne yapar, ne kazanır? Tek sahneyi, "Ürün türü" ve "Kim ister" satırlarını (`kartlar.md`), ilk gün gereken kişi sayısını, MVP'yi, yol haritasını, fikri taşıyan sayıyı, en büyük açığı ve önerilen takımı yaz.
- Bugün kim, nasıl yapıyor, bedeli ne? Gerçek grubu adıyla ve kaynağıyla yaz. En güçlü rakip zincirde veya zincirsiz ne kaybolur (açık konuda en iyi çözümde ne eksik)?
- Karşı taraf uygulama indirmek ya da hesap açmak zorunda mı? Değeri nasıl alır, para doğrudan bankasına ya da eline geçer mi? Paralıysa cüzdansız, parasız ilk denemeyi yaz.
- Kullanıcı ürünü neden paylaşır, hangi alışkanlığıyla yayar? Oyunda önce buna nasıl uyacağına bak.

- **Fikir büyük, MVP küçük.** MVP en çarpıcı anı gerçekten çalıştıran en küçük tam akıştır, bir iki kişiyle ya da hazır hesaplarla yürür. Kalabalık isteyen eşik yol haritasına yazılır.
- **Süre ve takım büyüklüğü elemez, sırayı düşürmez;** itirazda ve sorguda da gerekçe olmaz.

**Kullanıcı iç turlara girmez.** Üretim, itiraz ve onarım beklemeden döner. Soyut tercih sorma, cevapsız soruya cevap uydurma.

**Yeni tur beğenilenden başlar.** Brifingin başına takımın beğendiği anı kendi sözüyle, altına bugün o işi yapan gerçek grupları adıyla yaz; üreticiler varyant modunda çalışır. Beğenilen yoksa atlanan kullanıcıya bak, haritayı düzelt. İki tur üst üste eşiğe gelen yoksa üretimi durdur ve araştırmanın ilk sorusuna dön.

## 5. Ölçü, defter ve kapılar

**Takımın ölçüsü** `durum.md`'dedir. Takımın açıkça şart dediği `şart`tır, eler. Gerisi `artı`dır, öne geçirir; fikre zorla eklenip onu karıştırıyorsa sayılmaz. Mergen'in çıkardığı yorum ya da ders şart olamaz. Takımın reddettiği şart etkinliğin istediğiyle çelişiyorsa bir kez söylenir. Ürünle bütünleşen tatlı detay (maskot, karakter) her türde `artı`dır, elemez; ciddiyeti bozuyorsa sayılmaz.

**Beğeni defteri** için `surec` bölüm 8'deki "Her bilgi tek yerde" tablosunu izle. İlk açılışta haber ver. Defterin yanında `zevk-ozeti.md` varsa brifinge yalnız özet girer; ham deftere ret gerekçesi aramak için bakılır. Özet elemez; yoksa ve defter büyükse çıkarmayı öner. Yeni tepkileri körlemesine ham defter kadar tutturmayan özet kullanılmaz. Yalnız takımın sözünü, ilgili fikri, hükmü ve nedeni yaz. Havuza ve depoya girmez. Adı değişse de işleyiş defterdeki bir `reddetti` kaydıyla aynıysa ret nedeni sürüyor mu bak. Sürüyorsa tasarımı değiştirerek gidermeyi dene; olmazsa karta "defterdeki ret: satır N" yaz ve sunumda söyle. Başka etkinlikteki ret tek başına elemez.

**Kullanıcı kanıtı.** Üreteni, kullananı ve ödeyeni ayır. Bugünkü işi ve bedelini kaynağıyla yaz. Teşviki müşteri geliri sayma. Şirket onayı gerekiyorsa onsuz çalışan sürümü ara.

**Kapılar.** Erken aşamada yalnız kesin engel eler, gerekçe `pano/kapilar.md`'ye yazılır:

1. Etkinlik kuralına aykırı.
2. Takımın şartına aykırı; tek tasarım değişikliğiyle uydurulamıyor.
3. Değer teslim biçiminde hiç gösterilemiyor; simülasyon, sahte hesap ve ağ kopyası yolu da arandı.
4. Taşıyıcı iddia kaynağıyla yanlış çıktı. "Yapılamaz" da kaynak ister. Fikir olaya ya da talebe dayanıyorsa kaç kez görüldüğünü, kaç kişi ya da işlemi etkilediğini ve kaçında işe yarayacağını sayıyla yaz. Sayıyla işleyen mekanizmanın kısa hesabını kayda ekle. Kanıt veya sayı eksikse iddiayı varsayım say ve **araştır**.

Tek bir yetenekle kurulan bağ yeterli olabilir. Belirli bir yeteneğin eksikliği ya da takımın eski projesine benzerlik tek başına elemez. Benzerliği karta not et, zayıf platform bağını güçlendirme yolu ara. Ayrılanı nedeni ve dönüş koşuluyla `pano/aileler.md`'ye yaz. Aileyi yalnız kanıtlanmış ortak kusur kapatır.

## 6. İtiraz, onarım ve birinci sıra

1. **İtiraz.** Fikri yazmamış taze bir okur, `juri` bölüm 3'teki sorularla her fikrin en önemli açığını ve en küçük onarımını yazar.
2. **Önce onar, sonra ele.** Protokol ve `bozar` tanımı `juri` bölüm 3'tedir; yalnız `bozar` onarım ister (kayıtta `acik: true`), ötekiler karta yazılır. Onarım fikri uzattıysa Yabancı'ya ilk tek cümlelik hâlini de okut; daha iyi anladıysa onarımı sadeleştir. İyi mekanizmanın sayısı tutmuyorsa mekanizma değil sayı değiştirilir.
3. **Yabancı.** Fikri bilmeyen okur tek cümle, tek sahne ve bir kullanım turunu okur. "Anlamadığım" ve "metinde yok" satırları listeden önce kartta cevaplanır; cevabı olmayan, kartta açık soru diye kalır. "İstemem" de "denerim" de ne eler ne sıralar.
4. **Benzer.** Yankı son 12 ayda aynı kullanıcıya aynı işi yapan ürünleri adıyla arar. Öne çıkan adaylar aynı derinlikte taranır ve seçimden hemen önce tazelenir (`pano/rakipler-tazeleme.md`).
   - "Başka zincirde ya da başka varlıkta var, bu varlık ya da bu ağ için yok" durumunu "aynısı var" etiketinden ayır. Kartta `artı` say, sırayı düşürme.
5. **Ölçüt okuması.** Bağımsız okur öne çıkanlara ölçüt başına `güçlü`, `orta`, `zayıf` ve tek cümle kanıt yazar. Toplama, öngörü diye sunma. Her öğrenme turunun sonunda varsa takımın eski güçlü projelerini yeni kartlara karıştırıp ayrı okut (`juri`, Kör kıyas). Yeni fikirlerden hiçbiri o düzeye çıkmıyorsa ortak eksiği sonraki turun brifingine tur dersi olarak yaz; `olcutler.md`'ye girmez, ne eler ne sırayı düşürür. Etkinlik türünü yalnız düzenleyicinin ölçütleri ve geçmiş kürsüsü belirler. Oyun, tüketici ya da topluluk ağırlıklıysa "oynayan kişi" okurunu ekle (ilk 30 saniyede ne hissettim, tekrar oynar mıydım, arkadaşıma gösterir miydim); finans, altyapı ya da kurumsal etkinlikte ekleme.
   - Tur sonunda `juri`deki okur ve ortalama sıra kuralını uygula.
   - Okura etkinliğin yazılı ölçütlerini ve jürinin geçmiş kürsüsünü ayrı ayrı ver. Ayrışıyorlarsa farkı okura açıkça söyle.
6. **Katılma eşiği.** İlk üçe girecek her fikir beş soruyu kanıtla geçer:
   - Takımın en sevdiği projelerin yanında durur mu, yoksa "fena değil" mi?
   - Bu etkinliğin en ağır ölçütlerinde güçlü mü, geçmiş kazananların sahnesi yanında sönük kalıyor mu?
   - Alan dışından biri tek cümleden anlıyor mu, açık sorusu kaldı mı?
   - Kullanıcı bugün orada mı ve bunu neden isteyerek açar? Oynayan kişi okuru eklendiyse yanıtlarını burada kanıt say; sıralama puanı değildir.
   - **Fikri taşıyan sayı ne, ölçüldü mü?** Bırakma koşulu ölçümden önce yazılır. Ölçülmeden birinci sıraya konmaz; seçimden önce ölçülemiyorsa "araştırmada" diye ve nedeniyle gösterilir.

**Kapı denetimi.** Listeden önce, sunulacak fikirlerin bütün turlarıyla birlikte `node "${CLAUDE_PLUGIN_ROOT}/skills/fikir/kapi.mjs" <oturum klasörü> <tur> [<tur>…]`. Çıkış 0 değilse eksik adımı yap ya da `"atlandi": "<neden>"` yaz; atlananlar listenin başında söylenir. Node yoksa aynı liste elle denetlenir.

## 7. Sunum, devam ve kapanış

**Sıralı liste.** Etkinliğin ne istediğini ve karar vereni üç cümlede anlat. Geçenlerin hepsini sırala (genellikle 5–10), en çok üçünü gerekçesi ve eşikteki açığıyla işaretle. İşaretliler dahil aynı ürün türünden en çok iki kart göster, fazlasını tek satırla listele. Her kartta kim kullanır, ne yapar, ne kazanır, neden kazanabilir, en güçlü itiraz, taşıyan sayı, ölçüt tablosu ve en yakın rakip bulunur. Jüri "şuna bakın" der mi? Hayırsa karta "savunulabilir ama heyecansız" notu düş, eleme.

Hareketi veya oyunu üç dört karede çiz. İşaretli oyunda bir oturumu adım adım yaz (oyuncu ne görür, ne yapar). "Bu kural olmasa ne olurdu?" sorusunu yanıtla.

**Ayrılanlardan en çarpıcı beş:** tek cümle ve düşme nedeni; "önerim değil, görmeni istedim". Takım birini geri isterse onarılıp aynı denetimlerden geçer. Kural ihlali ve takımın açıkça reddettiği tür girmez.

**Eşiğe gelen yoksa** "bu turda o seviyede fikir yok" de, en yakın adayı eksiğiyle göster, yeni yön öner. Turlar yeni bilgi getirmiyorsa katılmamayı öner.

"Hangisini derinleştirelim, neden? Hiçbiri de olabilir." Cevabı `surec` bölüm 8'deki tabloya göre kaydet. Hiçbiri yeni turdur. **Olumlu tepki seçim sayılmaz.** Kullanıcı okurken ya da gerekçe yazarken bekle. Açık seçimle derin analize (`derin`) başla, yalnız kullanıcı istemezse atla. Sonra eşiği yeniden oku, tutmuyorsa kod yazma. Kör denemede sonuçları, hedef galeriyi ve güncel taramayı ancak bu aşamadan sonra onayla aç. O zamana dek `guncelTarama` "kör deneme" diye atlanır.

## 8. Dosyalar

`pano/`: `dort-tablo.md`, `olcutler.md`, `kaldirac.md`, `rakipler-guncel.md`, `rakipler-tazeleme.md`, `kapilar.md`, `aileler.md`, `ders-defteri.md`, `model-izi.md`, `tur<N>.json`; kökte `fikirler.md`, `sunum.md`, `durum.md`. Tur kaydının örneği ve alanları `kapi.mjs` başındadır.
