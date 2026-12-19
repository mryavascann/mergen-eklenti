---
name: revize
description: Yeni kural, ölçüt veya jüri bilgisi geldiğinde oturumu günceller. Değişikliğin fikre ve teslim planına etkisini gösterir.
argument-hint: "<değişen kural ya da yeni bilgi>"
---

# /mergen:revize

Önce oku: `${CLAUDE_PLUGIN_ROOT}/skills/surec/SKILL.md`, `${CLAUDE_PLUGIN_ROOT}/skills/puanlama/SKILL.md`.

Yeni bilgi: $ARGUMENTS

Bu komutta hız önemli: **önce sohbette kısa cevap, sonra dosya.** Durakta yalnız karar gerektiren maddeleri sor.

1. **Ne değişti tablosu.** `eskiden | şimdi | etkisi`.
2. **Ölçütleri güncelle.** Gerçek etkinlikte `arena.md` bölüm 2–3'e göre değerlendirme biçimini ve `pano/olcutler.md` dosyasını güncelle. Aşağıdaki puanlama yalnız kullanıcı isterse veya simülasyonda uygulanır.

   **Şema 1'i değiştir.** Açıklanan ölçütler artık Şema 1'dir. Yeni "5 puan" ve "1 puan" tanımlarını onay beklemeden yaz ve "onaysız" diye işaretle. Fikir seçildiyse onu ve derin analizdeki diğer fikirleri, seçilmediyse üst sıradaki beş fikri Töre'ye yeniden puanlat. Zaman darsa tek tur yeter; bunu "tek tur" diye işaretle.

3. **Karar verenlerin uyarılarını uygula.** Öne çıkar dedikleri ve kaçının dedikleri şeyleri pitch'e, demoya ve kapsama işle. Hangi hazırlığın artık ikinci planda kaldığını söyle. Yeni jüri açıklandıysa Kam'ı çağırıp persona kartlarını güncelle.
4. **Fikir hâlâ doğru mu?** Gerçek etkinlikte mevcut fikri ve alternatifini `${CLAUDE_PLUGIN_ROOT}/skills/fikir/arena.md` bölüm 5–6'ya göre yeniden değerlendir. Simülasyonda kendi seçim akışını izle.
5. **Kapsamı ve demo akışını güncelle.** Yeni sahne biçimine göre.
6. **Dosyayı güncelle.** "Önce bunlar" bölümünün en üstüne tarihli bir "kural değişikliği" notu ekle. `durum.md`'ye işle.
