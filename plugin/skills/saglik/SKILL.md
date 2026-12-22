---
name: saglik
description: Üyenin Mergen kurulumunu baştan sona denetler ve neyin çalışıp neyin bozuk olduğunu düzeltme adımıyla söyler. Doğru klasör, skill ve ajan dosyaları, sürüm, çift kurulum, proje güveni, anahtar, havuz bağlantısı, isimli bir ajanın gerçekten çağrılması ve sohbet paylaşımı. Kullanıcı "Mergen çalışıyor mu", "kurulumumu denetle", "bağlantım çalışıyor mu", "Mergen bozuk gibi", "ajanlar çalışmıyor", "Mergen bağlantımı kontrol et" dediğinde kendiliğinden kullan.
---

# /mergen:saglik

Amaç: üyenin kurulumunda sessizce bozuk kalan yeri bulmak. Çalışmayan şeyi çalışıyor gibi gösterme; denemediğin şeye "denenmedi" yaz. Hiçbir ayarı kendin değiştirme, anahtarı isteme, ortam değişkenlerini ya da ayar ve kimlik dosyalarını açma. Düzeltme komutlarını kullanıcıya ver; kullanıcı açıkça isterse çalıştır.

## 1. Betik

Şunu çalıştır (salt okunur; yalnız yayındaki sürüme bakmak için ağa çıkar):

```
node "${CLAUDE_PLUGIN_ROOT}/skills/saglik/saglik.mjs" --json
```

- Çıktıdaki her kontrolü (`durum`: tamam, bozuk, uyari, bilgi, bakılamadı) tabloya taşı. `duzeltme` alanı doluysa onu kullan.
- Komut "dosya bulunamadı" derse sohbet Mergen'in klasöründe açılmamış ya da kurulum eksiktir: bozuk yaz, doğru klasörü açtır. `node` bulunamazsa Node 18+ kurulmalı.
- Ağ kapalıysa sürüm satırı "bakılamadı" olur; bu bir bozukluk değildir.

## 2. Havuz bağlantısı

`whoami` aracını çağır (salt okunur). Üyenin adı ve günlük kullanımı geliyorsa çalışıyor. Araç hiç yoksa ya da hata veriyorsa bozuk: anahtar kaydedilmemiş, süresi geçmiş ya da uygulama anahtardan sonra yeniden açılmamış. Düzeltme: sitedeki Anahtar sayfasından yeni anahtar, oradaki hazır komut, uygulamayı tamamen kapatıp açmak. Anahtarı sohbete yazdırma.

`digest_latest`'i `gozcu` ve `tulpar` için çağır; cevap "Uyarı:" ile başlıyorsa özet eski, satırı rapora yaz.

## 3. İsimli bir ajan

`mergen:yabanci` ajanını gerçekten çağır ve ona yalnız şu metni ver: "Mergen: hackathon kulübü için jüri simülasyonu yapan ajan ekibi." Cevap Yabancı'nın biçiminde gelirse ("Bu ürün ne yapıyor", "Kimin için" başlıkları) ajanlar çalışıyor.

- Bu ajan, ajan başlatma aracında kendi adıyla bir ajan türü olarak görünmüyorsa **genel bir alt ajana rol yaptırma**: aradığımız bozukluk tam olarak budur. "Bozuk: isimli ajanlar yüklenmemiş" yaz; betiğin klasör ve proje güveni satırları nedenini gösterir.
- Ajan başlatılamazsa hata metnini aynen yaz.

## 4. Rapor

Kısa, düz Türkçe. Önce tek cümlelik sonuç ("Mergen çalışıyor" ya da "Mergen şu yüzden yarım çalışıyor"), sonra tablo:

| Kontrol | Durum | Ne yapmalı |
|---|---|---|

- Durum yalnız şunlardan biri: Çalışıyor, Bozuk, Uyarı, Bilgi, Denenmedi, Bakılamadı.
- Bozuk satırlarda "Ne yapmalı" tam komut ya da tam adım olsun. Komut bir klasörde çalışacaksa önce klasöre geçen `cd` satırını yaz.
- Birden çok bozukluk varsa en önce düzeltilmesi gerekeni (genelde klasör ya da proje güveni) en üste koy.
- Sohbet paylaşımı satırını her zaman yaz: üye sitede "paylaşıyorum" dediyse ve burada çalışmıyorsa nedenini açıkça söyle.
