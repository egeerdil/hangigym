import { useEffect, useRef, useState } from 'react'
import { detay, guvenli, maliyet, tl, SPOR, HIZMET, yol } from './data/salonlar.js'
import { WHATSAPP, wa, posta } from './data/ayar.js'

const Dis = ({ href, children }) => guvenli(href) ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <>{children}</>
export default function Salon({ g, ay, kapat, fiyatGir, hepsi = [], ac, sec, ekle }) {
  const ref = useRef(null), [d, setD] = useState(null), google = g.kaynak === 'google'
  useEffect(() => { ref.current.showModal() }, [])
  useEffect(() => { let a = true; if (google) detay(g.id).then(v => a && setD(v), () => {}); return () => { a = false } }, [g.id, google])
  const f = g.fiyat, c = f && maliyet(f, ay), var_ = [['sauna', 'Sauna'], ['havuz', 'Havuz'], ['dus', 'Duş'], ['oto', 'Otopark'], ['grup', 'Grup dersi dahil'], ['kadin', 'Kadınlara özel'], ['engelli', 'Tekerlekli sandalyeye uygun']].filter(([k]) => g[k]).map(x => x[1])
  const bilgi = [
    ['Adres', g.yer], ['Telefon', g.tel && <a href={'tel:' + g.tel.replace(/[^+\d]/g, '')}>{g.tel}</a>],
    ['Saatler', Array.isArray(g.saat) ? g.saat.map(s => <div key={s}>{s}</div>) : g.saat],
    ['Branşlar', g.spor?.map(x => SPOR[x] || x).join(', ')], ['Hizmetler', g.hizmet?.length > 0 && <ul className="hizmet">{g.hizmet.filter(k => HIZMET[k]).map(k => <li key={k}>{HIZMET[k]}</li>)}</ul>], ['Olanaklar', !g.hizmet?.length && var_.join(', ')], ['Squat rack', g.rack],
    ['Web sitesi', guvenli(g.web) && <Dis href={g.web}>{new URL(g.web).hostname.replace('www.', '')}</Dis>], ['Instagram', guvenli(g.insta) && <Dis href={g.insta}>{g.insta.split('/').filter(Boolean).pop()}</Dis>],
    ['Facebook', guvenli(g.fb) && <Dis href={g.fb}>Sayfayı aç</Dis>],
    ['Puan', g.puan && `${g.puan.toLocaleString('tr-TR')} (${g.yorum} değerlendirme)`],
    ['Üyelik', f ? `Aylık ${tl(f.aidat)}, kayıt ${tl(f.kayit)}, ${f.taahhut ? f.taahhut + ' ay taahhüt' : 'taahhütsüz'}. ${ay} ay gidip bırakırsan toplam ${tl(c.t)}` : guvenli(g.fiyatUrl) ? <Dis href={g.fiyatUrl}>Salonun sitesindeki fiyat sayfası</Dis> : 'Ücret henüz bilinmiyor'],
  ].filter(x => x[1])
  const tarif = g.lat != null ? `https://www.google.com/maps/dir/?api=1&destination=${g.lat},${g.lon}` : null
  const ara = g.lat != null && !google ? 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: 1, query: `${g.ad}, ${g.yer}` }) : null
  // Kuş uçuşu 3 km içindeki en yakın dört salon
  const yakin = g.lat == null ? [] : hepsi.filter(x => x.id !== g.id && x.lat != null).map(x => [x, Math.hypot((x.lon - g.lon) * 111.3 * Math.cos(g.lat * Math.PI / 180), (x.lat - g.lat) * 111.2)]).filter(x => x[1] < 3).sort((a, b) => a[1] - b[1]).slice(0, 4)
  return <dialog ref={ref} className="kart" onClose={kapat} onClick={e => e.target === ref.current && ref.current.close()} aria-labelledby="kart-ad">
    <header><div><h2 id="kart-ad">{g.ad}</h2>{g.onayli && <p>Bilgileri salon onayladı{g.onayTarih && `, ${g.onayTarih}`}</p>}</div><button onClick={() => ref.current.close()}>Kapat</button></header>
    <div className="govde">
      {d?.foto.length > 0 && <div className="foto">{d.foto.map(x => <figure key={x.ad}><img src={yol('/api/foto?ad=') + encodeURIComponent(x.ad)} alt={g.ad} loading="lazy" /><figcaption>{x.kisi.map(k => <Dis key={k.url} href={k.url}>{k.ad}</Dis>)}</figcaption></figure>)}</div>}
      {g.foto?.length > 0 && <div className="foto">{g.foto.map((x, i) => <figure key={x}><img src={yol(x)} alt={`${g.ad}, fotoğraf ${i + 1}`} loading="lazy" /></figure>)}</div>}
      <dl className="bilgi">{bilgi.map(([a, b]) => [<dt key={a}>{a}</dt>, <dd key={a + 1}>{b}</dd>])}</dl>
      <div className="eylem"><button className="dolu" style={{ margin: 0 }} onClick={fiyatGir}>{f ? 'Fiyatı düzelt' : 'Fiyatı biliyorum'}</button>{g.wa && <Dis href={'https://wa.me/' + g.wa}>Salona WhatsApp’tan yaz</Dis>}{ekle && <button aria-pressed={sec} className="sec" onClick={ekle}>{sec ? 'Karşılaştırmada' : 'Karşılaştır'}</button>}{ara && <Dis href={ara}>Google Maps’te fotoğraf ve yorumlar</Dis>}{tarif && <Dis href={tarif}>Yol tarifi</Dis>}{g.url && <Dis href={g.url}>{google ? 'Google Maps’te aç' : 'Kaydı gör veya düzelt'}</Dis>}</div>
      {d?.yorum.length > 0 && <><h3>Yorumlar</h3><p>Google’ın sıraladığı en alakalı yorumlar</p>{d.yorum.map((y, i) => <div key={i} className="gorus"><p><Dis href={y.kisi.url}>{y.kisi.ad}</Dis>, {y.puan}/5, {y.zaman}</p><p>{y.metin}</p></div>)}</>}
      {yakin.length > 0 && <><h3>Yakındaki salonlar</h3><ul className="yakin">{yakin.map(([x, m]) => <li key={x.id}><button className="ad" onClick={() => ac(x)}>{x.ad}</button><span>{m < 1 ? Math.max(10, Math.round(m * 100) * 10) + ' m' : m.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' km'}</span></li>)}</ul></>}
      {!google && <p className="sahip">{[['Bu salon benim', 'Bu salon bana ait, bilgilerini onaylamak istiyorum.'], ['Yanlış bilgi bildir', 'Bu salonun bilgisinde hata var: ']].map(([a, b]) => { const m = `Merhaba, HangiGym'deki ${g.ad} (${g.yer}) için yazıyorum. ${b}\nKayıt: ${g.id}`; return <a key={a} href={WHATSAPP ? wa(m) : posta(a, m)} target="_blank" rel="noopener noreferrer">{a}</a> })}</p>}
      {g.detayTarih && !g.onayli && <p className="uyari">Hizmetler ve saatler salonun kendi sitesinden, {g.detayTarih}. Değişmiş olabilir, gitmeden ara.</p>}
      <p className="uyari">{google ? <span translate="no" className="gmaps">Google Maps</span> : g.kaynak === 'rehber' ? <>Kaynak: <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a></> : <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap katkıcıları</a>}</p>
    </div></dialog>
}
