// Salonların kendi web sitelerinden çalışma saati, hizmet ve fiyat sayfası bağlantısı toplar: npm run detay
// Önce npm run salon çalışmış olmalı. Yarıda kalırsa tekrar çalıştır, kaldığı yerden sürer.
// robots.txt ile izin vermeyen sitelere girmez. Metin ve fotoğraf kopyalamaz, yalnızca bilgi çıkarır.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const DENEME = !!process.env.DENEME, BOT = 'HangiGymBot', UA = `${BOT}/0.5 (+https://hangigym.com)`
const iller = JSON.parse(await readFile(new URL('../src/data/iller.json', import.meta.url)))
const salonlar = new URL('../public/salonlar/', import.meta.url), hedef = new URL('../public/detay/', import.meta.url), durumYol = new URL('./detay-durum.json', import.meta.url)
await mkdir(hedef, { recursive: true })
const json = async (u, d) => { try { return JSON.parse(await readFile(u)) } catch { return d } }
const durum = process.argv.includes('--yenile') ? {} : await json(durumYol, {})
const BAYAT = 60 * 864e5, bugun = new Date().toLocaleDateString('tr-TR')

// Salonun kendi sitesi olmayan adresler
const DIS = /(^|\.)(facebook|instagram|twitter|x|youtube|tiktok|linkedin|google|goo|wa|whatsapp|linktr|bit|booking|tripadvisor|foursquare|yandex|sahibinden|armut|gov|bel|edu|k12)\.(com|me|ee|ly|gl|tr|gov|org|net)(\.tr)?$|business\.site$|^(share\.google|youtu\.be|g\.co|fbf\.bz|(hotmail|gmail|outlook)\.com|.*wikipedia\.org)$/i
const ozel = h => /^(localhost|.*\.local|\d+\.\d+\.\d+\.\d+|\[.*)$/i.test(h) && !DENEME
const HIZMET = {
  havuz: /yüzme havuzu|kapalı havuz|açık havuz|yarı olimpik/, sauna: /sauna/, buhar: /buhar odası|buhar banyosu/, hamam: /türk hamamı|hamam(?![a-zçğıöşü])/, dus: /(?<![a-zçğıöşü])duş(?![a-zçğıöşü])|duşlar/, oto: /otopark/,
  kadin: /(kadınlara|bayanlara|hanımlara) özel|sadece (kadın|bayan)/, grup: /grup ders|stüdyo ders/, pt: /personal trainer|kişisel antrenör|birebir (ders|antrenman)/, reformer: /reformer/, ems: /(?<![a-z])ems(?![a-z])/, rack: /squat rack|power rack/,
  yoga: /(?<![a-z])yoga/, pilates: /pilates/, zumba: /zumba/, spinning: /spinning/, crossfit: /cross ?fit/, boks: /(?<![a-z])boks|(?<![a-z])boxing/, kickboks: /kick ?bo(ks|x)/, dans: /dans ders|dans kurs/, cocuk: /çocuk (oyun|klüb|kulüb|jimnasti)/, diyet: /diyetisyen|beslenme danışman/, deneme: /ücretsiz deneme|deneme dersi|deneme antrenman/,
}
const kucuk = s => s.toLocaleLowerCase('tr')
const coz = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(+n, 0x10ffff))).replace(/&(nbsp|amp|quot|uuml|ouml|ccedil|Uuml|Ouml|Ccedil|ndash);/g, (_, k) => ({ nbsp: ' ', amp: '&', quot: '"', uuml: 'ü', ouml: 'ö', ccedil: 'ç', Uuml: 'Ü', Ouml: 'Ö', Ccedil: 'Ç', ndash: '-' })[k])
const metin = h => coz(h.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')

const uyu = ms => new Promise(r => setTimeout(r, ms))
async function al(u, tur = 'html') {
  let url = u
  for (let i = 0; i < 5; i++) {
    const a = new URL(url)
    if (!/^https?:$/.test(a.protocol) || ozel(a.hostname)) throw Error('adres')
    const r = await fetch(a, { redirect: 'manual', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': UA, 'Accept-Language': 'tr' } })
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { url = new URL(r.headers.get('location'), a).href; continue }
    if (!r.ok) throw Error(r.status)
    if (tur === 'html' && !/html/.test(r.headers.get('content-type') || '')) throw Error('tür')
    const p = []; let n = 0
    for await (const c of r.body) { p.push(c); n += c.length; if (n > 2e6) break }
    const b = Buffer.concat(p), k = /charset=["']?([\w-]+)/i.exec((r.headers.get('content-type') || '') + b.subarray(0, 2000).toString('latin1'))?.[1] || 'utf-8'
    let govde; try { govde = new TextDecoder(k).decode(b) } catch { govde = b.toString('utf8') }
    return { url, govde }
  }
  throw Error('yönlendirme')
}
// robots.txt: en uzun eşleşen kural geçerli, eşitlikte izin
async function robots(kok) {
  let t; try { t = (await al(kok + '/robots.txt', 'txt')).govde } catch (e) { if (/^4/.test(e.message)) return () => true; throw e }
  const g = []; let s = null, kural = true
  for (const l of t.split(/\r?\n/)) {
    const m = /^\s*([\w-]+)\s*:\s*([^#]*)/.exec(l); if (!m) continue
    const a = m[1].toLowerCase(), v = m[2].trim()
    if (a === 'user-agent') { if (kural) { g.push(s = { ad: [], k: [] }); kural = false } s.ad.push(v.toLowerCase()) } else if (s && (a === 'allow' || a === 'disallow')) { kural = true; if (v) s.k.push([a === 'allow', v]) } else if (s) kural = true
  }
  const biz = g.filter(x => x.ad.includes(BOT.toLowerCase())), k = (biz.length ? biz : g.filter(x => x.ad.includes('*'))).flatMap(x => x.k)
  return yol => { let en = [-1, true]; for (const [izin, v] of k) if (new RegExp('^' + v.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).test(yol) && (v.length > en[0] || (v.length === en[0] && izin))) en = [v.length, izin]; return en[1] }
}

const GUN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], GT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const st = s => /^([01]?\d|2[0-4])[:.][0-5]\d/.test(s || '') ? s.slice(0, 5).replace('.', ':') : null
function ldSaat(html) {
  for (const [, b] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; try { j = JSON.parse(b) } catch { continue }
    const yigin = [j]
    while (yigin.length) {
      const x = yigin.pop(); if (!x || typeof x !== 'object') continue
      const o = x.openingHoursSpecification
      if (o) {
        const s = Array(7).fill(null)
        for (const q of [o].flat()) { if (!q || q.validFrom) continue; const a = st(q.opens), c = st(q.closes); if (a && c) for (const g of [q.dayOfWeek].flat()) { const i = GUN.findIndex(d => String(g?.['@id'] || g).endsWith(d)); if (i >= 0) s[i] = a === c ? (a === '00:00' ? '24 saat' : null) : `${a}-${c}` } }
        if (s.filter(Boolean).length > 2) { const c = []; s.forEach((v, i) => { const e = c.at(-1); if (e && e[2] === v) e[1] = i; else c.push([i, i, v]) }); return c.filter(x => x[2]).map(([a, b, v]) => (a === b ? GT[a] : `${GT[a]}-${GT[b]}`) + ' ' + v).join(', ') }
      }
      yigin.push(...Object.values(x))
    }
  }
  return null
}
const G = 'hafta içi|hafta sonu|her gün|pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar'
function metinSaat(t) {
  for (const m of t.matchAll(/(çalışma|açılış|üyelik) saat/g)) {
    const p = t.slice(m.index, m.index + 320), s = [...p.matchAll(new RegExp(`((?:${G})(?:\\s*(?:-|–|ve|ile|,)\\s*(?:${G}))?)\\s*(?:günleri|arası)?\\s*:?\\s*([0-2]?\\d[:.][0-5]\\d)\\s*(?:-|–|ile)\\s*([0-2]?\\d[:.][0-5]\\d)`, 'g'))]
    if (s.length) return s.slice(0, 7).map(x => `${x[1][0].toLocaleUpperCase('tr')}${x[1].slice(1).replace(/\s*[-–]\s*/, '-')} ${x[2].replace('.', ':')}-${x[3].replace('.', ':')}`).join(', ')
  }
  return null
}
async function topla(web, tek) {
  const kok = new URL(web).origin, izin = await robots(kok)
  const a = new URL(web); if (!izin(a.pathname + a.search)) return { engel: 1 }
  const ilk = await al(web), ev = new URL(ilk.url).hostname.replace(/^www\./, '')
  if (DIS.test(ev)) return {}
  const izin2 = new URL(ilk.url).origin === kok ? izin : await robots(new URL(ilk.url).origin)
  if (!izin2(new URL(ilk.url).pathname)) return { engel: 1 }
  const bag = new Map()
  for (const [, h, y] of ilk.govde.matchAll(/<a\b[^>]*href=["']([^"'#]+)[^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(coz(h), ilk.url) } catch { continue }
    if (u.hostname.replace(/^www\./, '') !== ev || /\.(pdf|jpe?g|png|webp|zip|docx?)$/i.test(u.pathname) || !izin2(u.pathname + u.search)) continue
    u.hash = ''; if (u.href !== ilk.url && !bag.has(u.href)) bag.set(u.href, kucuk(metin(y) + ' ' + decodeURIComponent(u.pathname.replace(/%(?![\da-f]{2})/gi, ''))))
  }
  const ara = r => [...bag].filter(([, t]) => r.test(t) && !/blog|haber|magaza|mağaza|sepet|urun|ürün/.test(t)).map(x => x[0])
  const fiyat = ara(/fiyat|ücret(?!siz)|ucret(?!siz)|üyelik paket|uyelik-paket|paketler|pricing/)[0] || null
  const ek = !tek ? [] : [...new Set([ara(/hizmet|olanak|tesis|imkan|services|facilities/)[0], ara(/iletişim|iletisim|contact/)[0], ara(/ders|branş|brans|program/)[0]].filter(Boolean))].slice(0, 3)
  const sayfa = [ilk.govde]
  for (const u of ek) { await uyu(DENEME ? 0 : 400); try { sayfa.push((await al(u)).govde) } catch { /* bu sayfa açılmadı */ } }
  const t = sayfa.map(s => kucuk(metin(s))).join(' \n '), h = Object.keys(HIZMET).filter(k => HIZMET[k].test(t))
  let saat = null; for (const s of sayfa) saat ||= ldSaat(s)
  const ig = /instagram\.com\/([a-z0-9_.]{3,30})\/?["'?]/gi; let insta = null
  if (tek) for (const [, ad] of sayfa.join(' ').matchAll(ig)) if (!/^(p|reel|reels|explore|accounts|stories|tv|share|embed\.js)$/i.test(ad)) { insta = 'https://www.instagram.com/' + ad; break }
  return { ...(h.length && { h }), ...((saat ||= metinSaat(t)) && { saat }), ...(fiyat && { fiyat }), ...(insta && { insta }) }
}

// --- Hangi siteye bakılacak: birden çok şubenin paylaştığı ana sayfalar atlanır, şubeler karışmasın ---
const hepsi = []; for (const { id } of iller) for (const g of await json(new URL(id + '.json', salonlar), [])) if (g.web) hepsi.push({ il: id, id: g.id, web: g.web })
if (!hepsi.length) throw Error('Salon listesi yok. Önce npm run salon çalıştır.')
const alan = u => new URL(u).hostname.replace(/^www\./, ''), say = f => hepsi.reduce((m, g) => m.set(f(g), (m.get(f(g)) || 0) + 1), new Map())
const sAlan = say(g => alan(g.web)), sWeb = say(g => g.web)
const uygun = hepsi.filter(g => !DIS.test(alan(g.web)) && !ozel(new URL(g.web).hostname) && (sAlan.get(alan(g.web)) === 1 || (sWeb.get(g.web) === 1 && new URL(g.web).pathname.length > 1)))
const sira = uygun.filter(g => !(durum[g.id]?.web === g.web && !(durum[g.id].hata < 2) && Date.now() - durum[g.id].z < BAYAT))
console.log(`${uygun.length} salon sitesi var, ${sira.length} tanesine bakılacak. Durdurmak için Ctrl + C, tekrar çalıştırınca kaldığı yerden sürer.`)
async function kaydet() {
  const c = Object.fromEntries(iller.map(i => [i.id, {}])); let n = 0
  for (const g of uygun) { const d = durum[g.id]?.d; if (d && (d.h || d.saat || d.fiyat || d.insta)) { c[g.il][g.id] = { ...d, t: durum[g.id].t }; n++ } }
  for (const [il, v] of Object.entries(c)) await writeFile(new URL(il + '.json', hedef), JSON.stringify(v))
  await writeFile(durumYol, JSON.stringify(durum)); return n
}
let bitti = 0, acilmadi = 0, kayit = Promise.resolve(); const mesgul = new Set()
const isci = async () => {
  while (sira.length) {
    // Aynı siteye aynı anda iki istek gitmesin
    const i = sira.findIndex(g => !mesgul.has(alan(g.web))); if (i < 0) { await uyu(200); continue }
    const [g] = sira.splice(i, 1), a = alan(g.web); mesgul.add(a)
    let d = {}, hata = 0; try { d = await topla(g.web, sAlan.get(a) === 1) } catch (e) { if (DENEME) console.log(g.web, e); acilmadi++; hata = (durum[g.id]?.hata || 0) + 1 }
    if (acilmadi >= 60 && acilmadi === bitti + 1) { console.log('Hiçbir site açılmıyor. İnternet bağlantını kontrol edip tekrar çalıştır. Kayıtlara dokunulmadı.'); process.exit(1) }
    mesgul.delete(a); durum[g.id] = { web: g.web, z: Date.now(), t: bugun, d: hata && durum[g.id]?.d || d, ...(hata && { hata }) }
    if (++bitti % 100 === 0) { console.log(`${bitti} bakıldı, ${sira.length} kaldı`); kayit = kayit.then(kaydet) }
  }
}
await Promise.all(Array.from({ length: 16 }, isci)); await kayit
const n = await kaydet(), v = uygun.map(g => durum[g.id]?.d || {})
console.log(`\nBitti: ${n} salonun ayrıntısı var. Saati bilinen ${v.filter(d => d.saat).length}, hizmeti bilinen ${v.filter(d => d.h).length}, fiyat sayfası olan ${v.filter(d => d.fiyat).length}. Bu turda açılmayan site: ${acilmadi}.`)
process.exit(0)
