// Genera los PNG de marca desde assets/src/logo.svg con Chromium: `node scripts/make-assets.mjs`
//  icon.png (1024, fondo azul a sangre), adaptive-icon.png (1024, solo marca en la zona segura), splash-icon.png (1024, solo marca),
//  favicon.png (48), logo.png (512, icono redondeado para la portada).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const root = new URL('../', import.meta.url).pathname
const svg = readFileSync(root + 'assets/src/logo.svg', 'utf8')
const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
const BLUE = ['#3b82f6', '#1d4ed8'] // degradado del fondo
const wrap = (size, body, bg = '') => `<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${BLUE[0]}"/><stop offset="1" stop-color="${BLUE[1]}"/></linearGradient></defs>${bg}${body}</svg></body></html>`
const mark = (scale) => `<g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${inner}</g>`
const jobs = [
  ['icon.png', 1024, wrap(1024, mark(1.0), '<rect width="1024" height="1024" fill="url(#g)"/>')],
  ['adaptive-icon.png', 1024, wrap(1024, mark(0.9))],            // Android recorta ~ el 66 % central (la marca mide ~58 %)
  ['splash-icon.png', 1024, wrap(1024, mark(0.9))],
  ['favicon.png', 48, wrap(48, mark(0.95), '<rect width="1024" height="1024" rx="200" fill="url(#g)"/>')],
  ['logo.png', 512, wrap(512, mark(0.92), '<rect width="1024" height="1024" rx="230" fill="url(#g)"/>')],
]
const base = root + 'chrome-profiles'; mkdirSync(base, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: ['/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync),
  userDataDir: mkdtempSync(base + '/a-'), headless: 'new', args: ['--no-sandbox', '--disable-gpu'],
})
try {
  const page = await browser.newPage()
  for (const [file, size, html] of jobs) {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 })
    await page.setContent(html)
    writeFileSync(root + 'assets/' + file, await page.screenshot({ omitBackground: true, type: 'png' }))
    console.log('OK', file, size + 'px')
  }
} finally { await browser.close() }
