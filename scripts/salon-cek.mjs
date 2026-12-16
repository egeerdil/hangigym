// 81 ildeki spor salonlarını Overture Maps'ten indirir ve public/salonlar/ klasörüne yazar: npm run salon
// Ayda bir çalıştır, kaynak aylık yenilenir. Lisans ve kaynak bilgisi: VERI-LISANS.txt
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { DuckDBInstance } from '@duckdb/node-api'
import { ozetYaz } from './ozet.mjs'
const oku = async u => JSON.parse(await readFile(new URL(u, import.meta.url)))
const iller = await oku('../src/data/iller.json'), hedef = new URL('../public/salonlar/', import.meta.url)
const kucuk = s => s.toLocaleLowerCase('tr')

// --- İl ve ilçe: koordinat hangi ilçe sınırının içindeyse o ---
const ilceler = (await oku('./ilce-sinirlari.json')).map(([il, ad, p]) => {
  const k = [180, 90, -180, -90]
  for (const [d] of p) for (let i = 0; i < d.length; i += 2) { k[0] = Math.min(k[0], d[i]); k[1] = Math.min(k[1], d[i + 1]); k[2] = Math.max(k[2], d[i]); k[3] = Math.max(k[3], d[i + 1]) }
  return { il, ad, p, k }
})
const icinde = (x, y, h) => { let c = false; for (let i = 0, j = h.length - 2; i < h.length; j = i, i += 2) if ((h[i + 1] > y) !== (h[j + 1] > y) && x < (h[j] - h[i]) * (y - h[i + 1]) / (h[j + 1] - h[i + 1]) + h[i]) c = !c; return c }
function yerBul(x, y) {
  const yakin = ilceler.filter(({ k }) => x > k[0] - .02 && x < k[2] + .02 && y > k[1] - .02 && y < k[3] + .02)
  const tam = yakin.find(({ p }) => p.some(([d, ...delik]) => icinde(x, y, d) && !delik.some(h => icinde(x, y, h))))
  if (tam) return tam
  // Sahilde sınırın hemen dışına düşenler için en yakın ilçe, en fazla 1 km kadar
  let en = null, m = .01 ** 2
  for (const i of yakin) for (const [d] of i.p) for (let n = 0; n < d.length; n += 2) { const u = ((d[n] - x) * .77) ** 2 + (d[n + 1] - y) ** 2; if (u < m) { m = u; en = i } }
  return en
}

// --- İndir ---
let kaynak = process.env.KAYNAK, surum = 'deneme'
if (!kaynak) {
  surum = (await (await fetch('https://stac.overturemaps.org/catalog.json')).json()).latest
  if (!/^\d{4}-\d\d-\d\d\.\d+$/.test(surum)) throw Error('Overture sürümü okunamadı: ' + surum)
  kaynak = `s3://overturemaps-us-west-2/release/${surum}/theme=places/type=place/*`
}
console.log(`Overture ${surum} taranıyor. Birkaç dakika sürebilir, ekran bu sırada değişmez...`)
const db = await (await DuckDBInstance.create()).connect()
if (kaynak.startsWith('s3:')) await db.run("INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2';")
const AD = 'gym|fitness|fıtness|pilates|yoga|cross ?fit|spor salonu|spor merkezi|vücut geliştirme|body ?building'
const satirlar = (await db.runAndReadAll(`
  SELECT id, names.primary AS ad, bbox.xmin AS lon, bbox.ymin AS lat, confidence AS guven, taxonomy.primary AS tur, taxonomy.alternates AS diger,
         websites AS web, socials AS sosyal, phones AS tel, addresses[1].freeform AS adres, addresses[1].country AS ulke
  FROM read_parquet('${kaynak.replaceAll("'", "''")}')
  WHERE bbox.xmin BETWEEN 25.5 AND 45 AND bbox.ymin BETWEEN 35.7 AND 42.3
    AND confidence >= 0.6 AND names.primary IS NOT NULL
    AND coalesce(operating_status, 'open') = 'open'
    AND (list_has_any(taxonomy.hierarchy, ['gym', 'fitness_studio', 'boxing_gym'])
      OR (list_contains(taxonomy.hierarchy, 'sports_and_recreation') AND regexp_matches(lower(names.primary), '${AD}')))`)).getRowObjectsJson()

