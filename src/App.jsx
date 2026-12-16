import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import Halter from './Halter.jsx'
import Karsilastir from './Karsilastir.jsx'
import Salon from './Salon.jsx'
import { adres } from './Kok.jsx'
import { iller, ILCE, TUR, SPOR, HIZMET, ozet, getir, toplananFiyatlar, maliyet, tl, kucuk, depo } from './data/salonlar.js'

const bul = id => iller.find(i => i.id === id)
const SUZ = { tel: ['Telefonu olan', g => g.tel], saat: ['Saatleri bilinen', g => g.saat], fiyatUrl: ['Fiyat sayfası olan', g => g.fiyatUrl], deneme: ['Deneme dersi', g => g.hizmet?.includes('deneme')], pt: ['Kişisel antrenör', g => g.hizmet?.includes('pt')], fiyat: ['Fiyatı bilinen', g => g.fiyat], serbest: ['Taahhütsüz', g => g.fiyat && !g.fiyat.taahhut], rack: ['4+ rack', g => g.rack >= 4], grup: ['Grup dersi dahil', g => g.grup], havuz: ['Havuz', g => g.havuz], sauna: ['Sauna', g => g.sauna], dus: ['Duş', g => g.dus], kadin: ['Kadınlara özel alan', g => g.kadin], oto: ['Otopark', g => g.oto] }
const SIRA = { toplam: ['Toplam maliyet', (g, m) => g.fiyat ? maliyet(g.fiyat, m).t : Infinity], aidat: ['Aylık aidat', g => g.fiyat?.aidat ?? Infinity], cayma: ['Cayma bedeli', (g, m) => g.fiyat ? maliyet(g.fiyat, m).c : Infinity], puan: ['Puan', g => -(g.puan ?? 0)] }
const SORU = [['Cayma bedeli nasıl hesaplanıyor?', 'Formülü sözleşmede göster de.'], ['Bugün imzalarsam toplam ne öderim?', 'Aidat, kayıt ve kart ücreti dahil.'], ['Üyeliği kaç gün dondurabilirim?', 'Rapor isteniyor mu, ücreti var mı?'], ['Taahhüt bitince ne oluyor?', 'Kendiliğinden yenileniyor mu, hangi fiyattan?'], ['Grup dersleri dahil mi?', 'Kontenjan ve rezervasyon kuralını da sor.'], ['Akşam 7’de gelebilir miyim?', 'Deneme gününü kalabalık saate iste.']]
const kaydir = id => document.getElementById(id)?.scrollIntoView()
const BOS = { ad: '', aidat: 0, kayit: 0, taahhut: 0, cayma: { tur: 'ay', d: 0 } }

