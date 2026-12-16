import { useState } from 'react'
import { motion } from 'motion/react'
import { iller, BOLGE } from './data/salonlar.js'

// Yalnızca il seçici. Google sonuçları bu haritaya işlenmez (Google şartları).
export default function Harita({ il, sec, bolge, sayi }) {
  const [u, setU] = useState(null), g = u || il
  return <div className="harita">
    <svg viewBox="18 130 1014 471" aria-hidden="true">
      <g className="golge" transform="translate(0 9)">{iller.map(i => <path key={i.id} d={i.d} />)}</g>
      {iller.map(i => <path key={i.id} d={i.d} className={`il b-${i.b}${bolge && i.b !== bolge ? ' sonuk' : ''}`}
        onClick={() => sec(i)} onPointerEnter={() => setU(i)} onPointerLeave={() => setU(null)} />)}
      <motion.g key={il.id} initial={{ y: 0 }} animate={{ y: -9 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="secili">
        <path d={il.d} transform="translate(0 9)" className="yan" /><path d={il.d} />
      </motion.g>
    </svg>
    <p className="tabela"><b>{String(g.plaka).padStart(2, '0')}</b><span>{g.ad}<small>{sayi?.[g.id] != null ? sayi[g.id].toLocaleString('tr-TR') + ' salon' : BOLGE[g.b]}</small></span></p>
  </div>
}
