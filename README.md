<!-- Created by 11Hopem -->
# 11Hopem Finansör

Gelir, gider ve borçları bir araya toplayıp borcun en az faizle nasıl kapanacağını hesaplar.

- **Canlı:** https://finans.11hopem.com
- **Teknoloji:** HTML, sade JavaScript, Supabase.

## Ne yapar

- Borç listesi: kredi kartı, KMH, tüketici kredisi, şahsi borç.
- İki kapatma yolu: önce en yüksek faiz (çığ) ya da önce en küçük borç (kartopu).
- Borç birleştirme ve yeni kredi hesabı. Borç/gelir oranı %35'in altı iyi, %35–50 orta, %50'nin üstü yüksek risk sayılır.
- Serbest metinle soru sorma ve birikim dağılımı şablonları.

## Çalıştırma

```bash
npm test
npm run build
npm start        # http://localhost:3000
npm run backup
```

## Notlar

- Finansal kayıtlar Supabase'de satır düzeyi güvenlikle durur; tarayıcıya yazılmaz. Tutar, isim ve gelir kullanım kaydına gitmez.
- Hesaplama aracıdır, yatırım danışmanlığı değildir.

---
Created by [11Hopem](https://11hopem.com) · Copyright (c) 2026 11Hopem. Tüm hakları saklıdır.
