// Tek salonun fotoğraf ve yorumları: yalnızca ziyaretçi salonu açınca istenir.
import { cokMu, yazici } from '../sunucu/ortak.js'
export default async function handler(req, res) {
  const yaz = yazici(res), key = process.env.GOOGLE_PLACES_KEY
  if (!key) return yaz(503, { hata: 'anahtar-yok' })
  const id = new URL(req.originalUrl || req.url, 'http://x').searchParams.get('id') || ''
  if (!/^[\w-]{10,300}$/.test(id)) return yaz(400, { hata: 'id-gecersiz' })
  if (cokMu(req)) return yaz(429, { hata: 'cok-istek' })
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${id}?languageCode=tr`, { headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'reviews,photos' } })
    if (!r.ok) { console.error('Places', r.status); return yaz(502, { hata: 'google' }) }
    const v = await r.json(), kisi = a => ({ ad: a?.displayName, url: a?.uri })
    yaz(200, {
      foto: (v.photos || []).slice(0, 4).map(f => ({ ad: f.name, kisi: (f.authorAttributions || []).map(kisi) })),
      yorum: (v.reviews || []).map(y => ({ puan: y.rating, metin: y.text?.text, zaman: y.relativePublishTimeDescription, kisi: kisi(y.authorAttribution) })),
    })
  } catch (e) { console.error(e); yaz(502, { hata: 'baglanti' }) }
}
