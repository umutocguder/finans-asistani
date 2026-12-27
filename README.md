<!-- Created by 11Hopem -->
# 11Payoffs

Gelir, gider ve borçları bir araya toplayıp borcun en az faizle nasıl kapanacağını hesaplar.

- **Canlı:** https://finans.11hopem.com
- **Teknoloji:** HTML, sade JavaScript.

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

- Sayfa örnek veriyle açılır. Girilenler yalnız açık sekmede durur; sunucuya gitmez, tarayıcıya yazılmaz, sayfa yenilenince silinir. Saklamak için "Dışa Aktar" dosya indirir.
- Hesaplama aracıdır, yatırım danışmanlığı değildir.

---
<a href="https://11hopem.com"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/11hopem-on-dark.svg"><img src="assets/11hopem-on-light.svg" alt="Created by 11Hopem" width="194"></picture></a>

Copyright (c) 2026 11Hopem. Tüm hakları saklıdır.
