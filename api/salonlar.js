// Google Places API (New) ile canlı arama. Sonuçlar saklanmaz: Google yalnızca place ID'nin
// kalıcı tutulmasına izin verir.
import { cokMu, yazici } from '../sunucu/ortak.js'
import iller from '../src/data/iller.json' with { type: 'json' }

const TUR = { fitness: 'fitness salonu', kickboxing: 'kickboks salonu', pilates: 'pilates stüdyosu', yoga: 'yoga stüdyosu', crossfit: 'crossfit salonu' }
const ALAN = ['id', 'displayName', 'formattedAddress', 'rating', 'userRatingCount', 'regularOpeningHours.weekdayDescriptions', 'googleMapsUri', 'nationalPhoneNumber', 'websiteUri', 'attributions']
  .map(a => 'places.' + a).join(',') + ',nextPageToken'
export default async function handler(req, res) {
  const yaz = yazici(res)
  const key = process.env.GOOGLE_PLACES_KEY
  if (!key) return yaz(503, { hata: 'anahtar-yok' })
  const p = new URL(req.originalUrl || req.url, 'http://x').searchParams
  const il = iller.find(i => i.id === p.get('il'))
  if (!il) return yaz(400, { hata: 'il-gecersiz' })
  if (cokMu(req)) return yaz(429, { hata: 'cok-istek' })
  const ek = (p.get('ilce') || '').slice(0, 60), tur = TUR[p.get('tur')] || 'spor salonu', sayfa = (p.get('sayfa') || '').slice(0, 2000)
  try {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': ALAN },
      body: JSON.stringify({
        textQuery: `${tur} ${ek} ${il.ad}`.replace(/\s+/g, ' '),
        ...(tur === 'spor salonu' && { includedType: 'gym' }), languageCode: 'tr', regionCode: 'TR', pageSize: 20,
        ...(sayfa && { pageToken: sayfa }),
      }),
    })
    const v = await r.json()
    if (!r.ok) { console.error('Places', r.status, v.error?.message); return yaz(502, { hata: 'google' }) }
    yaz(200, {
      sonraki: v.nextPageToken || null,
      salonlar: (v.places || []).map(x => ({
        id: 'g:' + x.id, ad: x.displayName?.text || '', yer: x.formattedAddress || '', puan: x.rating, yorum: x.userRatingCount,
        saat: x.regularOpeningHours?.weekdayDescriptions, url: x.googleMapsUri, tel: x.nationalPhoneNumber, web: x.websiteUri, katki: (x.attributions || []).map(a => a.provider),
      })),
    })
  } catch (e) { console.error(e); yaz(502, { hata: 'baglanti' }) }
}
