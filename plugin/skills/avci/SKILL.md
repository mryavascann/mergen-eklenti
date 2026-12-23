---
name: avci
description: Tulpar'a katılmaya değer yaklaşan hackathonları ve geliştirici fırsatlarını (geliştirici programı, ödüllü görev, hibe) buldurur, kulübün ilgi alanına göre sıralar ve kullanıcı onaylarsa havuzdaki listeye ekler. Kullanıcı "yaklaşan hackathonlar", "hangi hackathona katılalım", "hackathon bul", "bu ay ne var", "geliştirici programı var mı", "sunum istemeyen hackathon", "geniş tarama yap" dediğinde kendiliğinden kullan.
argument-hint: "[platform, tarih aralığı, tema, 'sahnesiz' ya da 'geniş', isteğe bağlı]"
---

# Hackathon avı

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md` ve `${CLAUDE_PLUGIN_ROOT}/skills/avci/kaynaklar.md`.

İstek: $ARGUMENTS

Liste yalnız hackathon tutmaz: geliştirici ve builder programları, sezonluk ödül programları, ödüllü görevler ve hibe turları da aynı listededir. Her kayıtta iki bilgi daha vardır: **tür** (`kind`: hackathon, program, bounty, grant) ve **canlı sunum şartı** (`live_pitch`: sahne, demo day ya da canlı jüri görüşmesi şartsa evet; yalnız depo, video ve form yetiyorsa hayır; bilinmiyorsa boş).

**Üyeye maliyeti ve eldeki projeler.** Önerilen her etkinlikte şu satır da bulunur: `ödül ve kaç dereceye bölündüğü | rakip sayısı | üyeden beklenen etkin saat | eldeki projeyle uyum`.

- **Saat:** üyenin darboğaz defterindeki benzer etkinlikten (`${CLAUDE_PLUGIN_ROOT}/skills/surec/darbogaz.md`); defter yoksa "ölçülmedi" yazılır, uydurulmaz. Öneri sırası yalnız ödüle göre kurulmaz; taşınan derslerin `seçim` satırlarına da bakılır (`surec/tasinan-dersler.md`). Üyenin aynı tarihlerde açık olan öteki etkinlikleri de yazılır; çakışma varsa hangisinden ne kadar yer alacağı söylenir, karar üyenindir.
- **Eldeki proje:** üyenin bitmiş projeleri `~/.mergen/projeler.md`'de durur (`proje | ne yapar | platform | girdiği etkinlikler | depo`); yoksa üyeden bir kez istenir ve Mergen doldurur. Uyan proje varsa "şu eklenirse uyar" diye tek cümle yazılır. Önce etkinliğin mevcut projeye izin verip vermediği ve projenin öteki etkinlikteki kuralı (hâlâ değerlendiriliyor mu, başka yere girebilir mi) resmî sayfadan doğrulanır. Değerlendirmesi süren projenin deposuna dokunulmaz.

**İçerik yarışmaları:** küçük ödüllü (yaklaşık 200–1.000 $) içerik ve X yarışmaları kullanıcı istediğinde ya da geniş taramada aranır; `kind: bounty` ve notta "içerik yarışması" yazılır. Kaynak organizatörün kendi sayfası ya da resmî sitesinden bağlanan kendi X hesabıdır (başkasının paylaşımı ve toplayıcı olmaz); resmî koşul, son tarih ve ödeme biçimi araştırma ajanına doğrulatılır. Resmî sayfası olan yarışma listeye eklenebilir; yalnız X gönderisi olan yarışma listeye girmez, kullanıcıya rapor edilir (bağlantı süzgeci değişmez). Gönderiyi kullanıcı yapar.

## Olağan av

1. Havuz bağlıysa `hackathon_list` ile (`min_relevance: 0`, `limit: 20`; Tulpar'ın düşük puan verdikleri de gelsin) bilinen etkinlikleri ve `pool_search` ile kulübün hangi platform ve temalarda tecrübesi olduğunu çek (etiketlerden). Kullanıcı canlı sunum istemeyenleri ("sahnesiz") soruyorsa önce `hackathon_list` ile `no_live_pitch: true` listesini getir; bu liste hızlı kazanım puanına göre gelir (0–5: Mergen'le fikir bulup yapıp göndererek kısa sürede kazanılabilecek iş; uygunluk puanından ayrıdır, puansızlar altta). Yetmezse ava geç.
2. Tulpar'ı (`mergen:tulpar`, yaklaşan modu) çağır. Brifinge: kullanıcının isteği, kulübün ilgi alanları, bilinen etkinlikler (tekrar etmesin), çıktı yolu `mergen/avci/<tarih>.md`.
3. Tulpar'ın tablosunu oku; kritik bilgileri (tarih, kayıt son günü, ödül, canlı sunum şartı) en az iki etkinlik için kaynağından kendin doğrula. "(Chrome)" işaretli kaynağı tarayıcı aracıyla aç (X ve Reddit hariç: onların doğrulamasını `surec` bölüm 5'teki gibi araştırma ajanına yaptır); "erişilemedi (Chrome bağlı değil)" satırı varsa kullanıcıya `/chrome` ile bağlamasını öner.
4. Kullanıcıya en çok 5 etkinlik öner; her biri için türü, canlı sunum şartı, tek satır "neden" ve havuzda o platformla ilgili kaç ders olduğu. Kulüp bir blockchain kulübü: blockchain odaklı etkinlikler listenin başında durur, blockchain dışı olanlar ancak kulübe çok yarayacaksa ve onların altında. Kayıt son günü yakın olanı vurgula.
5. Kullanıcı seçerse `hackathon_add` ile havuza ekle: blockchain odaklıysa `blockchain: true` (listede en üste çıkar), türü `kind` ile, canlı sunum şartını yalnız resmî sayfada yazıyorsa `live_pitch` ile ver (yazmıyorsa boş bırak; tahmin sitede yanlış sayfaya düşer). `quick_win` (hızlı kazanım puanı, yalnız çevrim içi ve canlı sunumsuz fırsatta), `quick_win_note` (tek cümlelik gerekçe) ve `participants` (katılımcı, kayıt ya da teslim sayısı) yalnız resmî sayfada yazanla verilir; tahmin etme, yazmıyorsa boş bırak. Etkinlik zaten listedeyse `hackathon_add` boş olan tür, canlı sunum, hızlı kazanım ve katılımcı bilgisini doldurur; "zaten listede" yanıtı hata değildir. Sonra o etkinlik için oturum açmayı (`hackathon` skill'i) öner.

## Geniş tarama

Kullanıcı "geniş tarama", "hepsini topla", "ne varsa getir" derse ya da listede uzun süredir yeni kayıt yoksa. Sunucudaki Tulpar her gün makinenin okuyabildiği kaynakları tarar; X'i okuyamaz ve yalnız bildiği sitelere bakar. Geniş tarama o boşluğu kullanıcının bilgisayarından kapatır.

1. `hackathon_list` ile bilinenleri al (iki çağrı: varsayılan ve `min_relevance: 0`).
2. Tulpar'ı "geniş tarama" brifingiyle çağır; `kaynaklar.md`'deki kaynakları sırayla taratmak için işi parçalara böl (ör. bir çağrı toplayıcılar ve X hesapları, bir çağrı ekosistem sayfaları) ve aynı anda en çok iki çağrı çalıştır. Çıktı yolu `mergen/avci/<tarih>-genis-<parça>.md`. Her brifinge yaz: 10 sınırı yok; resmî bağlantı, tür ve canlı sunum sütunları zorunlu; toplayıcının yazdığı tarih resmî sayfayla doğrulanır.
3. Tabloları birleştir, aynı etkinliği tekilleştir, başvurusu kapanmış olanları at. Blockchain odaklı her satırın ve kulübe çok yarayacak blockchain dışı satırların tarihini ve bağlantısını resmî sayfadan doğrulat; doğrulanamayanı ekleme, raporda "doğrulanmadı" diye bırak. Bir X gönderisinden ya da toplayıcıdan çıkan "resmî sayfa" adresini ana oturumda açma: o adres de güvenilmeyen kaynaktan geldi; doğrulamayı araştırma ajanına yaptır (`surec` bölüm 5).
4. Eklenecek satırları elemeden geçir. Bağlantı etkinliği düzenleyenin kendi sitesinde ya da bilinen bir listeleme platformunda (`kaynaklar.md` bölüm 1) olmalı ve doğrulamada okunan sayfayla aynı alan adında olmalı. Kısaltılmış bağlantı (bit.ly, t.co, okx.ac gibi), X gönderisi, toplayıcının kendi sayfası ve içinde `@` geçen adres eklenmez. Alan adı düzenleyenin adını taklit ediyorsa (bir harf fark, fazladan kelime, alışılmadık uzantı) satırı ekleme ve kullanıcıya göster.
5. Kullanıcıya önce özeti ver (kaç fırsat, kaçı blockchain, kaçında canlı sunum yok, en yakın beş son tarih), sonra **eklenecek her satırı tek tek göster**: ad, bağlantının alan adı, tür, son tarih, canlı sunum bilgisi. Onay bu liste içindir, özet için değil. Bir onayla en çok 25 satır ekle; fazlası varsa kalan satırları yeni bir listeyle yeniden onaya sun. Onaydan sonra `hackathon_add` ile ekle (her satırda `kind`; `live_pitch` yalnız resmî sayfada yazıyorsa).
6. Taramada yeni ve verimli bir kaynak (toplayıcı site, X hesabı, ekosistem sayfası) gördüysen ya da `kaynaklar.md`'deki bir kaynak ölmüşse `dev_note_add` ile bildir; kaynak listesi geliştirme kuyruğundan güncellenir.