export default function App({ ilk, git }) {
  const [il, setIl] = useState(ilk.il), [ilce, setIlce] = useState(ilk.ilce)
  const [v, setV] = useState({ durum: 'bekle', salonlar: [] }), [taban, setTaban] = useState({}), [benim, setBenim] = useState(() => depo.al('hg-fiyatlar', {}))
  const [ay, setAy] = useState(5), [q, setQ] = useState(''), [sira, setSira] = useState('toplam'), [suz, setSuz] = useState([]), [sec, setSec] = useState([])
  const [hesap, setHesap] = useState(BOS), [hedef, setHedef] = useState(null), [mesaj, setMesaj] = useState(''), [kopya, setKopya] = useState('Soruları kopyala')
  const [tur, setTur] = useState(ilk.tur), [acik, setAcik] = useState(null), [oz, setOz] = useState(null), [kac, setKac] = useState(40)
  const istek = useRef(0), ilceRef = useRef(ilk.ilce)

  const ilSec = useCallback(i => { setIl(i); setIlce(''); setTur(''); setQ(''); setSuz([]); scrollTo({ top: 0, behavior: 'instant' }) }, [])
  useEffect(() => { depo.koy('hg-il', il.id); document.title = `${ilce ? ilce + ', ' : ''}${il.ad} ${tur ? TUR[tur].toLocaleLowerCase('tr') : 'spor'} salonları | HangiGym`; try { history.replaceState(null, '', adres(il.id, ilce, tur)) } catch { /* çerçeve izin vermiyor */ } }, [il, ilce, tur])
  useEffect(() => { if (ilk.bolum && v.durum === 'tamam') { document.getElementById(ilk.bolum)?.scrollIntoView({ behavior: 'instant' }); ilk.bolum = '' } }, [ilk, v.durum])
  useEffect(() => { toplananFiyatlar().then(setTaban); ozet().then(setOz) }, [])
  useEffect(() => { const n = ++istek.current; setV({ durum: 'bekle', salonlar: [] }); getir(il, ilceRef.current, tur).then(r => n === istek.current && setV({ durum: 'tamam', ...r })) }, [il, tur])
  useEffect(() => { ilceRef.current = ilce }, [ilce])
  const google = v.kaynak === 'google', rehber = v.kaynak === 'rehber'
  useEffect(() => setKac(40), [il, ilce, tur, q, suz, sira])
  const ilceler = useMemo(() => { const s = {}; if (rehber) for (const g of v.salonlar) s[g.ilce] = (s[g.ilce] || 0) + 1; return Object.entries(s).sort((a, b) => a[0].localeCompare(b[0], 'tr')) }, [v, rehber])
  const ilceSec = async i => { setIlce(i); if (!google) return; const n = ++istek.current; setV(x => ({ ...x, durum: 'bekle' })); const r = await getir(il, i, tur); if (n === istek.current) setV({ durum: 'tamam', ...r }) }
  const dahaFazla = async () => { const n = istek.current; try { const r = await getir(il, ilce, tur, v.sonraki); if (n === istek.current) setV(x => ({ ...x, ...r, salonlar: [...x.salonlar, ...r.salonlar] })) } catch { setMesaj('Devamı yüklenemedi, tekrar dene.') } }

  const fiyatla = useCallback(g => { const f = benim[g.id] || taban[g.id]; const { ozellik, ...fy } = f || {}; return f ? { ...g, ...ozellik, fiyat: fy, benim: !!benim[g.id] } : g }, [benim, taban])
  const liste = useMemo(() => v.salonlar.map(fiyatla).filter(g => kucuk(g.ad + ' ' + g.yer).includes(kucuk(q.trim())) && (google || !ilce || (g.ilce ? g.ilce === ilce : kucuk(g.yer).includes(kucuk(ilce)))) && (google || !tur || g.spor?.includes(tur)) && suz.every(k => SUZ[k][1](g)))
    .sort((a, b) => { const x = SIRA[sira][1](a, ay), y = SIRA[sira][1](b, ay); return x === y ? 0 : x - y }), [v, fiyatla, q, ilce, tur, suz, sira, ay, google])
  const vitrin = v.salonlar.filter(g => g.vitrin && (!ilce || g.ilce === ilce)).slice(0, 3)
  const gorunen = liste.slice(0, kac)
  const mx = Math.max(1, ...liste.filter(g => g.fiyat).map(g => maliyet(g.fiyat, ay).t)), secili = sec.map(fiyatla)
  const suzler = Object.entries(SUZ).filter(([, [, f]]) => v.salonlar.some(g => f(fiyatla(g))))
  const ekle = g => setSec(s => s.some(x => x.id === g.id) ? s.filter(x => x.id !== g.id) : [...s, g].slice(-3))
  const num = (k, max) => e => setHesap(h => ({ ...h, [k]: Math.min(max, Math.max(0, +e.target.value || 0)) }))
  const fiyatGir = g => { setHedef(g); setHesap({ ...(g.fiyat || BOS), ad: g.ad }); setMesaj(''); kaydir('hesapla') }
  const kaydet = () => { const { ad, ...f } = hesap; const y = { ...benim, [hedef.id]: f }; setBenim(y); depo.koy('hg-fiyatlar', y); setMesaj(`${ad} için fiyat kaydedildi. Şimdilik yalnızca bu tarayıcıda görünür.`) }
  const unut = () => { const y = { ...benim }; delete y[hedef.id]; setBenim(y); depo.koy('hg-fiyatlar', y); setMesaj('Girdiğin fiyat silindi.') }

  return <>
    <header className="vitrin"><div className="ic">
      <nav aria-label="Ana menü"><a className="marka" href="#" onClick={e => { e.preventDefault(); git() }}>HangiGym</a>{[['salonlar', 'Salonlar'], ['karsilastir', 'Karşılaştır'], ['hesapla', 'Hesapla'], ['sorular', 'Sor']].map(([h, a]) => <button key={h} onClick={() => kaydir(h)}>{a}</button>)}</nav>
      <div className="giris"><h1>{ilce || il.ad} {tur ? TUR[tur] : 'spor'} salonları</h1>
        <div><label className="ilsec" htmlFor="il">İl<select id="il" value={il.id} onChange={e => ilSec(bul(e.target.value))}>{iller.map(i => <option key={i.id} value={i.id}>{i.ad}</option>)}</select></label></div></div>
    </div></header>

    <section id="salonlar" className="bant"><div className="ic">
      <div className="baslik"><h2>Salonlar</h2><label htmlFor="ay" className="ay"><span><b>{ay} ay</b> gidip bırakırsam</span><input id="ay" type="range" min="1" max="12" value={ay} onChange={e => setAy(+e.target.value)} /></label></div>
      {v.kaynak === 'osm' && <p className="uyari">Salon bilgileri: <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap katkıcıları</a>{oz?.tarih && `, ${oz.tarih} tarihinde alındı`}</p>}
      {rehber && <p className="uyari">{liste.length.toLocaleString('tr-TR')} salon. Kaynak: <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a>{oz?.tarih && `, ${oz.tarih}`}. Kapanan veya taşınan salon olabilir, gitmeden önce ara.</p>}
      {google && <p className="uyari"><span translate="no" className="gmaps">Google Maps</span></p>}
      {!rehber && ILCE[il.id] && <div className="cipler ilceler" role="group" aria-label="İlçeler">{['', ...ILCE[il.id]].map(i => <button key={i} aria-pressed={ilce === i} onClick={() => ilceSec(i)}>{i || 'Tüm ilçeler'}</button>)}</div>}
      {v.salonlar.length + (tur ? 1 : 0) > 0 && <div className="cipler" role="group" aria-label="Branş">{Object.entries(TUR).map(([k, a]) => <button key={k} aria-pressed={tur === k} onClick={() => setTur(k)}>{a}</button>)}</div>}
      {v.salonlar.length > 0 && <div className="arac"><input id="ara" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Salon veya adres ara" aria-label="Salon veya adres ara" />{ilceler.length > 1 && <label htmlFor="ilce">İlçe<select id="ilce" value={ilce} onChange={e => setIlce(e.target.value)}><option value="">Tüm ilçeler</option>{ilceler.map(([a, n]) => <option key={a} value={a}>{a} ({n})</option>)}</select></label>}<label htmlFor="sira">Sırala<select id="sira" value={sira} onChange={e => setSira(e.target.value)}>{Object.entries(SIRA).filter(([k]) => k !== 'puan' || google).map(([k, [a]]) => <option key={k} value={k}>{a}</option>)}</select></label></div>}
      {suzler.length > 0 && <div className="cipler" role="group" aria-label="Özellikler">{suzler.map(([k, [a]]) => <button key={k} aria-pressed={suz.includes(k)} onClick={() => setSuz(s => s.includes(k) ? s.filter(x => x !== k) : [...s, k])}>{a}</button>)}</div>}
      {liste.some(g => g.fiyat) && <p className="anahtar"><i className="a" />Aidat<i className="k" />Kayıt<i className="c" />Cayma</p>}
      {vitrin.length > 0 && <aside className="one" aria-label="Reklam"><p>Reklam</p>{vitrin.map(g => <div key={g.id}><button className="ad" onClick={() => setAcik(g)}>{g.ad}</button><span>{g.yer}</span></div>)}</aside>}
      <div className="liste" aria-busy={v.durum === 'bekle'}>{gorunen.map(g => { const c = g.fiyat && maliyet(g.fiyat, ay), s = sec.some(x => x.id === g.id)
        return <motion.article layout="position" key={g.id} transition={{ duration: .25 }}>
          <div><h3><button className="ad" onClick={() => setAcik(g)}>{g.ad}</button></h3>{g.onayli && <p className="onay">Salon onayladı</p>}<p>{g.yer}{g.puan ? `, ${g.puan.toLocaleString('tr-TR')} puan (${g.yorum})` : ''}</p>{g.spor?.length > 0 && <p>{g.spor.map(x => SPOR[x] || x).join(', ')}</p>}{g.hizmet?.length > 0 && <p className="hiz">{g.hizmet.filter(k => HIZMET[k] && !g.spor.includes(k)).slice(0, 4).map(k => HIZMET[k]).join(', ')}</p>}{g.katki?.length > 0 && <p>{g.katki.join(', ')}</p>}</div>
          {c ? <div className="para"><p className="ust"><span>Aylık {tl(g.fiyat.aidat)}</span><strong>{tl(c.t)}</strong></p>
            <div className="cubuk">{['a', 'k', 'c'].map(k => <motion.i key={k} className={k} initial={false} animate={{ width: c[k] / mx * 100 + '%' }} transition={{ type: 'spring', stiffness: 220, damping: 28 }} />)}</div>
            <p>{g.fiyat.taahhut ? g.fiyat.taahhut + ' ay taahhüt' : 'Taahhüt yok'}, {c.c ? `o gün çıkış ${tl(c.c)}` : 'çıkış bedelsiz'}{g.benim && '. Senin girdiğin fiyat'}</p></div>
            : <div className="para">{g.saat && typeof g.saat === 'string' && <p>{g.saat}</p>}{g.tel && <p><a href={'tel:' + g.tel.replace(/[^+\d]/g, '')}>{g.tel}</a></p>}{g.fiyatUrl ? <p><a href={g.fiyatUrl} target="_blank" rel="noopener noreferrer">Fiyatı salonun sitesinde gör</a></p> : <p>Üyelik ücreti henüz bilinmiyor.</p>}</div>}
          <div className="dugme"><button aria-pressed={s} className="sec" onClick={() => ekle(g)}>{s ? 'Seçildi' : 'Karşılaştır'}</button><button className="yazi" onClick={() => fiyatGir(g)}>{c ? 'Fiyatı düzelt' : 'Fiyatı biliyorum'}</button></div>
        </motion.article> })}
        {!liste.length && <p className="bos">{v.durum === 'bekle' ? 'Salonlar yükleniyor…' : v.kaynak === 'hata' ? 'Salonlar şu an yüklenemedi. Biraz sonra yeniden dene.' : v.salonlar.length ? 'Bu aramaya uyan salon yok. Bir filtreyi kaldır veya komşu illere bak.' : `${il.ad} için henüz salon kaydı yok.`}</p>}</div>
      {liste.length > kac && <button className="dolu" onClick={() => setKac(k => k + 40)}>Daha fazla salon ({(liste.length - kac).toLocaleString('tr-TR')})</button>}
      {v.sonraki && liste.length <= kac && <button className="dolu" onClick={dahaFazla}>Daha fazla salon</button>}
      <div className="komsu"><span>Komşu iller</span>{il.komsu.map(bul).filter(Boolean).map(i => <button key={i.id} className="yazi" onClick={() => ilSec(i)}>{i.ad}</button>)}</div>
    </div></section>

    <section id="karsilastir" className="bant acik"><div className="ic"><h2>Yan yana karşılaştır</h2><Karsilastir s={secili} ay={ay} cikar={ekle} /></div></section>

    <section id="hesapla" className="bant sari"><div className="ic">
      <h2>{hedef ? hedef.ad : 'Kendi sözleşmeni tart'}</h2><p>{hedef ? 'Bildiğin rakamları yaz, listeye işlensin.' : 'Rakamları gir, kaçıncı ayda bırakmanın kaça patladığını gör.'}</p>
      <div className="tarti"><form onSubmit={e => { e.preventDefault(); if (hedef) kaydet() }}>
        <label htmlFor="ha">Aylık aidat (TL)<input id="ha" type="number" inputMode="numeric" min="1" max="100000" required value={hesap.aidat || ''} onChange={num('aidat', 1e5)} /></label>
        <label htmlFor="hk">Kayıt (TL)<input id="hk" type="number" inputMode="numeric" min="0" value={hesap.kayit} onChange={num('kayit', 1e5)} /></label>
        <label htmlFor="ht">Taahhüt (ay)<input id="ht" type="number" inputMode="numeric" min="0" max="36" value={hesap.taahhut} onChange={num('taahhut', 36)} /></label>
        <label htmlFor="hy">Cayma hesabı<select id="hy" value={hesap.cayma.tur} onChange={e => setHesap(h => ({ ...h, cayma: { tur: e.target.value, d: 0 } }))}><option value="ay">Aidat sayısı</option><option value="oran">Kalan ayların yüzdesi</option><option value="tl">Sabit tutar</option></select></label>
        <label htmlFor="hd">{{ ay: 'Kaç aidat', oran: 'Yüzde', tl: 'Tutar (TL)' }[hesap.cayma.tur]}<input id="hd" type="number" inputMode="numeric" min="0" value={hesap.cayma.d} onChange={e => setHesap(h => ({ ...h, cayma: { ...h.cayma, d: Math.min({ ay: 36, oran: 100, tl: 5e5 }[h.cayma.tur], Math.max(0, +e.target.value || 0)) } }))} /></label>
        <label htmlFor="hm">{ay}. ayda bırakırsam<input id="hm" type="range" min="1" max="12" value={ay} onChange={e => setAy(+e.target.value)} /></label>
        {hedef && <div className="dugmeler"><button className="siyah">Fiyatı kaydet</button>{benim[hedef.id] && <button type="button" className="yazi" onClick={unut}>Girdiğimi sil</button>}<button type="button" className="yazi" onClick={() => { setHedef(null); setMesaj('') }}>Serbest hesapla</button></div>}
        <p role="status">{mesaj}</p></form>
        <div><Halter f={hesap} ay={ay} /></div></div>
    </div></section>

    <section id="sorular" className="bant"><div className="ic"><div className="baslik"><h2>İmzalamadan önce altı soru</h2><button onClick={() => navigator.clipboard.writeText(SORU.map(s => '- ' + s.join(' ')).join('\n')).then(() => setKopya('Kopyalandı'), () => setKopya('Kopyalanamadı'))}>{kopya}</button></div>
      <ul className="sorular">{SORU.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul></div></section>

    {acik && <Salon key={acik.id} g={fiyatla(acik)} ay={ay} hepsi={v.salonlar} ac={setAcik} sec={sec.some(x => x.id === acik.id)} ekle={() => ekle(acik)} kapat={() => setAcik(null)} fiyatGir={() => { setAcik(null); fiyatGir(fiyatla(acik)) }} />}
    <footer className="vitrin"><div className="ic"><b className="marka">HangiGym</b><p><a href="#isletmeler" onClick={e => { e.preventDefault(); git('isletmeler') }}>Salonlar için hizmetler</a></p><p>Hesaplar bilgi amaçlıdır, bağlayıcı olan kendi sözleşmendir.</p><p>İl sınırları: turkey-map-react, MIT lisansı. İlçe sınırları: <a href="https://www.openstreetmap.org/copyright" style={{ color: 'inherit' }}>© OpenStreetMap katkıcıları</a>.</p></div></footer>
  </>
}
