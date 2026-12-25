---
name: juri
description: Mergen'in jüri simülasyonu yöntemi. Jüri persona kartının biçimi, Kurultay protokolü (üç persona, birbirinden habersiz, taze bağlam), sentez ve itiraz kütüphanesine besleme. Kam persona kartı yazarken, Mergen Kurultay toplarken okur.
user-invocable: false
---

# Jüri simülasyonu

Gerçek etkinlikte jüri provası yalnız kullanıcı isterse yapılır. Bağımsız itiraz okuması bölüm 3'tedir.

**Fikri üreten onu değerlendirmez.** Kendi işine iyimser bakar. Değerlendirmeyi bağımsız bir okur yapar.

**Kör kıyas.** Gerçek etkinlikte fikir turunun sonundaki okumada (`fikir/arena.md` bölüm 6) bütün kartları adsız, etiketsiz ve aynı alanlarla yaz.
Kartlara sıra, ödül, takım, depo adı ve commit sayısı girmez.
Kazanan projeler dahil her kartta "var/yok" yerine `fikir/kartlar.md` içindeki üç kanıt satırını ayrı ayrı doldur, kaynağı da adsız yaz.
Kendi fikrimiz için de aynı alanları doldur, iç analiz belgesini kullanma. Sonuç yön göstergesidir. Öngörü diye sunma. Derin analizdeki kürsü kıyası `puanlama` bölüm 10'a bağlıdır; bu kural onu değiştirmez.

Tur sonundaki bu kıyasta en az üç bağımsız okura aynı kartları farklı dizilimlerle ver. Her okur diğerlerinin sonuçlarını görmeden bütün kartları sıralar. Her kartın ortalama sırasını kullan.
Kartlar okura gitmeden ana oturum "Ölçülen" ve "En yakın benzer" satırlarını kaynakla tek tek denetler: hedef ya da kâğıt üstü örnek hesap ölçüm sayılmaz, atlanan en yakın benzer eklenir. Sıra tek bir ölçüm satırına bağlı görünüyorsa o satırı çıkarıp üç okurla yeniden okut; sıra bozuluyorsa sıralamaya güvenme, satırı bütün finalistler için aynı ölçüde doldur.

## 1. Persona kartı

Kam, her karar verici için bir kart yazar. Gerçek kişi bilinmiyorsa karar verenlerin türünden kart yazılır ve "tür personası" diye işaretlenir.

```markdown
### <Ad> · <kurum, rol>
- **Kaynak taraması:** son 6 ayda okunan paylaşım ve yazılar (linkler, tarih)
- **Neyi övüyor:** 2–4 madde, her biri kaynaklı
- **Neyden sıkılmış / neyi eleştiriyor:** 2–4 madde, kaynaklı
- **Geçmişte sunumlara sorduğu sorular:** (Adım 2'de doldurulur) kaynaklı
- **Bakış açısı:** yatırımcı / platform mühendisi / ürün / topluluk / akademik
- **Bu kişiyi ikna eden kanıt türü:** canlı kullanım, kod derinliği, pazar büyüklüğü, ekosisteme katkı...
- **Muhtemel ilk sorusu:** tek cümle
- **Kırmızı çizgisi:** bu kişinin bir fikri anında elemesine yol açacak şey (kaynaklı ya da "çıkarım")
```

Kaynaksız madde "çıkarım" ya da "varsayım" etiketi taşır. Kişi hakkında yalnız kendi herkese açık sözlerinden ve rolünden yola çıkılır; özel hayat ve kişisel veri yazılmaz.

Karar verenler bilinmiyorsa varsayılan üç tür personası kullanılır ve kullanıcıya söylenir:

| Persona | Merceği | Tipik sorusu |
|---|---|---|
| Yatırımcı | Para, büyüme, ekip | "Bunu kim, neden öder? İlk 100 kullanıcı nereden gelir?" |
| Platform mühendisi / DevRel | Platform derinliği, teknik doğruluk | "Bu neden bizim platformda? Rakipte neden olmaz?" |
| Ürün ve kullanıcı jürisi | Sorunun gerçekliği, akılda kalan demo | "Bu sorunu bugün kim, nasıl yaşıyor? Demoda ne hatırlayacağım?" |

Persona kartlarının tek geçerli hali `pano/personalar.md` dosyasıdır. Kam Adım 1'de bu dosyayı oluşturur, Adım 2'de ve jüri açıklanınca aynı dosyayı günceller (eski satırları silmeden, "güncellendi" notuyla). `pano/adim1-kam.md` ve `pano/adim2-kam.md` yalnız araştırma notlarıdır.

## 2. Kurultay protokolü

