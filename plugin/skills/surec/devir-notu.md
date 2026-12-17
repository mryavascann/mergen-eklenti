# Devir notu: yeni sohbete ya da öbür istemciye geçiş

Kullanıcı yeni sohbete geçmek istediğinde, kullanım sınırı bittiğinde ya da iş öbür istemciye geçtiğinde uygulanır. Sohbet özetlenmeden önce de (elle ya da kendiliğinden) aynı not yazılır: özet, okunmuş yöntem dosyalarını ve ayrıntılı kararları düşürür, dosyadaki not düşmez. Amaç: yeni sohbet kullanıcıya hiçbir şeyi yeniden anlattırmasın ve hiçbir adımı atlamasın.

1. **Uygun nokta.** Çalışan ajan ya da yarım dosya yazımı varken geçme; önce onları bitir ya da durumlarını nota yaz. Aşama sonu (bir durak, bitmiş bir tur) en iyi yerdir.
2. **Notu yaz.** Hackathon oturumunda `durum.md`'nin en üstüne `## Devir` bölümü; başka işte çalışma klasöründe `devir.md`. Bölüm varsa yenile, altına yenisini ekleme. Yalnız şunlar, her biri dosya yoluyla:
   - **Nerede kaldık:** aşama, biten son adım ve kanıt dosyası, sıradaki tek adım.
   - **Kararlar:** kullanıcının verdiği kararlar ve reddettikleri, kendi sözüyle ve nedeniyle.
   - **Kalan aşamalar:** yöntemin sırasıyla, sona kadar (seçimden sonra derin analiz gibi). Bir aşama bilerek çıkarılıyorsa adı ve kimin kararı olduğu yazılır; notta adı geçmeyen aşama çıkarılmış sayılmaz. Simülasyonda bu ayrıntı `durum.md`'ye değil yalnız `dongu.md`'ye yazılır.
   - **Açık işler:** bekleyen onay, doğrulanamayan bilgi, bilerek atlanan adım ve nedeni.
   - **Önce okunacaklar:** yeni sohbetin sırayla açacağı dosyalar; ilk sırada o aşamanın skill dosyası.
   - **Dokunma:** kullanıcının dokunulmasını istemediği yerler.
3. **Kendini sına.** Notu, sohbeti hiç görmemiş biri gibi baştan oku: sıradaki adımı yalnız bu dosyalarla yapabiliyor musun? Yapamıyorsan eksik bilgiyi yaz. Sır, ham sohbet ve kişisel ayrıntı girmez.
4. **Kullanıcıya tek mesaj ver:** yeni sohbeti hangi klasörde açacağı ve yapıştıracağı cümle, örneğin: `durum.md'deki Devir bölümünü oku ve kaldığımız yerden sür.`

**Devralan sohbet:** önce Devir bölümünü, sonra listedeki dosyaları oku; tek cümleyle nerede olduğunu söyle ve sıradaki adımı yap. Notta "bitti" yazan adımın kanıt dosyasını aç; dosya yoksa adım yapılmamış sayılır ve yeniden yapılır. İstisna: dışarıya etkisi olan adım (gönderim, yayın, havuza kart, duyuru, ödeme) ve kullanıcının kararı kanıtsız diye yeniden yapılmaz, yeniden sorulmaz; kullanıcıya "yapıldı mı" diye tek cümleyle sorulur ve cevabı nota yazılır.
