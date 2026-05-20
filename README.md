# Berlin & Brandenburg Toplu Taşıma

Gerçek zamanlı toplu taşıma takip uygulaması.

🔗 **Demo:** https://db-live-tracker.vercel.app

## Demo
![Demo GIF](./docs/demo.gif)

## Özellikler
- İstasyon arama (autocomplete)
- Gerçek zamanlı kalkış / varış bilgisi
- Gecikme göstergesi (yeşil / sarı / kırmızı)
- S-Bahn, U-Bahn, RE, Bus filtreleri
- Harita üzerinde istasyon pini
- 30 saniyede bir otomatik güncelleme

## Teknolojiler
- Next.js 14 (App Router)
- TypeScript
- MapLibre GL JS
- Tailwind CSS
- Vercel

## Veri Kaynağı
VBB (Verkehrsverbund Berlin-Brandenburg) — `v6.vbb.transport.rest`

> Deutsche Bahn'ın HAFAS API'si Ocak 2025'te kalıcı olarak kapatıldı.
> Bu projede aynı open-source hafas-client altyapısını kullanan VBB API'si kullanılmaktadır.
> API backend'i environment variable ile değiştirilebilir:
> `NEXT_PUBLIC_API_BASE=https://v6.db.transport.rest`

## Kurulum
```bash
git clone ...
npm install
cp .env.example .env.local
# .env.local içinde NEXT_PUBLIC_API_BASE'i ayarla
npm run dev
```

## Ortam Değişkenleri
| Değişken | Açıklama | Varsayılan |
|---|---|---|
| `NEXT_PUBLIC_API_BASE` | Transport API base URL | `https://v6.vbb.transport.rest` |
