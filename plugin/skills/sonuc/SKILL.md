---
name: sonuc
description: Hackathon bittikten sonra sonucu ve dersleri kolektif havuza geri yazar. Derece, jüri yorumları, ne iyi ne kötü gitti; bitmiş projenin sekiz boyutlu karne puanı (kulüp karnesi); oturumda doğan itirazlar ve dersler kart taslağı olarak; kullanılan havuz kartlarının bildirilmesi. Kullanıcı "hackathon bitti", "sonuç geldi", "kazandık/kaybettik" dediğinde kendiliğinden kullan.
argument-hint: "[etkinlik kısa adı]"
---

# /mergen:sonuc

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`, `${CLAUDE_PLUGIN_ROOT}/skills/tecrube-karti/SKILL.md`, `${CLAUDE_PLUGIN_ROOT}/skills/puanlama/SKILL.md` (bölüm 2).

Etkinlik: $ARGUMENTS (boşsa `mergen/` altındaki en son oturum; emin değilsen sor).

## 1. Sonucu topla

`durum.md`'yi ve çalışma dosyasını oku. Derece ne olursa olsun bilinenleri belirtip eksikleri tek mesajda sor.

- Derece veya elenme aşaması, kazananlar ve ne yaptıkları (birer satır)
- Jüri ne dedi: sorular, övgüler, eleştiriler; mümkünse kelimesi kelimesine ve kimden
- Ne iyi gitti, ne kötü gitti (ekibin kendi gözünden)
- Bitmiş projenin repo ve demo linki

**Jüriden geri bildirim.** Derece ne olursa olsun geri bildirimin kimden, hangi resmî kanaldan (organizatör e-postası, Discord, etkinlik formu) istenebileceğini etkinlik sayfasından bul ve kısa, kibar bir mesaj taslağı yaz: iki ya da üç somut soru (hangi ölçütte nerede kaldık, ne eksik göründü, sunumda ne anlaşılmadı), itiraz değil öğrenme dili. Taslağı üyeye göster; göndermek üyenin işidir. Cevap gelirse söylenen söz aynen `judge_note` taslağı olur (bölüm 5).

## 2. Kulüp karnesi kaydı

Bitmiş projeyi sekiz boyutta değerlendir: **Töre**'yi (`mergen:tore`) karne modunda çağır; brifinge repo/README/demo linklerini, jüri yorumlarını, dereceyi, Mergen'in etkinlik öncesi tahmin ettiği puanları ve karnenin önceki kayıtlarını (`scorecard_get`) ver. Töre bitmiş proje için `Boyut | Puan | Tek cümlelik gerekçe` tablosu çıkarır; ton `puanlama` skill'indeki ilk karne kaydıyla aynı.

Kullanıcıya `puanlama` bölüm 2'deki "Karne sunumu" kuralıyla göster: tablonun üstünde sabit açıklama cümlesi ("karne gerçek kullanıma hazırlığı ölçer, jüri puanını tahmin etmez") ve "bu etkinliğin ölçütlerinde karşılığı var mı" sütunu. İtirazlarını al.

## 3. Tahmin ile gerçeği karşılaştır

**Etkinlik sonu dersi.** Sonuç açıklanınca bu etkinlikte kullanıcıya sunulan sıralı listeyi ve derin analiz tahminini gerçek kürsüyle karşılaştır. Eksik tahmini sonradan üretme. “Neyi bildik, neyi kaçırdık, neden?” yanıtını en çok 8 satırda `durum.md` içindeki "Sonuç" bölümüne, varsa kasaya da yaz (`surec` bölüm 8, tablo).
Genel dersi kişisel ayrıntılardan arındırıp havuz kartı taslağı yap ve yalnız kullanıcı içeriği onaylarsa gönder (bölüm 5–6).

Gerçek etkinlikse (simülasyon değil) `durum.md`'nin "Sonuç" bölümüne **gerçek etkinlik kalibrasyonu** satırı ekle: `tarih | etkinlik | tahmin (puan ve derece aralığı) | gerçek sonuç | sapma yönü`. Derece aralığı teslimden önce yazılmış tarihli satırdan alınır, sonradan düzeltilmez; yazılmamışsa "yazılmamıştı" de. Ölçek ya da ton bu kayıtla yalnız `puanlama` bölüm 8'deki şartla (en az beş gerçek etkinlik, aynı yönde sapma) değişir; tek etkinlik eğilim sayılmaz.

**Taşınan dersleri kapat.** `durum.md`'de "Taşınan dersler" tablosu varsa her satırı `işe yaradı | yanılttı | uygulanmadı | belirsiz` ve bir cümle kanıtla kapat. Üç etkinlikte işe yaramayan ders listeden düşer (nedeniyle "Sonuç"ta kalır); işe yarayan ders kaç etkinlikte doğrulandığıyla güncellenir, kesin kural olmaz. Bu etkinliğin fikir aşaması derslerini (yanlış eleme, taban oranı, jüri okuması) aynı tablo biçiminde "Sonuç"a yaz; sonraki oturum `hackathon` Adım 0'da okur. Bu tablo `durum.md`'nin aynı işi gören eski dağınık ders satırlarının yerini alır: eskileri kısalt, tekrar yazma.

Varsa `puanlar.md`'deki puan ve kazanma ihtimalini sonuçla, Kurultay sorularını jüri sorularıyla kıyasla. Sapmaları, işe yarayan ve yanıltan itiraz ve dersleri `outcome_submit`'in `went_well` / `went_wrong` alanlarında özetle.

Ürün tarafını da say (`${CLAUDE_PLUGIN_ROOT}/skills/surec/urun-denetimi.md` bölüm 4): `dersler.md`'de kullanıcının söylemek zorunda kaldığı düzeltmeler ile Mergen'in kullanıcıdan önce bulduğu kusurlar ayrı sayılır ve "Sonuç" bölümüne yazılır; `doğrulandı` olmayan ders sonraki projeye açık iş olarak kalır.

## 4. Yerel kapanış

Havuza gönderimden ve onaydan önce, üye havuza hiçbir şey göndermese de darboğaz defterini güncelle (`${CLAUDE_PLUGIN_ROOT}/skills/surec/darbogaz.md`): `durum.md`'deki `Darboğazlar` satırları ve `sure.mjs` ölçümü yeni sütun olur; ne iyileşti, ne aynı, ne kötüleşti ve sonraki hackathon için en fazla üç değişiklik.

Sonra yer aç: etkinliğin klasörlerinde (WSL dahil) yeniden kurulabilenleri (`node_modules`, `target`, `.next`, `.venv`, öykünücü) boyutuyla listele, kullanıcı onaylayınca sil. Kaynak, anahtar, kayıt ve `mergen/` kalır; önce itilmemiş commit ve değişiklik var mı bak. Git'in görmediği anahtar da vardır: Solana'da program anahtarı `target/deploy/*-keypair.json` içindedir, önce onu ayır. WSL içinde silinen yer, sanal disk sıkıştırılmadan Windows'a dönmez.

## 5. Kart taslakları

- Jüri yorumları → `judge_note` (adı, rolü ve yalnız söyledikleri).
- Bölüm 3'ün taslağı → `lesson`. Kötü gidenler → `lesson` ya da `veto`.
- İyi gidenler ve kazananların numaraları → `recipe` kartları.
- Platform ve etkinlik tuzakları → `warning` kartları.
- `durum.md`'deki "Oturum itirazları"ndan havuza henüz gönderilmemiş olanlar → `veto` kartları.

`tecrube-karti` biçimindeki taslakları `surec` §9'a göre etiketle ve ajan karnesini `durum.md` içindeki "Sonuç" bölümüne yaz. Her taslağın benzerini `pool_search` ile ara, taslakları kullanıcıya göster ve düzeltmelerini al.

## 6. Gönder

Kullanıcı onaylayınca:

1. `outcome_submit`: etkinlik adı, tarih, platform, fikir başlığı, derece, jüri yorumları, iyi/kötü gidenler, sekiz boyutlu karne puanları ve onaylanan kart taslakları (karantinaya girer).
2. `card_mark_used`: `durum.md`'deki "Kullanılan havuz kartları" listesi, her biri için nerede kullanıldığıyla. Kazandıysanız bağlama "kazanan fikir" yaz.
3. `durum.md`'deki "Sonuç" bölümünü güncelle. Çalışma dosyasına kısa bir "Sonuç ve dersler" bölümü ekle.

Kullanıcıya özet: kaç kart karantinaya girdi, karnenin yeni en zayıf iki boyutu ne (`scorecard_get`), bir sonraki hackathonda dikkat edilecek üç şey.

## Yöntem izi: kural eklemek kadar çıkarmak

Gerçek etkinliğin sonunda, yöntemin ağır adımları için `durum.md`'ye tek tablo: `adım | bu etkinlikte hangi kararı değiştirdi (yoksa "hiçbirini") | yaklaşık süre`. En az üç gerçek etkinlikte hiçbir kararı değiştirmeyen ve vakit alan adım için `dev_note_add` ile "çıkarılsın" önerisi gider; kanıtı bu tablolardır. Güvenlik, gizlilik, onay ve kaynak doğrulama kuralları bu sayıma girmez: onların işi nadiren görünür. Yeni kural önerirken hangi eski kuralın yerine geçtiğini ya da neden yalnız eklenmesi gerektiğini yaz.
