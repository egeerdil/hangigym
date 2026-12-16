# HangiGym

React + Vite. 81 il, harita, filtreler, karşılaştırma, çıkış maliyeti hesabı.

## Çalıştır

    npm install
    npm run dev

Node 22 veya üstü gerekir. Sitede örnek veri yoktur: kaydı olmayan ilde "henüz salon kaydı yok" yazar.

## Salon rehberi: önce bunu çalıştır

    npm install
    npm run salon

81 ilin salonlarını Overture Maps'ten indirip `public/salonlar/` klasörüne yazar. Ücretsizdir, saklanabilir, anahtar istemez. Kaynak aylık yenilenir, ayda bir tekrar çalıştır. Kaynak yazısı sitede kalmalıdır (`VERI-LISANS.txt`).

Giriş sayfasındaki sayılar `public/salonlar/ozet.json` içindedir, `npm run salon` kendisi yazar.

## Salon ayrıntıları

    npm run detay

Salonların kendi sitelerinden çalışma saati, hizmetler, fiyat sayfası bağlantısı ve Instagram adresini toplar, `public/detay/` içine yazar. robots.txt kurallarına uyar, metin ve fotoğraf kopyalamaz. Yarıda kalırsa kaldığı yerden sürer. 60 günden eski kayıtları tekrar bakar, hepsini yenilemek için `npm run detay -- --yenile`.

## Salon sahibinin onayladığı bilgiler

`public/veri/onayli.json` içine salonun kimliğiyle yaz. Kimlik, "Bu salon benim" mesajında gelir. Yalnızca değişen alanları yazmak yeter:

    { "v:KİMLİK": { "onayTarih": "16.12.2026", "tel": "0216 000 00 00", "saat": "Her gün 07:00-23:00",
      "hizmet": ["sauna", "pt"], "foto": ["/foto/salon-adi/1.jpg"], "wa": "905xxxxxxxxx", "vitrin": true,
      "fiyat": { "aidat": 0, "kayit": 0, "taahhut": 12, "cayma": { "tur": "ay", "d": 2 } } } }

Fotoğrafları `public/foto/` altına koy. `wa` ve `vitrin` yalnızca Vitrin hizmetinde. Vitrin salonları ayrı alanda "Reklam" yazısıyla çıkar, sıralama değişmez. Onaylamadan önce salonu bilinen telefonundan ara.

## Salonlar için sayfası

Hizmetler ve fiyatlar `src/Isletmeler.jsx` başında, iletişim bilgileri `src/data/ayar.js` içinde.

## Giriş sayfası

`src/Giris.jsx`. Adresler `#istanbul/Kadıköy/pilates` biçimindedir.

## Diğer kaynaklar

**1. Google Maps (canlı arama)**
1. Google Cloud'da proje aç, faturalandırmayı etkinleştir, **Places API (New)** hizmetini aç.
2. Anahtarı yalnızca bu API ile sınırla, günlük kota ve bütçe uyarısı koy. Her arama ücretli olabilir.
3. `.env.example` dosyasını `.env.local` adıyla kopyala, anahtarı yaz.

Google bir aramada en fazla 60 salon verir, bu yüzden büyük illerde ilçe seçilir. Salon adı, adres ve puanı kaydetmek yasak, yalnızca place ID saklanabilir. "Google Maps" yazısı kalmalı. Sonuçları sitedeki Türkiye haritasına işleme.

**2. OpenStreetMap (bir kez indir, sakla)**

    npm run osm

81 ili indirip `public/osm/` klasörüne yazar. Ücretsizdir, "© OpenStreetMap katkıcıları" yazısı kalmalıdır (ODbL). Bazı salonlar eksik olabilir.

Yarıda kalırsa komutu tekrar çalıştır, eksik illeri tamamlar. Baştan almak için `npm run osm -- --yenile`.

Sıra: Google anahtarı varsa Google, yoksa rehber (`npm run salon`), o da yoksa OpenStreetMap.

## Topladığın fiyatlar

`public/veri/fiyatlar.json` içine salon kimliğiyle yaz (rehber için `v:KİMLİK`, Google için `g:PLACE_ID`, OSM için `o:node/123`):

    { "g:ChIJ...": { "aidat": 2400, "kayit": 1000, "taahhut": 12, "cayma": { "tur": "ay", "d": 2 } } }

Saha bilgisi de eklenebilir: `"ozellik": { "rack": 4, "dondur": 30, "grup": 1, "oto": 1 }`.

`tur`: `ay` (kaç aidat), `oran` (kalan ayların yüzdesi), `tl` (sabit tutar).

## GitHub Pages'te yayınla

`main` dalına her gönderimde `.github/workflows/yayinla.yml` siteyi derleyip yayınlar. Bir kez yapılacak ayar: depoda Settings > Pages > Source: GitHub Actions. Burada `api/` klasörü çalışmaz, salonlar `public/salonlar/` içinden gelir.

## Vercel'de yayınla

Vercel'e yükle, `GOOGLE_PLACES_KEY` değişkenini ekle, İsimtescil'de hangigym.com DNS kaydını Vercel'in verdiği değere yönlendir. `api/` klasörü kendiliğinden çalışır.

## Henüz yok

- Ziyaretçinin girdiği fiyat yalnızca kendi tarayıcısında kalır. Ortak kayıt için veritabanı ve onay ekranı gerekir.
- Gizlilik/KVKK metni ve kullanım koşulları.
