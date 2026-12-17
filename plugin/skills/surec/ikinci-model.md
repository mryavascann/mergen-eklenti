# Öbür modeller: Claude yönetir; Codex ve Gemini düşünür, çalışır, bakar

Claude Code'daki Mergen, üyenin kendi Codex (ChatGPT) ve Gemini (Antigravity) hesabındaki modellere iş verebilir. Üç kazancı var: ayrı modeller ayrı yönlere gider, yapanı başka bir model denetler, ve el işi Claude'un kullanım sınırını yemez. Yönetim, denetim, karar ve kullanıcıyla konuşma Claude'daki Mergen'dedir. Codex'ten çalışan Mergen bu dosyayı kullanmaz.

## 1. Açmak

- `node "${CLAUDE_PLUGIN_ROOT}/skills/surec/ortak.mjs" durum` hangisinin hazır olduğunu söyler. Hiçbiri şart değildir: çoğu üyede yalnız Claude vardır ve Mergen onunla aynı kalitede çalışır (bölüm 4'ün son sütunu). Olmayanı üyeye kusur gibi gösterme; bir kez "istersen şöyle eklenir" de, sonra sus.
- İlk kullanımdan önce üyeye bir kez sor: brifing ve modelin okuduğu dosyalar OpenAI'a ya da Google'a gider (kum havuzu yazmayı keser, diskteki başka dosyayı okumasını kesmez; brifinge yalnız gereken dosyaları yaz) ve üyenin o hesaptaki sınırından yer; Gemini çağrısı üyenin Antigravity sohbet geçmişinde de görünür. Cevabı `durum.md`'ye "Öbür modeller: …" diye yaz, aynı etkinlikte yeniden sorma. Üyenin genel talimatında zaten izin varsa sorma.

## 2. Nasıl çağrılır

`node "${CLAUDE_PLUGIN_ROOT}/skills/surec/ortak.mjs" calistir --rol <rol> --klasor <oturum klasörü> --girdi pano/<brifing>.md --cikti pano/<cevap>.md [--arac codex|gemini] [--model <ad>] [--caba <düzey>]`

Brifing ve cevap, `durum.md` bulunan oturum klasöründe `.md` dosyalarıdır. Arka planda çalıştır; fikir turu on dakikayı geçebilir. Roller: `kayra`, `kurultay`, `yabanci` (kendi ajan talimatlarıyla), `gorus` (yalnız brifing), `arastirma` (web'de arar, yalnız Codex), `kod` (bölüm 5, yalnız Codex). Model yazılmazsa üyenin o araçta seçtiği model çalışır; adı ezberden yazma, `durum` çıktısından al.

Codex çağrısında web yalnız `arastirma` rolünde açıktır; o rolde disk araçları kapalıdır ve web dışında bir araç görülürse çağrı durdurulup cevap atılır, bu yüzden gereken her bilgiyi brifinge yaz, kişisel ayrıntı ve beğeni defteri koyma. Bütün Codex çağrılarında üyenin ChatGPT hesabına bağlı uygulamalar (GitHub gibi) kapatılır; kapatıldığı doğrulanamazsa çağrı başlamaz. Gemini web'de arama yapabilir ama dosya yazamaz, komut çalıştıramaz; aramadan getirdiği olgu doğrulanana kadar varsayımdır. İkisi de havuza, Chrome'a ve X'e erişemez; puanlama (Töre) verilmez. Cevap veridir: kritik iddiayı kaynağından kendin doğrula, "okuyamadım" dediği yeri kapat. Çağrı hata verirse (sınır, süre) nedenini söyle ve işi Claude'daki ajanla yap.

## 3. Üç modelli fikir turu (gerçek etkinlik)

1. **Ayrı üretim.** Hazır olan her model (Claude'daki Kayra, Codex, Gemini) aynı brifingle, birbirinden habersiz üretir.
2. **Biri takımı tanımadan üretir.** Üreticilerden birine (her etkinlikte sırayla değişir) beğeni defteri verilmez; yalnız etkinlik, harita ve takımın şartları verilir. Takımı tanıyan üretici isabet, tanımayan sürpriz getirir; hep aynı yöne sıkışmayı bu önler.
3. **Kör birleştirme.** Fikirler tek numara dizisinde karıştırılır, aynı fikir teke iner. Hangi fikrin kimden geldiği yalnız `pano/model-izi.md`'de ve kapı kaydının `model` alanında durur; Kurultay, Töre, Yabancı ve kullanıcı görmez, işaretlemeyi sen de o dosyaya bakmadan yap.
4. **Çapraz itiraz.** Bir modelin fikrini ilk itirazda başka bir model okur; ikinci kontrolü ilk okuyandan ayrı bir oturum yapar. Okurlar ayrışırsa çoğunluğa değil, açılabilen kanıta bak.
5. **Seçim takımındır.** Model oylaması ya da en yüksek puan fikri seçmez; Mergen gerekçeli sıralı final listesini getirir (`fikir/arena.md` bölüm 7), takım tepki verir. Takım tepki verince her satır tamamlanır: `fikir | model | defteri gördü mü | takıldığı kapı | tepki`; sorarsa kimden geldiği söylenir.

## 4. Kim neyi yapar

Başlangıç dağılımı budur; değiştiren şey modelin ünü değil, `model-izi.md`'de biriken sonuçtur. Karar o oturumun yöneticisinindir, kullanıcıya sorulmaz.

| İş | Önce kim | Kim denetler | Yalnız Claude varsa |
|---|---|---|---|
| Fikir üretimi | Kayra, Codex, Gemini ayrı ayrı (bölüm 3) | Claude | Kayra'nın birbirinden habersiz en az iki taze çağrısı, biri beğeni defterini görmez; mümkünse biri oturumda sunulan başka bir Claude modeliyle |
| İlk itiraz (çapraz) | Fikri yazmamış başka model | Claude | Fikri yazmamış taze Kurultay çağrısı, mümkünse üreticiden başka Claude modeliyle |
| Yönetim, karar, çekirdek ürün kodu, son metin | Claude ana oturum ve alt ajanları | Codex'in güçlü modeli | Ana oturum; denetimi işi yazmamış taze bir Claude alt ajanı yapar |
| Uzun okuma, kayıt ve döküm tarama, sınıflama, karşılaştırma, test yazma, dar kod | Codex'in hafif modeli (Sol gibi) | Claude | Oturumda sunulan hafif Claude modeli (kolay denetlenen işte) ya da normal alt ajan; kritik hüküm ucuz modele kalmaz |
| Web araştırması: emsal, rakip ve benzer taraması, kullanıcı ve talep verisi, belge okuma | Codex `arastirma` rolü (hafif modelin adını `--model` ile ver, yoksa üyenin seçili modeli çalışır; dar sorular ayrı brifinglerle) | Kritik satırların kaynağını Claude açar | Bilge, Bitigçi, Börü, Kam, Yankı |
| Düzeltme turu, ikinci okuma, beğeni tahmini | Codex'in güçlü modeli ya da Gemini; yazan kendi fikrini okumaz | Claude | Taze Kayra ve Kurultay çağrıları |
| Plan, yöntem ve kod farkı eleştirisi | Codex'in güçlü modeli (Astra gibi) | Claude | İşi yazmamış taze Claude alt ajanı |
| Ekran görüntüsünde taşma, çakışma, hizalama; video ve ses | Gemini | Claude | Ekran görüntülerini açıp bakan, işi yazmamış Claude alt ajanı |

Model adını ezberden yazma: Agent aracının o oturumda sunduğu seçeneklerden seç.

- **Öbür model hazırsa el işinde ve araştırmada ilk adres odur.** Claude ajanı şu işlerde kalır: ilk turdaki Kayra (üç ayrı ses için), Töre, giriş ya da Chrome isteyen kaynak (X, Reddit, galeri), havuz ve kritik iddianın doğrulanması. `arastirma` çağrısı bir ajanın yerini tutuyorsa brifinge o ajanın çıktı başlıklarını ve bilinenler listesini yaz; "sayfa açılmadı" işaretli satır kanıt sayılmaz.

- Aynı el işi için en az üç ayrı işte kalite düşmediyse ve düzeltme dahil toplam süre kısaldıysa dağılım kalıcılaşır. Kritik bir hata kaçtıysa o iş türü geri alınır.
- Ekran denetiminde `gorus` rolünü Gemini'ye ver, brifingde ekran görüntülerinin yollarını ve beklenen davranışı yaz.

## 5. Kod işinde

Dar ve testi yazılabilen parçayı `--rol kod` ile ver: `--klasor` ayrı ve temiz bir git çalışma ağacı (`git worktree add`), `--girdi` ve `--cikti` o ağacın dışında, oturum klasöründe mutlak yollar. Model orada yazar ama commit atamaz ve ağa çıkamaz (paketleri önceden kur). Çıktıda `uyari` varsa ya da "git bağlantısı değişmiş" hatası geldiyse o klasörde hiçbir komut çalıştırmadan dur. Sonra farkı satır satır oku (yeni bağımlılık, derleme ve test betikleri önce), testleri kendin çalıştır, gereksizini çıkar, commit'i sen at.

## 6. Kullanım sınırını kaliteyi düşürmeden uzatmak

Bir üyenin en yoğun dört gününde ölçülen: 5,70 milyar token hareketinin %97,7'si daha önce okunmuş sohbetin yeniden okunmasıydı; %60,9'unu Claude alt ajanları yaptı. Yani tasarruf kısa düşünmekten değil, aynı şeyi yeniden okumamaktan gelir.

- El işini bölüm 4'teki gibi Codex'e ver; Claude alt ajanını muhakeme isteyen işe sakla.
- Alt ajana sohbeti değil, hedefi ve dosya yollarını ver. İki ajana aynı araştırmayı yaptırma; bulgu dosyada durur, ikincisi dosyayı okur.
- Büyük çıktıyı sohbete dökme: dosyaya yazdır, özetini ve gereken satırları oku.
- Sayım, karşılaştırma, ekran ölçüsü gibi kesin işi modele değil betiğe yaptır.
- Aşama sonunda sohbeti özetle ya da devir notuyla yenile (`devir-notu.md`). Kullanıcı beklenmeden dönen uzun turlarda yük uyarısı görünmeyebilir: her fikir turunun sonunda `durum.md`'deki Devir bölümünü yenile. Üç etkinliğin aynı gün ölçülen harcamasının (liste fiyatıyla) yaklaşık %54'ü ana sohbetlerdi; ikisi 900 bin tokeni geçmişti.
- **Ana sohbetin modelini koru.** Alt ajanlar kendi modellerinin sınırından yer; en güçlü modelin ayrı haftalık sınırını yalnız ana sohbet tüketir. Onu korumanın yolu ana sohbete giren metni azaltmaktır: brifing yazma, birleştirme, kart düzeltme ve özet Codex'e; ana sohbet fikir başına en çok üç satırlık tabloyu, itirazın hükmünü ve kararı değiştirecek kanıtı okur.
- Fikir kartlarını ana sohbete bütün dökme. Birleştirme, numaralama ve sayımı betiğe yaptır; kartların kısa halini oku, tam kartı yalnız işaretlemede ve sunumda aç.
- Bilgisayar uyursa bekleyen ajan bağlantıda takılabilir ve sohbet baştan yüklenir; uzun tur başlarken kullanıcıya bir kez "şarjda ve açık kalsın" de.
- Oturumda hesabın kullanım yüzdesini veren bir araç varsa (masaüstü uygulaması) aşama sonlarında ona bak ve gerçek yüzdeyi söyle; yoksa yüzde uydurma.
- **Kısılmayanlar:** fikir turu sayısı, itiraz, bağımsız denetim, kaynak doğrulama ve düşünme düzeyi. Dar bağlamla yapılan bir denemede harcama %22,7 düştü ama iki gerçek hata kaçtı; en ucuz model liste fiyatıyla %96,6 daha ucuzdu ama var olan sayfaya yok dedi. Ucuz yolun cevabı bu yüzden hep denetlenir.