1. **Persona seçimi:** her fikir için üç persona kullanılır. Kam üçten fazla kart yazdıysa Mergen, kararı en çok etkileyen (baş jüri, ağırlığı yüksek oy) ve birbirinden farklı mercekleri olan üçünü seçer ve hangilerini neden seçtiğini `durum.md`'ye yazar. Bütün fikirler aynı üç personayla sorgulanır. **Kapsam:** seçilen küme her track'in ve her sıralı ödül kolunun alanını en az bir personayla kapsamalıdır. Kaynağı zayıf ama ortak düzenleyici ya da track alanının sahibi olan bir jüri üyesi için de tür personası kurulur (Kam) ve küme onu dışarıda bırakmaz; gerekirse persona sayısı dörde çıkar ve nedeni `durum.md`'ye yazılır.
2. Mergen her persona için ayrı bir Kurultay ajanı (`mergen:kurultay`) çağırır: fikir başına üç çağrı. Üçü paralel çalışır ve **birbirinin cevabını görmez**. Bu, birinin görüşünün diğerlerini sürüklemesini önler. Gerçek etkinlikte işaretli en çok üç fikir aynı persona çağrısında birlikte verilebilir; her fikrin cevabı ayrı yazılır ve persona kendi uzmanlığı dışındaki yargıyı "çıkarım" diye işaretler. Bu durumda aşağıdaki "diğer fikirler verilmez" kuralı yalnız çağrıda olmayan fikirler içindir, seçim isteyen soru da yalnız çağrıdaki fikirler arasında sorulur. Dört persona seçildiyse dördü de çağrılır.
3. Her ajana yalnız şunlar verilir: persona kartı, fikir kartı (kısa kartın bütün satırları: tek cümle, kullanıcı, çekirdek döngü, ne inşa ediyoruz, primitif, tek sahne, demo anı, para ve yayılma, talep sinyali), hackathonun bir paragraflık özeti ve Şema 1 ölçütleri. Sohbet geçmişi, diğer fikirler ve Töre'nin puanları **verilmez**.
4. Her persona şu biçimde cevap verir:

```markdown
## <Persona> → <Fikir adı>
- **İlk izlenim (tek cümle):**
- **Soracağım 3 soru:** (1) ... (2) ... (3) ...
- **"Bunu neden isteyeyim?" cevabı kartta var mı, ikna edici mi:** evet / kısmen / hayır — neden
- **"Para nereden gelir?" cevabı yeterli mi:** evet / kısmen / hayır — neden
- **"X zaten yapıyor" itirazım:** varsa hangi ürün/proje; yoksa "yok"
- **En büyük itirazım:** tek cümle
- **Kararım:** geçer / şüpheli / eler — tek cümle gerekçe
- **Fikri benim gözümde yükseltecek tek değişiklik:**
```

   **Huni aşamasında** (çok fikir yan yana) karar üçlü değil ölçeklidir: persona her fikre 1–5 **güven puanı** verir; ayrıca brifingdeki dört fikir için göreli soru sorulur: "bu dört fikirden finalde ilk 3'e girecek olan hangisi?" (tek ad, tek cümle gerekçe). Seçimde üçlü karar (geçer/şüpheli/eler) ağırlık taşımaz; güven puanları ve göreli seçimler sayılır. İki simülasyonda 12 çağrı da aynı kararı ("şüpheli", "geçer") döndü ve ayırt etmedi; aynı personalar göreli soruyla ayırt etti. Derin analizde ve sunumda üçlü karar kalır.

5. Kurultay'ın cevaplarını Mergen `pano/kurultay-<huni|derin>.md` dosyasına fikir fikir yazar ve sentezler:
   - **Ortak itirazlar** (en az iki personada geçen) fikir kartının "Puanı düşürebilecekler" ve "Zor sorular" satırına girer.
   - Bir persona "eler" dediyse ve itirazı fikir kartında cevapsızsa fikir "jüri riski" işaretlenir.
   - Personaların önerdiği değişiklikler fikir varyantı adayı olarak not edilir. Bir öneri fikre ancak etkinlik şartından, kullanıcının tercihinden ya da araştırma bulgusundan doğuyorsa girer; hangisinden doğduğu yazılır. Persona önerisi tek başına ürün özelliği gerekçesi değildir. Fikri Kayra değiştirir (Mergen'in notuyla), persona değil.
   - Sentez, Töre'nin puanını değiştirmez; yeni bilgi çıkarsa yeniden puanlama kuralları (`puanlama` skill'i) uygulanır.

## 3. İtiraz ön filtresi

