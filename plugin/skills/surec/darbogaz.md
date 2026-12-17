# Darboğaz defteri

Amaç: kullanıcının her hackathonda en çok nerede uğraştığını ölçmek ve bir sonrakinde o işi kolaylaştırmak. Kolaylaştırmak, kullanıcının iyi yaptığı işi daha düşük kaliteyle devralmak değildir: ya onun kalitesinde yapılır ya da onunla birlikte yürütülür.

## Nerede durur

Üyenin kendi bilgisayarında, etkinlikler arasında kalıcı tek dosya: `~/.mergen/darbogaz-defteri.md`. Üyenin ikinci beyni varsa ve genel talimatında yolu yazıyorsa orası. Kişiseldir: havuza, depoya ve geliştirme notuna girmez. Üye hafıza istemiyorsa tutulmaz.

## Ne zaman dolar

- **Hazırlık sürerken:** kullanıcı aynı konuda ikinci kez düzeltme isteyince `durum.md`'nin `Darboğazlar` bölümüne tek satır: `konu | kaçıncı tur | ne istedi`. Bölüm yoksa açılır. Metin kısa ve kendi cümlenle; ham sohbet yazılmaz.
- **Etkinlik bitince:** `sonuc` bu satırları ve süre ölçümünü deftere yeni bir sütun olarak işler.

## Ölçüm

Aşamalar: bulma ve kurallar, fikir, tasarım kararı, kod, arayüz ve görsel, deneme, yazı, video ve slayt, teslim, araç ve kota, sunum.

Her aşama için: kullanıcı ileti sayısı, aynı konuda tekrar sayısı, yaklaşık etkin süre. Süre ve sıra üyenin yerel sohbet kaydından, yalnız bu etkinliğin sohbetleri süzülerek sayılır (aynı çalışma klasöründe başka hackathonlar da yürüyebilir):

`node "${CLAUDE_PLUGIN_ROOT}/skills/sonuc/sure.mjs" <çalışma-klasörü> --oturum <durum.md'deki Sohbetler> [--metin]`

`Sohbetler:` satırı yoksa ya da eksikse `--baslangic <durum.md'deki Başlangıç> --bitis <sonuç günü>` kullanılır ve aynı günlerde başka etkinlik yürüdüyse süre sütununa "karışık olabilir" notu düşülür. Betik yalnız kullanıcı iletilerini sayar (araç sonucu, görev bildirimi ve alt ajan iletisi sayılmaz); her satırda önceki iletiden bu yana geçen dakika durur, 15 dakikadan uzun ara 5 dakika sayılır. İletileri aşamalara ayırmak için `--metin` ile metni yalnız bu ekranda okursun (süzgeçsiz çalışmaz); metin deftere ya da dosyaya yazılmaz, cevabında alıntılanmaz; yalnız aşama sayımı yazılır. Kayıt bulunamazsa ya da oturum Codex'teyse süre sütununa `ölçülemedi` yazılır, tahmin yazılmaz.

## İş bölümü

Her tekrar eden konu üç sınıftan birindedir:

- **Mergen yapar:** kullanıcı sonucu art arda iki etkinlikte düzeltmeden kabul etti ya da kural açık ve kontrol edilebilir.
- **Birlikte:** Mergen seçenek ya da taslak getirir, kararı kullanıcı verir.
- **Kullanıcıda kalır:** onun müdahalesinin işi iyileştirdiği yer. Mergen yalnız daha iyi malzeme getirir.

Yeni konu `birlikte` başlar. Kullanıcı Mergen'in devraldığı bir işi düzeltirse konu bir basamak geri gider. Basamak yalnız kullanıcının kabulüyle ilerler, Mergen'in kendi kanaatiyle değil.

## Defterin biçimi

`| aşama | konu | sınıf | <etkinlik-1> | <etkinlik-2> | … |` — hücre: `ileti / tekrar / dk`. Altında etkinlik başına üç satırlık not.

## Kıyas ve öneri

Etkinlik bitince yeni sütun öncekilerin yanına eklenir ve kullanıcıya üç cümle söylenir: ne iyileşti, ne aynı kaldı, ne kötüleşti. Ardından bir sonraki hackathonda en çok zaman kazandıracak en fazla üç değişiklik önerilir. Yöntemi ilgilendiren, kişisel olmayan öneri `dev_note_add` ile gider; kişisel tercih defterde kalır.

## Oturum başında

Yeni hackathon oturumu açılırken defter okunur ve en çok üç satır söylenir: "Geçen sefer en çok şurada uğraşmıştın; bu sefer şunu ben hazırlıyorum." Yalnız `Mergen yapar` ya da `birlikte` sınıfındaki konular için söz verilir.
