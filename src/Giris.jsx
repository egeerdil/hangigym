import { useEffect, useState } from 'react'
import Harita from './Harita.jsx'
import { adres } from './Kok.jsx'
import { iller, TUR, ozet, depo } from './data/salonlar.js'

const bul = id => iller.find(i => i.id === id), say = n => n.toLocaleString('tr-TR')
const alfabe = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))
const PLAKA = ['fitness', 'pilates', 'yoga', 'kickboxing', 'crossfit']
const ADIM = [['İlçeni seç', 'Salonların adresini, telefonunu ve branşını gör. Yol tarifini aç, gitmeden ara.'], ['Üç salonu yan yana koy', 'Olanakları, taahhüdü ve bilinen fiyatları aynı tabloda karşılaştır.'], ['Çıkışı hesapla', 'Salonun verdiği aidatı ve cayma şartını yaz. Kaçıncı ayda bırakırsan ne ödeyeceğini imzadan önce gör.']]
const SSS = [
  ['HangiGym ücretli mi?', 'Hayır. Aramak, karşılaştırmak ve hesaplamak ücretsiz. Üyelik de açmıyorsun.'],
  ['Salon bilgileri nereden geliyor?', <>Açık bir harita verisi olan <a href="https://docs.overturemaps.org/attribution/">Overture Maps</a>’ten. Kapanan veya taşınan salonlar listede kalmış olabilir, bu yüzden gitmeden önce ara.</>],
  ['Üyelik ücretleri neden çoğu salonda yok?', 'Salonların çoğu fiyatını açıkça yayınlamıyor. Bilmediğimiz fiyatı tahmin etmiyoruz, “henüz bilinmiyor” yazıyoruz.'],
  ['Salonun söylediği fiyatı girebilir miyim?', 'Evet. Salonun yanındaki “Fiyatı biliyorum” düğmesine bas. Girdiğin rakam şimdilik yalnızca senin tarayıcında görünür.'],
  ['Salonumun bilgisi yanlış, nasıl düzeltirim?', 'Salonun sayfasını aç, “Bu salon benim” veya “Yanlış bilgi bildir” bağlantısına bas. Düzeltme ücretsiz.'],
]