**Simülasyonda** Kayra'dan bağımsız Kurultay'ı itiraz modunda çağır. Yalnız kısa kartları ve geçerli itirazları (kart no, başlık, test sorusu, aşama) ver. Kurultay yalnız okur, her fikrin takıldığı itirazları birer cümle gerekçeyle döner. Çıktı yolu verme, sonucu `pano/` altına sen yaz.

- **Aşama süzgeci:** fikir hunisinde yalnız `idea`, `mvp`, `team`, `other` aşamalı itirazlar ve aşaması boş olanlar uygulanır. `demo`, `pitch`, `readme`, `submission`, `judging` aşamalı itirazlar derin analizde (demo akışı, README ilk ekranı, teslim planı) ve vitrin denetiminde uygulanır.
- Kayra takılan fikri düzeltme modunda onarır. Somut tasarım değişikliğini itiraz modunda bir kez daha denetlet. Yine takılırsa "itirazla elendi" listesine al.

**Gerçek etkinlikte** fikri yazmamış taze okur her fikirde en önemli açığı, ürüne etkisini ve en küçük onarımı yazar. Süre itiraz değildir.

1. Platform olmadan, en güçlü rakip zincirde veya sıradan bir sunucuda ne kaybolur? Açık konuda bugünkü en iyi çözümde ne eksik?
2. Kalabalık yokken tek kullanıcı ilk gün ne kazanır?
3. Bugünkü işin para, zaman veya risk olarak bedeli ne?
4. Bu işi bugün kim, nerede yapıyor? Kaynağı ne?
5. Bugünkü çözüme ve en yakın rakibe göre hangi sonuç ölçülebilir biçimde değişir?
6. İddiayı çürütecek en ucuz karşı örnek ne?
7. Kullanıcı, mekanizma, sonuç ve ödeme tutarlı mı?
8. Bu ürün gerçek dünyaya nasıl bağlanır: hangi kurum, kural, lisans ya da kullanıcı yolu? Bu soru ölçüt değildir, elemez. Cevabı karta yaz.

**Ne ayırır, ne sırayı düşürür.** Fikri yalnız `bozar` açığı ayırabilir, o da onarım denendikten sonra. `bozar` iki şartı birlikte ister: açık ürünün ana vaadini bozar **ve** karar veren onu kendi incelemesinde görür. Nasıl incelediğini brifinge yaz (`fikir/arena.md` bölüm 2): çoğu etkinlikte iki dakikalık ilk denemedir; kodu, güvenliği ya da ekonomiyi inceliyorsa orada göreceği de sayılır. Görüleceği belirsizse karta yazılır. Etkinlik kuralını ya da takımın şartını bozan açık, görülmese de `bozar`dır; yanlış çıkan taşıyıcı iddia arena bölüm 5'te elenir. Karar veren derin incelemiyorsa tanışık hesap, usta bot, durgun piyasa ve "tek karar var" `bozar` sayılmaz. Talep kanıtı, gelir, ana vaadi bozmayan ekonomi ayrıntısı ve "başka yerde de kurulur" fikri ayırmaz (`docs/mimari.md` §55): kartın en büyük açığına yazılır. Resmî ölçüt bunu ağırlıkla soruyorsa, örneğin pazar uyumu, fikrin sırası düşer ve listede açıkça söylenir.

Ürünü bozan açığı onar. "Hep şunu yapan kazanır" açığında kural eklemeden önce o davranışı kazanma koşulu yapmayı dene. Her okur yazardan ve diğer okurlardan bağımsızdır. İkinci okur ilk açığı ve düzeltilmiş kartı inceler. Kapandıysa geçer. Yalnız kapanmadıysa başka bir taze çağrı ikinci çözümü dener. Bağımsız üçüncü okur özgün kartı, son kartı ve açığı karşılaştırır. Açık kapandıysa geçer, kapanmadıysa ya da fikir başka bir fikre dönüştüyse ayrılır.
Açığın türü izin veriyorsa birinci onarım ihtiyacı karşılanmayan müşteriyi ya da eksik iş adımını, ikinci onarım fiyat, dağıtım ya da bağlantı avantajını hedefler. İkisi aynı itiraza aynı yoldan cevap vermez.

## 4. İtiraz kütüphanesine besleme

Kurultay'da birden çok fikirde tekrar eden bir itiraz, kulüp için genel bir derstir. Mergen bunu oturum sonunda kullanıcıya **itiraz kartı önerisi** olarak getirir:

- Başlık: itirazın tek cümlelik hali.
- Test sorusu: herhangi bir fikre sorulabilecek evet/hayır sorusu. "Fikir, platform olmadan da aynı şekilde çalışıyor mu?"
- Kanıt: hangi personalar, hangi fikirlerde.

Kullanıcı onaylarsa `card_submit` ile `veto` türünde gönderilir ve karantinaya girer.
