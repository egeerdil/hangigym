import { useEffect, useRef, useState } from 'react'
import { maliyet, tl, SPOR } from './data/salonlar.js'

function Egri({ s, ay }) {
  const ref = useRef(null), [w, setW] = useState(700)
  useEffect(() => { const o = new ResizeObserver(e => setW(e[0].contentRect.width)); o.observe(ref.current); return () => o.disconnect() }, [])
  const H = 300, L = 8, R = w < 520 ? 104 : 170, T = 26, B = 34, mx = Math.max(...s.flatMap(g => Array.from({ length: 12 }, (_, i) => maliyet(g.fiyat, i + 1).t))) * 1.05
  const X = m => L + (m - 1) / 11 * (w - L - R), Y = v => T + (1 - v / mx) * (H - T - B)
  // Uç etiketleri üst üste binmesin
  const uc = s.map((g, i) => ({ i, ad: g.ad, v: maliyet(g.fiyat, 12).t })).sort((a, b) => b.v - a.v)
  uc.forEach((e, i) => { e.y = Math.max(Y(e.v), i ? uc[i - 1].y + 38 : 0) })
  const tas = uc.length ? Math.max(0, uc.at(-1).y - (H - B - 8)) : 0
  return <div ref={ref} className="egri"><svg width={w} height={H} role="img" aria-label="Aylara göre, o ay bırakırsan ödeyeceğin toplam">
    <line x1={X(ay)} x2={X(ay)} y1={T} y2={H - B} className="simdi" /><text x={X(ay)} y={15} textAnchor={ay < 3 ? 'start' : ay > 10 ? 'end' : 'middle'}>{ay}. ay</text>
    <line x1={L} x2={w - R} y1={H - B} y2={H - B} className="taban" />
    {[1, 3, 6, 9, 12].map(m => <text key={m} x={X(m)} y={H - 10} textAnchor={m === 1 ? 'start' : 'middle'}>{m}{m === 12 ? ' ay' : ''}</text>)}
    {s.map((g, i) => <g key={g.id} className={'s' + i}><polyline points={Array.from({ length: 12 }, (_, m) => `${X(m + 1)},${Y(maliyet(g.fiyat, m + 1).t)}`).join(' ')} /><circle cx={X(ay)} cy={Y(maliyet(g.fiyat, ay).t)} r="6" /></g>)}
    {uc.map(e => <text key={e.i} x={w - R + 12} y={e.y - tas} className={'uc s' + e.i}><tspan>{e.ad.length > (R < 120 ? 13 : 22) ? e.ad.slice(0, R < 120 ? 12 : 21) + '…' : e.ad}</tspan><tspan x={w - R + 12} dy="17">{tl(e.v)}</tspan></text>)}
  </svg></div>
}
const vy = v => v == null ? '?' : v ? 'Var' : 'Yok'
export default function Karsilastir({ s, ay, cikar }) {
  if (!s.length) return <p className="bos">Henüz salon seçmedin. Listeden en fazla üç salonu karşılaştırmaya ekle.</p>
  const F = (f, d) => g => g.fiyat ? f(g.fiyat) : d
  const R = [
    [`${ay} ay toplam`, F(f => tl(maliyet(f, ay).t), '?'), F(f => -maliyet(f, ay).t, null), 'iri'], ['Aylık aidat', F(f => tl(f.aidat), '?'), F(f => -f.aidat, null)],
    ['Kayıt', F(f => tl(f.kayit), '?'), F(f => -f.kayit, null)], ['Taahhüt', F(f => f.taahhut ? f.taahhut + ' ay' : 'Yok', '?'), F(f => -f.taahhut, null)],
    [`${ay}. ayda cayma`, F(f => tl(maliyet(f, ay).c), '?'), F(f => -maliyet(f, ay).c, null)], ['Google Maps puanı', g => g.puan ?? '?', g => g.puan ?? null],
    ['Açık saatler', g => typeof g.saat === 'string' ? g.saat : g.saat ? g.saat.join(', ') : '?', () => null], ['Branşlar', g => g.spor?.length ? g.spor.map(x => SPOR[x] || x).join(', ') : '?', () => null],
    ['Dondurma', g => g.dondur == null ? '?' : g.dondur ? g.dondur + ' gün' : 'Yok', g => g.dondur ?? null], ['Squat rack', g => g.rack ?? '?', g => g.rack ?? null], ['19.00 doluluk', g => g.dolu == null ? '?' : '%' + g.dolu, g => g.dolu == null ? null : -g.dolu],
    ...[['Grup dersi dahil', 'grup'], ['Havuz', 'havuz'], ['Sauna', 'sauna'], ['Duş', 'dus'], ['Otopark', 'oto'], ['Kadınlara özel alan', 'kadin']].map(([n, k]) => [n, g => vy(g[k]), g => g[k] ?? null]),
  ].filter(([, v]) => s.some(g => v(g) !== '?'))
  const fiyatli = s.filter(g => g.fiyat)
  return <>
    {fiyatli.length > 0 && <><h3>O ay bırakırsan toplam ne ödersin</h3><Egri s={fiyatli} ay={ay} /></>}
    <table><thead><tr><td />{s.map(g => <th key={g.id} scope="col">{g.ad}<button className="sil" onClick={() => cikar(g)} aria-label={`${g.ad} çıkar`}>Çıkar</button></th>)}</tr></thead>
      <tbody>{R.map(([n, v, p, c]) => { const z = s.map(p), d = z.filter(x => x != null), b = Math.max(...d), fark = d.length > 1 && Math.min(...d) < b
        return <tr key={n} className={c}><th scope="row">{n}</th>{s.map((g, i) => <td key={g.id} className={fark && z[i] === b ? 'iyi' : undefined}>{v(g)}</td>)}</tr> })}</tbody></table>
  </>
}