export default function Giris({ git }) {
  const [oz, setOz] = useState(null), [il, setIl] = useState(() => bul(depo.al('hg-il', '')) || bul('istanbul')), [ilce, setIlce] = useState(''), [tur, setTur] = useState('')
  useEffect(() => { document.title = 'HangiGym: Türkiye spor salonu rehberi'; ozet().then(setOz) }, [])
  const toplam = oz?.sayi ? Object.values(oz.sayi).reduce((a, b) => a + b, 0) : 0, ilceler = Object.keys(oz?.ilce?.[il.id] || {}).sort((a, b) => a.localeCompare(b, 'tr'))
  const bag = (i, c = '', t = '') => ({ href: adres(i, c, t), onClick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); git(i, c, t) } })
  const buyuk = oz?.ilce ? Object.entries(oz.sayi).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => bul(k)) : []
  const enCok = Math.max(1, ...PLAKA.map(k => oz?.tur?.[k] || 0))
  return <>
    <header className="vitrin ana"><div className="ic">
      <nav aria-label="Ana menü"><a className="marka" href="#" onClick={e => { e.preventDefault(); scrollTo(0, 0) }}>HangiGym</a>{[['sehirler', 'Şehirler'], ['nasil', 'Nasıl çalışır'], ['sss', 'Sorular']].map(([h, a]) => <button key={h} onClick={() => document.getElementById(h).scrollIntoView()}>{a}</button>)}<button onClick={() => git('isletmeler')}>Salonlar için</button></nav>
      <div className="acilis">
        <div><h1>Hangi gym?</h1>
          <p>{toplam ? `81 ilde ${say(toplam)} spor salonu ve stüdyo.` : '81 ilin spor salonları ve stüdyoları.'} Yakınındakileri bul, yan yana koy, imzalamadan önce çıkış bedelini hesapla.</p>
          <form className="bulucu" onSubmit={e => { e.preventDefault(); git(il.id, ilce, tur) }}>
            <label htmlFor="g-il">İl<select id="g-il" value={il.id} onChange={e => { setIl(bul(e.target.value)); setIlce('') }}>{alfabe.map(i => <option key={i.id} value={i.id}>{i.ad}</option>)}</select></label>
            <label htmlFor="g-ilce">İlçe<select id="g-ilce" value={ilce} onChange={e => setIlce(e.target.value)}><option value="">Tüm ilçeler</option>{ilceler.map(a => <option key={a}>{a}</option>)}</select></label>
            <label htmlFor="g-tur">Branş<select id="g-tur" value={tur} onChange={e => setTur(e.target.value)}>{Object.entries(TUR).map(([k, a]) => <option key={k} value={k}>{a}</option>)}</select></label>
            <button className="bas">Salonları göster</button>
          </form></div>
        <div><Harita il={il} sec={i => git(i.id)} bolge="" sayi={oz?.sayi} /><p className="ipucu">Haritadan bir ile tıklayınca salonları açılır.</p></div>
      </div></div></header>

    {oz?.tur && <section className="bant"><div className="ic"><h2>Ne arıyorsun?</h2><p className="alt">Plakaya bas, {il.ad} listesi açılsın. Sayılar Türkiye geneli.</p>
      <div className="agirlik">{PLAKA.filter(k => oz.tur[k]).map(k => <a key={k} {...bag(il.id, '', k)}><span className="yuva"><i className={'p-' + k} style={{ height: 34 + 66 * Math.sqrt(oz.tur[k] / enCok) + '%' }} /></span><b>{TUR[k]}</b><span>{say(oz.tur[k])} salon</span></a>)}</div></div></section>}

    <section id="sehirler" className="bant acik"><div className="ic"><h2>Şehrine göre salonlar</h2>
      {buyuk.length > 0 && <div className="sehirler">{buyuk.map(i => <div key={i.id}><h3><a {...bag(i.id)}>{i.ad}</a> <small>{say(oz.sayi[i.id])}</small></h3><ul>{Object.entries(oz.ilce[i.id]).slice(0, 8).map(([a, n]) => <li key={a}><a {...bag(i.id, a)}>{a}</a> {say(n)}</li>)}</ul></div>)}</div>}
      <h3>81 ilin tamamı</h3><ul className="iller">{alfabe.map(i => <li key={i.id}><a {...bag(i.id)}>{i.ad}</a>{oz?.sayi && <span>{say(oz.sayi[i.id] || 0)}</span>}</li>)}</ul></div></section>

    <section id="nasil" className="bant sari"><div className="ic"><h2>İmzadan önce üç adım</h2>
      <ol className="adim">{ADIM.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ol><button className="siyah" onClick={() => git(il.id, '', '', 'hesapla')}>Sözleşmemi hesapla</button></div></section>

    <section id="sss" className="bant"><div className="ic sss"><h2>Sık sorulanlar</h2><div>{SSS.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</div></div></section>
    <section className="bant acik"><div className="ic isg"><h2>Salonun mu var?</h2><div><p>Bilgini düzelt, fotoğrafını ve güncel fiyatını ekle. Profil ücretsiz.</p><button className="siyah" onClick={() => git('isletmeler')}>Salonlar için hizmetler</button></div></div></section>
    <footer className="vitrin"><div className="ic"><b className="marka">HangiGym</b><p>Salon kayıtları: <a href="https://docs.overturemaps.org/attribution/">Overture Maps Foundation</a>{oz?.tarih && `, ${oz.tarih}`}. İlçe sınırları: <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap katkıcıları</a>. İl sınırları: turkey-map-react, MIT lisansı.</p></div></footer>
  </>
}
