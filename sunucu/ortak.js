const sayac = new Map()
// Basit koruma. Sunucusuz ortamda her kopya ayrı sayar, asıl sınırı Google Cloud kotasından koy.
export function cokMu(req, sinir = 30) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0]
  const dk = Math.floor(Date.now() / 60000), s = sayac.get(ip)
  if (sayac.size > 5000) sayac.clear()
  if (!s || s.dk !== dk) { sayac.set(ip, { dk, n: 1 }); return false }
  return ++s.n > sinir
}
export const yazici = res => (kod, veri) => {
  res.statusCode = kod
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(veri))
}
