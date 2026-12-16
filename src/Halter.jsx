import { motion, AnimatePresence } from 'motion/react'
import { maliyet, tl } from './data/salonlar.js'

export default function Halter({ f, ay }) {
  const c = maliyet(f, ay), n = Math.min(14, f.aidat ? Math.ceil(c.c / f.aidat) : 0)
  const p = !f.aidat ? [] : [...Array.from({ length: ay }, (_, i) => ['a', i]), ...(c.k ? [['k', 0]] : []), ...Array.from({ length: n }, (_, i) => ['c', i])]
  return <>
    <div className="halter" role="img" aria-label={`Aidat ${tl(c.a)}, kayıt ${tl(c.k)}, cayma ${tl(c.c)}`}>
      <AnimatePresence initial={false} mode="popLayout">{p.map(([t, i]) => <motion.i key={t + i} layout className={t}
        initial={{ x: 260, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 160, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 26 }} />)}</AnimatePresence>
      <u />
    </div>
    <dl className="toplam">{[['Aidat', c.a, 'a'], ['Kayıt', c.k, 'k'], ['Cayma', c.c, 'c'], ['Toplam', c.t, 't']].map(([ad, v, k]) => <div key={ad} className={k}><dt>{ad}</dt><dd>{f.aidat ? tl(v) : '–'}</dd></div>)}</dl>
  </>
}
