import iller from './iller.json'
import demoVeri from 'virtual:demo-veri'
export { iller }
export const BOLGE = { marmara: 'Marmara', ege: 'Ege', akdeniz: 'Akdeniz', 'ic-anadolu': 'İç Anadolu', karadeniz: 'Karadeniz', 'dogu-anadolu': 'Doğu Anadolu', 'guneydogu-anadolu': 'Güneydoğu Anadolu' }
export const ILCE = {
  istanbul: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Ataşehir', 'Üsküdar', 'Bakırköy', 'Esenyurt', 'Pendik'],
  ankara: ['Çankaya', 'Yenimahalle', 'Keçiören', 'Etimesgut', 'Mamak'], izmir: ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Balçova'],
  antalya: ['Muratpaşa', 'Konyaaltı', 'Kepez', 'Alanya'], bursa: ['Nilüfer', 'Osmangazi', 'Yıldırım'], adana: ['Seyhan', 'Çukurova', 'Yüreğir'],
  gaziantep: ['Şahinbey', 'Şehitkamil'], konya: ['Selçuklu', 'Meram', 'Karatay'], kocaeli: ['İzmit', 'Gebze', 'Darıca'], mersin: ['Yenişehir', 'Mezitli', 'Tarsus'],
  eskisehir: ['Tepebaşı', 'Odunpazarı'], mugla: ['Bodrum', 'Fethiye', 'Marmaris', 'Menteşe'], samsun: ['Atakum', 'İlkadım'], kayseri: ['Melikgazi', 'Kocasinan'], trabzon: ['Ortahisar', 'Akçaabat'], denizli: ['Pamukkale', 'Merkezefendi'],
}
export const TUR = { '': 'Hepsi', fitness: 'Fitness', pilates: 'Pilates', yoga: 'Yoga', crossfit: 'CrossFit', kickboxing: 'Kickboks' }
export const SPOR = { fitness: 'Fitness', bodybuilding: 'Vücut geliştirme', weightlifting: 'Halter', pilates: 'Pilates', yoga: 'Yoga', crossfit: 'CrossFit', boxing: 'Boks', kickboxing: 'Kickboks', martial_arts: 'Dövüş sporları', swimming: 'Yüzme', dance: 'Dans', aerobics: 'Aerobik', spinning: 'Spinning', cycling: 'Bisiklet', climbing: 'Tırmanış', tennis: 'Tenis', basketball: 'Basketbol', gymnastics: 'Jimnastik', running: 'Koşu' }
// Veriler dışarıdan geliyor: yalnızca http(s) bağlantısına izin ver
export const guvenli = u => { try { return /^https?:$/.test(new URL(u).protocol) ? u : null } catch { return null } }
export function maliyet(f, m) {
  const kalan = Math.max(0, f.taahhut - m)
  const c = !kalan ? 0 : f.cayma.tur === 'oran' ? kalan * f.aidat * f.cayma.d / 100 : f.cayma.tur === 'tl' ? f.cayma.d : Math.min(f.cayma.d, kalan) * f.aidat
  return { a: f.aidat * m, k: f.kayit, c, t: f.aidat * m + f.kayit + c }
}
export const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL'
export const kucuk = s => s.toLocaleLowerCase('tr')

// Site alt klasörde de çalışsın: kullanici.github.io/hangigym/
export const yol = u => u.startsWith('/') ? import.meta.env.BASE_URL + u.slice(1) : u
const json = async adres => { const u = yol(adres); const r = await fetch(u); if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw Error(r.status); return r.json() }
// Salonların kendi sitelerinden toplanan ayrıntılar: npm run detay
export const HIZMET = { havuz: 'Havuz', sauna: 'Sauna', buhar: 'Buhar odası', hamam: 'Hamam', dus: 'Duş', oto: 'Otopark', kadin: 'Kadınlara özel', grup: 'Grup dersleri', pt: 'Kişisel antrenör', reformer: 'Reformer', ems: 'EMS', rack: 'Squat rack', yoga: 'Yoga', pilates: 'Pilates', zumba: 'Zumba', spinning: 'Spinning', crossfit: 'CrossFit', boks: 'Boks', kickboks: 'Kickboks', dans: 'Dans', cocuk: 'Çocuk etkinlikleri', diyet: 'Beslenme danışmanlığı', deneme: 'Deneme dersi' }
const ayrintili = (l, d) => l.map(g => { const x = d[g.id], s = { ...g, kaynak: 'rehber' }; if (!x) return s
  for (const k of ['havuz', 'sauna', 'dus', 'oto', 'kadin']) if (x.h?.includes(k)) s[k] = 1
  return { ...s, saat: x.saat || null, insta: g.insta || x.insta || null, hizmet: x.h || [], fiyatUrl: x.fiyat || null, detayTarih: x.h || x.saat ? x.t : null } })
// Salon sahibinin onayladığı bilgiler: public/veri/onayli.json. Biçimi README'de.
let onay
const onayli = async l => { const d = await (onay ||= demo ? Promise.resolve({}) : json('/veri/onayli.json').catch(() => ({}))); return l.map(g => d[g.id] ? { ...g, ...d[g.id], id: g.id, onayli: true } : g) }
const demo = import.meta.env.MODE === 'demo'
let canli = !demo
export async function getir(il, ilce, tur, sayfa) {
  if (demoVeri[il.id]) return { kaynak: 'rehber', sonraki: null, salonlar: ayrintili(demoVeri[il.id], demoVeri['detay-' + il.id] || {}) }
  if (canli) try {
    const v = await json('/api/salonlar?' + new URLSearchParams({ il: il.id, ilce, tur, ...(sayfa && { sayfa }) }))
    return { kaynak: 'google', sonraki: v.sonraki, salonlar: v.salonlar.map(s => ({ ...s, kaynak: 'google' })) }
  } catch (e) { if (['503', '404', '200'].includes(e.message)) canli = false; else if (sayfa) throw e }
  if (!demo) try { const [v, d] = await Promise.all([json(`/salonlar/${il.id}.json`), json(`/detay/${il.id}.json`).catch(() => ({}))]); return { kaynak: 'rehber', sonraki: null, salonlar: await onayli(ayrintili(v, d)) } } catch { /* npm run salon çalışmamış */ }
  if (!demo) try { const v = await json(`/osm/${il.id}.json`); return { kaynak: 'osm', sonraki: null, salonlar: v.map(s => ({ ...s, kaynak: 'osm' })) } } catch { /* henüz indirilmemiş */ }
  return { kaynak: canli ? 'hata' : null, sonraki: null, salonlar: [] }
}
export const detay = id => json('/api/salon?id=' + encodeURIComponent(id.slice(2)))
export const ozet = () => demo ? Promise.resolve(demoVeri.ozet || null) : json('/salonlar/ozet.json').catch(() => json('/osm/ozet.json')).catch(() => null)
export const toplananFiyatlar = () => demo ? Promise.resolve({}) : json('/veri/fiyatlar.json').catch(() => ({}))
export const depo = { al: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, koy: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* depolama kapalı */ } } }
