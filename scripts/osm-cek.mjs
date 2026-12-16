// 81 ildeki spor salonlarını OpenStreetMap'ten indirir: npm run osm
// Yarıda kalırsa tekrar çalıştır, yalnızca eksik illeri alır. Hepsini yenilemek için: npm run osm -- --yenile
// Veri ODbL lisanslıdır, "© OpenStreetMap katkıcıları" yazısı sitede kalmalıdır.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const iller = JSON.parse(await readFile(new URL('../src/data/iller.json', import.meta.url)))
const hedef = new URL('../public/osm/', import.meta.url), yenile = process.argv.includes('--yenile')
await mkdir(hedef, { recursive: true })
const bekle = ms => new Promise(r => setTimeout(r, process.env.BEKLE ? +process.env.BEKLE : ms))
const evet = v => v ? +(v !== 'no') : null
const http = u => { if (!u) return null; const x = /^https?:\/\//i.test(u) ? u : 'https://' + u; try { return new URL(x).href } catch { return null } }
const GUN = { Mo: 'Pzt', Tu: 'Sal', We: 'Çar', Th: 'Per', Fr: 'Cum', Sa: 'Cmt', Su: 'Paz', PH: 'Resmî tatil' }
const saat = s => !s ? null : s === '24/7' ? 'Her gün 24 saat' : s.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, g => GUN[g]).replace(/\boff\b/g, 'kapalı').replace(/;\s*/g, ', ')
const sayi = {}, kalan = []
for (const il of iller) {
  const dosya = new URL(il.id + '.json', hedef)
  if (!yenile) try { sayi[il.id] = JSON.parse(await readFile(dosya)).length; continue } catch { /* yok, indir */ }
  const q = `[out:json][timeout:90];area["ISO3166-2"="${il.iso}"]->.a;(nwr["leisure"="fitness_centre"](area.a);nwr["leisure"="sports_centre"]["sport"~"fitness|yoga|pilates|crossfit|bodybuilding"](area.a););out center tags;`
  for (let d = 0; d < 4 && sayi[il.id] == null; d++) {
    try {
      const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': 'hangigym.com/0.3' }, body: new URLSearchParams({ data: q }) })
      if (!r.ok) throw Error(r.status)
      const v = await r.json()
      if (v.remark) throw Error(v.remark)
      const s = v.elements.filter(e => e.tags?.name).map(e => { const t = e.tags, ig = t['contact:instagram'] || t.instagram
        return { id: `o:${e.type}/${e.id}`, ad: t.name, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon,
          yer: [t['addr:neighbourhood'], t['addr:street'], t['addr:housenumber'], t['addr:district'], t['addr:city']].filter(Boolean).join(' '),
          tel: t.phone || t['contact:phone'] || t['contact:mobile'] || null, web: http(t.website || t['contact:website']), insta: ig ? http(/instagram\.com/.test(ig) ? ig : 'instagram.com/' + ig.replace('@', '')) : null,
          saat: saat(t.opening_hours), spor: t.sport ? t.sport.split(';').map(x => x.trim()) : [],
          sauna: evet(t.sauna), havuz: evet(t.swimming_pool), dus: evet(t.shower), engelli: t.wheelchair ? +(t.wheelchair === 'yes' || t.wheelchair === 'designated') : null, kadin: t.female === 'only' || (t.female === 'yes' && t.male === 'no') ? 1 : null,
          url: `https://www.openstreetmap.org/${e.type}/${e.id}` } })
      await writeFile(dosya, JSON.stringify(s)); sayi[il.id] = s.length; console.log(il.ad, s.length)
    } catch (e) { console.log(il.ad, 'tekrar denenecek:', e.message); await bekle(15000 * (d + 1)) }
  }
  if (sayi[il.id] == null) kalan.push(il.ad)
  await bekle(2000)
}
await writeFile(new URL('ozet.json', hedef), JSON.stringify({ tarih: new Date().toLocaleDateString('tr-TR'), sayi }))
console.log(`Bitti: ${Object.values(sayi).reduce((a, b) => a + b, 0)} salon.` + (kalan.length ? ` Alınamayan iller: ${kalan.join(', ')}. Komutu tekrar çalıştır.` : ''))
if (kalan.length) process.exitCode = 1
