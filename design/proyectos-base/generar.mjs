// Convierte las ilustraciones a WebP con Chrome o Edge sin ventana: node design/proyectos-base/generar.mjs [key…]
// Sobrescribe public/proyectos/<key>.webp: si ya has puesto una foto real, pasa solo las keys que quieras regenerar.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { illustrations } from './ilustraciones.mjs'

const browser = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p))
if (!browser) throw new Error('No se encuentra Chrome ni Edge. Indica su ruta en CHROME_PATH.')
const out = fileURLToPath(new URL('../../public/proyectos/', import.meta.url))
mkdirSync(out, { recursive: true })
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(illustrations)
const tmp = mkdtempSync(join(tmpdir(), 'yarnon-'))
try {
  for (const key of keys) {
    if (!illustrations[key]) throw new Error(`No hay ninguna ilustración «${key}».`)
    const page = join(tmp, `${key}.html`)
    const data = Buffer.from(illustrations[key]()).toString('base64')
    writeFileSync(page, `<meta charset="utf-8"><body><script>
      const img = new Image()
      img.onload = () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 900, height: 1080 })
        canvas.getContext('2d').drawImage(img, 0, 0, 900, 1080)
        document.body.textContent = canvas.toDataURL('image/webp', 0.82)
      }
      img.src = 'data:image/svg+xml;base64,${data}'
    </script>`)
    const dom = execFileSync(browser, ['--headless', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(tmp, 'perfil')}`, '--virtual-time-budget=15000', '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
    const webp = dom.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)
    if (!webp) throw new Error(`No se pudo dibujar «${key}».`)
    const bytes = Buffer.from(webp[1], 'base64')
    writeFileSync(join(out, `${key}.webp`), bytes)
    console.log(`${key}.webp · ${Math.round(bytes.length / 1024)} KB`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
