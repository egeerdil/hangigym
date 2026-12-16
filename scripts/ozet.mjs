// Giriş sayfasındaki sayılar: il, ilçe ve branş başına salon. salon-cek.mjs çağırır, tek başına da çalışır.
import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const iller = JSON.parse(await readFile(new URL('../src/data/iller.json', import.meta.url))), yer = new URL('../public/salonlar/', import.meta.url)
export async function ozetYaz(bilgi) {
  const eski = bilgi || JSON.parse(await readFile(new URL('ozet.json', yer)))
  const o = { tarih: eski.tarih, surum: eski.surum, sayi: {}, ilce: {}, tur: {} }
  for (const { id } of iller) {
    const l = JSON.parse(await readFile(new URL(id + '.json', yer))), s = {}
    for (const g of l) { s[g.ilce] = (s[g.ilce] || 0) + 1; for (const t of g.spor) o.tur[t] = (o.tur[t] || 0) + 1 }
    o.sayi[id] = l.length; o.ilce[id] = Object.fromEntries(Object.entries(s).sort((a, b) => b[1] - a[1]))
  }
  await writeFile(new URL('ozet.json', yer), JSON.stringify(o))
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await ozetYaz()
