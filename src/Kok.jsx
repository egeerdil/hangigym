import { useCallback, useEffect, useState } from 'react'
import App from './App.jsx'
import Giris from './Giris.jsx'
import Isletmeler from './Isletmeler.jsx'
import { iller, TUR } from './data/salonlar.js'

// Adres: #istanbul/Kadıköy/pilates. Boşsa giriş sayfası.
export const adres = (il, ilce = '', tur = '') => '#' + [il, encodeURIComponent(ilce), tur].join('/').replace(/\/+$/, '')
function oku() {
  if (location.hash === '#isletmeler') return { sayfa: 'isletmeler' }
  const [a, b = '', c = ''] = location.hash.slice(1).split('/'), il = iller.find(i => i.id === a)
  let ilce = ''; try { ilce = decodeURIComponent(b) } catch { /* bozuk adres */ }
  return il ? { il, ilce, tur: c in TUR ? c : '' } : null
}
export default function Kok() {
  const [s, setS] = useState(() => ({ n: 0, yol: oku() }))
  useEffect(() => { const f = () => setS(x => ({ n: x.n + 1, yol: oku() })); addEventListener('popstate', f); return () => removeEventListener('popstate', f) }, [])
  const git = useCallback((il, ilce = '', tur = '', bolum = '') => {
    try { history.pushState(null, '', il ? adres(il, ilce, tur) : location.pathname + location.search) } catch { /* çerçeve izin vermiyor */ }
    setS(x => ({ n: x.n + 1, yol: il === 'isletmeler' ? { sayfa: il } : il ? { il: iller.find(i => i.id === il), ilce, tur, bolum } : null }))
    scrollTo({ top: 0, behavior: 'instant' })
  }, [])
  if (s.yol?.sayfa) return <Isletmeler git={git} />
  return s.yol ? <App key={s.n} ilk={s.yol} git={git} /> : <Giris git={git} />
}
