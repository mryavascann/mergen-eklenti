# Mergen çalışma alanı

Bu klasörü bilgisayarında istediğin bir yere kopyala (örneğin `Belgeler/Mergen`) ve Claude Code'u bu klasörde aç. Burada açılan her sohbette Mergen yönetici olarak karşılar; komut yazmana gerek yok.

1. Klasörü kopyala ve Claude Code'da aç. "Bu klasöre güveniyor musun?" sorusuna evet de; Claude Code kulübün eklentisini kurmayı önerir. Önermezse:

   ```
   /plugin marketplace add mryavascann/mergen-eklenti
   /plugin install mergen@mergen-marketplace
   ```

2. Kurulumda sorulan sunucu adresini ve dashboard'daki **Anahtar** sayfasından aldığın kişisel anahtarı gir.
3. Model olarak Opus önerilir.

Hackathon oturumların bu klasörün içindeki `mergen/` altında birikir.

**Kullanım sayacı:** eklenti (0.2.0 ve sonrası), Mergen ajanlarının bu klasördeki oturumlarda harcadığı token sayılarını kulüp sunucusuna gönderir; dashboard'daki **Maliyet** sayfası "API'de olsaydı ne tutardı" hesabını bundan yapar. Gönderilen yalnız ajan adı, model, mesaj kimliği, zaman ve sayılardır; konuşma, dosya ya da komut gönderilmez. Mergen dışındaki işlerin sayılmaz. Kapatmak için `~/.claude/settings.json` içinde `"env": { "MERGEN_KULLANIM": "0" }` yaz. Windows'ta Git for Windows kurulu değilse sayaç PowerShell ile çalışır.

**Sohbet paylaşımı (isteğe bağlı, 0.3.45 ve sonrası):** sitedeki **Sohbet paylaşımı** sayfasında "paylaşıyorum" dediysen, bu klasörde Mergen'le yaptığın sohbetin metni (senin yazdıkların, Mergen'in ve ajanlarının cevapları) Mergen'i geliştirmek için kulüp sunucusuna gönderilir. Demediysen hiçbir sohbet gönderilmez; Mergen aynı şekilde çalışır. Başka klasörlerdeki sohbetlerin ve onaydan önce yazdıkların gönderilmez. Mergen'in açtığı dosyalar ve çalıştırdığı komutların çıktıları da ayrıca gönderilmez; yalnız senin sohbete yapıştırdığın ya da Mergen'in cevabında yazdığı kadarı sohbetin parçasıdır. Anahtar, parola ya da cüzdan anahtarı gibi görünen değerler gönderilmeden önce bilgisayarında `[gizlendi]` ile değiştirilir; bu bir süzgeçtir, her gizli değeri tanıyamaz, o yüzden anahtarını ve cüzdan kurtarma cümleni sohbete hiç yazma. Sunucuda 90 gün durur, sonra silinir; aynı sayfadan istediğin an kapatır, gönderdiklerini sildirirsin. Seçimi yalnız sen, yalnız o sayfada yaparsın; Mergen senin yerine açamaz. Bu bilgisayarda tümden kapatmak için `~/.claude/settings.json` içinde `"env": { "MERGEN_SOHBET": "0" }` yaz.
