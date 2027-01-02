<!-- Created by 11Hopem -->
# 11Payoffs

Borçlarını yazınca son ödeme ayını, toplam faizi ve bu ay kime ne kadar ödeneceğini gösterir.

- **Canlı:** https://11payoffs.11hopem.com (eski adres finans.11hopem.com da açılır)
- **Teknoloji:** HTML, sade JavaScript. Derleme yok; kök klasör olduğu gibi yayınlanır.

## Ne yapar

- Borç listesi: kredi kartı, ek hesap, ihtiyaç kredisi, elden borç.
- İki kapatma yolu: önce en pahalı borç ya da önce en küçük borç. Biten borcun taksiti sıradakine eklenir.
- Eline geçen toplu paranın kaç ay ve ne kadar faiz kazandıracağı.
- Bankanın kredi teklifi (tutar, taksit, ay) şimdiki planla karşılaştırılır.
- Liste dosyaya indirilir, aynı dosya yeniden açılır.

## Dosyalar

- `src/payoff.js`: bütün hesap. Ay ay işler: faiz eklenir, zorunlu ödemeler yapılır, artan para sıradaki borca gider.
- `src/app.js`: sayfa.
- `assets/brand.css`, `assets/brand.js`, `tests/brand.test.js`: 11Hopem ortak görünümü. Burada düzeltme; kaynağı `11hopem-software/design/brand`, kopyalayan `scripts/copyBrand.js`.

## Çalıştırma

```bash
npm test
npm start        # http://localhost:3000
```

## Notlar

- Sayfa örnek sayılarla açılır. Girilenler yalnız açık sekmede durur; sunucuya gitmez, tarayıcıya yazılmaz, sayfa yenilenince silinir.
- Hesap aracıdır. Yatırım önerisi, kredi uygunluğu ya da puan vermez; bunlar SPK ve bankacılık izni isteyen işlerdir.

---
<a href="https://11hopem.com"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/11hopem-on-dark.svg"><img src="assets/11hopem-on-light.svg" alt="Created by 11Hopem" width="194"></picture></a>

Copyright (c) 2026 11Hopem. Tüm hakları saklıdır.
