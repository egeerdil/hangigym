import { useEffect, useState } from 'react'
import { iller, ozet } from './data/salonlar.js'
import { EPOSTA, WHATSAPP, TELEFON, wa, posta } from './data/ayar.js'

// Hizmetler ve fiyatlar burada. fiyat boşsa "Fiyat için yaz" görünür.
const HIZMETLER = [
  { ad: 'Onaylı profil', fiyat: 'Ücretsiz', kime: 'Listedeki her salon için. Kart bilgisi istemiyoruz.', ne: ['Doğru adres, telefon ve çalışma saatleri', 'Hizmetlerin ve güncel üyelik fiyatın', '5 fotoğraf', 'Profilinde “Salon onayladı” işareti'] },
  { ad: 'Vitrin', fiyat: '', kime: 'İlçende daha görünür olmak isteyenler için.', ne: ['Onaylı profildeki her şey', '15 fotoğraf', 'Profilinde WhatsApp düğmesi', 'İlinin sayfasında “Reklam” yazan öne çıkan alanda yer'] },
  { ad: 'Salonuna web sitesi', fiyat: '', kime: 'Sitesi olmayan veya eskiyen salonlar için.', ne: ['Telefonda rahat açılan, salonuna özel site', 'Branş, ders programı ve iletişim sayfaları', 'Google’da bulunması için temel ayarlar'] },
  { ad: 'Google, Instagram ve reklam', fiyat: '', kime: 'Hesaplarıyla uğraşacak vakti olmayanlar için.', ne: ['Google İşletme Profili’nin düzenlenmesi', 'Instagram ve WhatsApp Business kurulumu', 'Google ve Meta reklamlarının yönetimi. Reklam bütçesi ayrıca ödenir'] },
]
const ADIM = [['Bize yaz', 'Salonunun adını, ilini ve istediğin hizmeti gönder.'], ['Salonun sana ait olduğunu doğrulayalım', 'Salonun bilinen telefonundan arar veya hesabından mesaj isteriz. Başkası senin adına değişiklik yapamaz.'], ['Bilgilerin yayına girsin', 'Sen onaylamadan hiçbir bilgi veya fotoğraf yayınlanmaz.']]
const alfabe = [...iller].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))

export default function Isletmeler({ git }) {
  const [ad, setAd] = useState(''), [il, setIl] = useState(''), [sec, setSec] = useState(['Onaylı profil']), [toplam, setToplam] = useState(0)
  useEffect(() => { document.title = 'Salonlar için | HangiGym'; ozet().then(o => o?.sayi && setToplam(Object.values(o.sayi).reduce((a, b) => a + b, 0))) }, [])
  const metin = `Merhaba, HangiGym'e salonum için yazıyorum.\nSalon: ${ad || '-'}\nİl: ${il || '-'}\nİlgilendiğim: ${sec.join(', ') || '-'}`
  const iste = h => { setSec([h]); document.getElementById('yaz').scrollIntoView() }
  return <>
    <header className="vitrin"><div className="ic">
      <nav aria-label="Ana menü"><a className="marka" href="#" onClick={e => { e.preventDefault(); git() }}>HangiGym</a>{[['hizmetler', 'Hizmetler'], ['nasil', 'Nasıl çalışır'], ['yaz', 'Bize yaz']].map(([h, a]) => <button key={h} onClick={() => document.getElementById(h).scrollIntoView()}>{a}</button>)}</nav>
      <div className="isg"><h1>Salonunu arayan, doğru bilgiyi bulsun</h1><div><p>{toplam ? `Listemizde ${toplam.toLocaleString('tr-TR')} salon var, seninki de büyük ihtimalle burada.` : 'Salonun büyük ihtimalle listemizde.'} Bilgini düzelt, fotoğrafını ve fiyatını ekle. Profil ücretsiz.</p><button className="bas" onClick={() => iste('Onaylı profil')}>Ücretsiz profilimi iste</button></div></div></div></header>

    <section id="hizmetler" className="bant"><div className="ic"><h2>Neler sunuyoruz?</h2>
      <div className="paket">{HIZMETLER.map((h, i) => <div key={h.ad} className={i ? '' : 'ilk'}><div><h3>{h.ad}</h3><p>{h.kime}</p></div><ul>{h.ne.map(x => <li key={x}>{x}</li>)}</ul><div className="ucret"><b>{h.fiyat || 'Fiyat için yaz'}</b><button className={i ? '' : 'siyah'} onClick={() => iste(h.ad)}>{i ? 'Bilgi al' : 'Profilimi iste'}</button></div></div>)}</div></div></section>

    <section className="bant sari soz"><div className="ic"><h2>Sıralama satılık değil</h2><p>Ücret ödemek karşılaştırma sonucunu, sıralamayı veya üyelikten çıkış hesabını değiştirmez. Vitrindeki salonlar ayrı bir alanda, “Reklam” yazısıyla görünür.</p></div></section>

    <section id="nasil" className="bant"><div className="ic"><h2>Nasıl çalışır?</h2><ol className="adim">{ADIM.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ol></div></section>

    <section id="yaz" className="bant acik"><div className="ic yaz-ic"><div><h2>Bize yaz</h2><p className="alt">Doldurduğunda mesajın hazır açılır, göndermeden önce değiştirebilirsin. Burada yazdıklarını kaydetmiyoruz.</p><p className="kanal">{WHATSAPP && <>WhatsApp: {TELEFON}<br /></>}{EPOSTA && <>E-posta: {EPOSTA}</>}</p></div>
      <form onSubmit={e => e.preventDefault()}>
        <label htmlFor="i-ad">Salonun adı<input id="i-ad" value={ad} maxLength="80" autoComplete="organization" onChange={e => setAd(e.target.value)} /></label>
        <label htmlFor="i-il">İl<select id="i-il" value={il} onChange={e => setIl(e.target.value)}><option value="">Seç</option>{alfabe.map(i => <option key={i.id}>{i.ad}</option>)}</select></label>
        <fieldset><legend>Ne istiyorsun?</legend><div className="cipler">{HIZMETLER.map(h => <button type="button" key={h.ad} aria-pressed={sec.includes(h.ad)} onClick={() => setSec(s => s.includes(h.ad) ? s.filter(x => x !== h.ad) : [...s, h.ad])}>{h.ad}</button>)}</div></fieldset>
        <div className="dugmeler">{WHATSAPP && <a className="siyah yaz" href={wa(metin)} target="_blank" rel="noopener noreferrer">WhatsApp’tan gönder</a>}{EPOSTA && <a className="yaz cizgili" href={posta('Salonum için: ' + (ad || 'HangiGym'), metin)}>E-postayla gönder</a>}</div>
      </form></div></section>
    <footer className="vitrin"><div className="ic"><b className="marka">HangiGym</b><p><a href="#" onClick={e => { e.preventDefault(); git() }}>Salon ara</a></p></div></footer>
  </>
}
