import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Geliştirirken /api/salonlar aynı dosyadan çalışır, Vercel'de otomatik yayınlanır.
const yerelApi = () => ({
  name: 'yerel-api',
  configureServer(s) {
    for (const ad of ['salonlar', 'salon', 'foto']) s.middlewares.use('/api/' + ad, async (req, res, next) => {
      if (!/^\/?(\?|$)/.test(req.url)) return next()
      const { default: h } = await s.ssrLoadModule(`/api/${ad}.js`)
      h(req, res)
    })
  },
})

// Demo tek dosyadır: salonlar içine gömülür. Normal sitede boştur, salonlar il il yüklenir.
const demoVeri = demo => ({
  name: 'demo-veri',
  resolveId: id => id === 'virtual:demo-veri' ? '\0demo-veri' : null,
  load(id) {
    if (id !== '\0demo-veri') return null
    const k = new URL('./public/salonlar/', import.meta.url), d = demo && existsSync(k) ? readdirSync(k).filter(f => f.endsWith('.json')) : []
    const y = new URL('./public/detay/', import.meta.url), e = demo && existsSync(y) ? readdirSync(y).filter(f => f.endsWith('.json')) : []
    const al = (u, f, on = '') => [on + f.slice(0, -5), JSON.parse(readFileSync(new URL(f, u), 'utf8').replaceAll('\uFFFD', ''))]
    return `export default JSON.parse(${JSON.stringify(JSON.stringify(Object.fromEntries([...d.map(f => al(k, f)), ...e.map(f => al(y, f, 'detay-'))])))})`
  },
})

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'GOOGLE_'))
  const demo = mode === 'demo'
  return {
    base: './',
    plugins: [react(), yerelApi(), demoVeri(demo), demo && viteSingleFile()],
    build: demo ? { outDir: 'demo', copyPublicDir: false } : {},
  }
})
