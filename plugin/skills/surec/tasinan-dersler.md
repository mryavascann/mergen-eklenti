# Taşınan dersler

Bir etkinliğin dersi, bir sonrakinde bir şeyi değiştirdiyse derstir. Dersler etkinlik klasöründe kalınca kimse açmıyordu; bu yüzden etkinlikler arasında yaşayan tek ve kısa bir defter vardır.

**Yeri.** Darboğaz defterinin yanında, `tasinan-dersler.md` (`darbogaz.md`, "Nerede durur"; kasa yoksa `~/.mergen/`). Kişiseldir: havuza, depoya, geliştirme notuna ve başkasına giden metne girmez. Defter yoksa açılırken takımın son en çok üç gerçek etkinliğinin `durum.md`'sindeki "Sonuç" bölümünden, güveniyle doldurulur. Üye hafıza istemiyorsa tutulmaz. Simülasyonda ve kör denemede okunmaz, `--plan` çalıştırılmaz.

**Biçim.** `| ders | ne zaman | kanıt | güven | denendi |`

- `ders`: tek cümle, başka bir etkinlikte de anlamlı: "şu olursa şunu yap".
- `ne zaman`: seçim, araştırma, fikir, ölçüm, yapım, teslim ya da sonuç.
- `kanıt`: etkinlik ve sayı; varsa karşı kanıt ve geçmediği yer de.
- `güven`: tek etkinlik, iki etkinlik ya da tekrarlandı.
- `denendi`: `<etkinlik>: işe yaradı / yanılttı / uygulanmadı`. Boş başlar.

En çok 15 satır. Aynı işi anlatan iki satır birleşir; yer yoksa en zayıfı çıkar. İki etkinlikte yanıltan ya da üç etkinlikte uygulanmayan satır çıkar.

**Oturum başında** (etkinlik klasörü ve `durum.md` açıldıktan sonra). `node "${CLAUDE_PLUGIN_ROOT}/skills/surec/denetim.mjs" mergen/<kisa-ad> --plan --defter <defterin yolu>` defteri ve öteki etkinliklerin ürün derslerini listeler (defter kasada değilse `--defter` yazılmaz). Çıktıda "Okunamayanlar" ya da "elle oku" başlığı varsa altındaki dosyalar açılıp okunur; "ders yok" yalnız bakılan yer için geçerlidir. Bu etkinliğe uyan en çok beş ders `durum.md`'ye girer:

`## Taşınan dersler` · `| ders | hangi adımda | ne değişti |`

Son sütun o adım bitince dolar: değişen karar ya da "uymadı, neden". Ders kural değildir; bu etkinliğin kendi ölçütü ve ölçümü önce gelir. Araştıran, fikri yazan ve itiraz eden ajana brifingle gider; puanlayana, personaya ve kör okura gitmez.

**Sonuç gelince.** `durum.md`'deki tablo deftere `denendi` olarak işlenir; bu etkinlikten en çok üç yeni ders girer. Kazananda görülen ortak yan, kaybedenlerden rastgele bir örneklemde de sayılmadan ders olmaz: Long Tail'de kazananların yarısından çoğu organizatörün örneğine dayanıyordu, ama kaybedenlerin de üçte ikisi. Sayım kol kol da yapılır: "örneğin aynısını yapma" dört kolda tuttu, beşincide iki kazanan tam onu yapmıştı. Kaybedenler görünmüyorsa ders bunu söyler.