// --- Düzenle ---
const http = u => { try { const x = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u); return /^https?:$/.test(x.protocol) ? x.href : null } catch { return null } }
const telefon = t => { if (!t) return null; const k = t.replace(/\D/g, '').match(/^(?:90)?444(\d)(\d{3})$/); if (k) return `444 ${k[1]} ${k[2]}`; const n = t.replace(/\D/g, '').replace(/^(00)?90(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, ''); return /^[2-58]\d{9}$/.test(n) ? `0${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6, 8)} ${n.slice(8)}` : null }
const BRANS = { gym: 'fitness', cycle_studio: 'spinning', pilates_studio: 'pilates', yoga_studio: 'yoga', boxing_gym: 'boxing' }
const ADDAN = [[/pilates/, 'pilates'], [/yoga/, 'yoga'], [/cross ?fit/, 'crossfit'], [/fitness|fıtness/, 'fitness'], [/kick ?bo(x|ks)/, 'kickboxing']]
const DEGIL = /malzeme|ekipman|supplement|besin takviye|halı ?saha|spor toto/
const gruplar = Object.fromEntries(iller.map(i => [i.id, []]))
let disarida = 0
for (const s of satirlar) {
  const k = kucuk(s.ad)
  if (DEGIL.test(k)) continue
  const y = (s.ulke && s.ulke !== 'TR') ? null : yerBul(s.lon, s.lat)
  if (!y) { disarida++; continue }
  const bag = [...(s.web || []), ...(s.sosyal || [])].map(http).filter(Boolean), insta = bag.find(u => /instagram\.com\/./i.test(u)), fb = bag.find(u => /facebook\.com\/./i.test(u))
  const adres = s.adres?.trim() || ''
  gruplar[y.il].push({
    id: 'v:' + s.id, ad: s.ad.trim(), lat: +(+s.lat).toFixed(6), lon: +(+s.lon).toFixed(6), ilce: y.ad,
    yer: !adres ? y.ad : kucuk(adres).includes(kucuk(y.ad)) ? adres : `${adres}, ${y.ad}`,
    tel: (s.tel || []).map(telefon).find(Boolean) || null, web: (s.web || []).map(http).find(u => u && !/(instagram|facebook)\.com/i.test(u)) || null, insta: insta || null, fb: fb || null,
    spor: [...new Set([s.tur, ...(s.diger || [])].map(t => BRANS[t]).concat(ADDAN.map(([r, b]) => r.test(k) && b)).filter(Boolean))],
    _: +s.guven + !!adres + !!s.tel?.length + bag.length / 10,
  })
}
// Aynı salonun tekrarları: aynı ad ve 250 metreden yakın. Bilgisi daha dolu olan kalır.
const sade = a => kucuk(a).replace(/spor salonu|spor merkezi|fitness|center|club|gym/g, m => m[0]).replace(/[^\p{L}\p{N}]/gu, '')
let tekrar = 0, toplam = 0
const sayi = {}, sonuc = {}
for (const [il, l] of Object.entries(gruplar)) {
  l.sort((a, b) => b._ - a._ || a.ad.localeCompare(b.ad, 'tr'))
  const tut = [], harita = new Map()
  for (const { _, ...g } of l) {
    const a = sade(g.ad), es = harita.get(a) || []
    if (es.some(e => Math.hypot((e.lon - g.lon) * 85, (e.lat - g.lat) * 111) < .25)) { tekrar++; continue }
    harita.set(a, [...es, g]); tut.push(g)
  }
  sonuc[il] = tut; sayi[il] = tut.length; toplam += tut.length
}
if (toplam < (process.env.KAYNAK ? 1 : 1000)) throw Error(`Yalnızca ${toplam} salon geldi, bir sorun var. Eski dosyalara dokunulmadı.`)
await mkdir(hedef, { recursive: true })
for (const [il, l] of Object.entries(sonuc)) await writeFile(new URL(il + '.json', hedef), JSON.stringify(l))
await ozetYaz({ tarih: new Date().toLocaleDateString('tr-TR'), surum })
for (const i of iller) console.log(i.ad.padEnd(16), sayi[i.id])
console.log(`\nBitti: ${toplam} salon. ${tekrar} tekrar ve Türkiye dışında kalan ${disarida} kayıt ayıklandı.`)
const bos = iller.filter(i => !sayi[i.id]).map(i => i.ad)
if (bos.length) console.log('Salon bulunamayan iller:', bos.join(', '))
