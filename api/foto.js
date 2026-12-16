import { cokMu, yazici } from '../sunucu/ortak.js'
export default async function handler(req, res) {
  const yaz = yazici(res), key = process.env.GOOGLE_PLACES_KEY
  if (!key) return yaz(503, { hata: 'anahtar-yok' })
  const ad = new URL(req.originalUrl || req.url, 'http://x').searchParams.get('ad') || ''
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(ad)) return yaz(400, { hata: 'ad-gecersiz' })
  if (cokMu(req, 60)) return yaz(429, { hata: 'cok-istek' })
  try {
    const r = await fetch(`https://places.googleapis.com/v1/${ad}/media?maxWidthPx=600&skipHttpRedirect=true`, { headers: { 'X-Goog-Api-Key': key } })
    const v = await r.json()
    if (!r.ok || !v.photoUri) return yaz(502, { hata: 'google' })
    res.statusCode = 302; res.setHeader('Location', v.photoUri); res.setHeader('Cache-Control', 'no-store'); res.end()
  } catch (e) { console.error(e); yaz(502, { hata: 'baglanti' }) }
}
