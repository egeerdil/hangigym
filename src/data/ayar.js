// Sitede herkese açık görünen iletişim bilgileri. Boş bırakılan yöntem sitede görünmez.
export const EPOSTA = 'biisciinfo@gmail.com'
export const WHATSAPP = '905423236160' // Ülke koduyla, boşluksuz
export const TELEFON = '0542 323 61 60' // Ekranda görünen hali
export const wa = metin => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(metin)}`
export const posta = (konu, metin) => `mailto:${EPOSTA}?subject=${encodeURIComponent(konu)}&body=${encodeURIComponent(metin)}`
