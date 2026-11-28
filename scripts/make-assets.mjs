// Genera los PNG de marca desde el logo de Mario (assets/src/logo.png: recorte transparente de Logo_Calculadora_BTU.jpeg, 28-nov-2026) con Chromium:
//   node scripts/make-assets.mjs
//  icon.png (1024, fondo blanco a sangre), adaptive-icon.png (1024, solo logo en la zona segura; el fondo blanco lo pone app.json),
//  splash-icon.png (1024) y logo.png (512): logo sobre cuadro blanco redondeado (se ve sobre el fondo azul de la bienvenida y de la pantalla de carga),
//  favicon.png (48).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const root = new URL('../', import.meta.url).pathname
const src = 'data:image/png;base64,' + readFileSync(root + 'assets/src/logo.png').toString('base64')
const RATIO = 964 / 1106 // alto/ancho del recorte
/** Lienzo `size`×`size` con el logo centrado a `widthPct` del ancho; `tile` = cuadro blanco redondeado detrás (radio rx en % del lado). */
const page = (size, widthPct, { bg = 'transparent', tile = 0 } = {}) => {
  const w = size * widthPct
  return `<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;position:relative;background:${bg}">
    ${tile ? `<div style="position:absolute;inset:0;background:#fff;border-radius:${size * tile}px"></div>` : ''}
    <img src="${src}" style="position:absolute;left:${(size - w) / 2}px;top:${(size - w * RATIO) / 2}px;width:${w}px;height:${w * RATIO}px"></div></body></html>`
}
const jobs = [
  ['icon.png', 1024, page(1024, 0.84, { bg: '#fff' })],
  ['adaptive-icon.png', 1024, page(1024, 0.6)],           // Android recorta ~ el 66 % central
  ['splash-icon.png', 1024, page(1024, 0.78, { tile: 0.225 })],
  ['logo.png', 512, page(512, 0.78, { tile: 0.225 })],
  ['favicon.png', 48, page(48, 0.84, { bg: '#fff' })],
]
const base = root + 'chrome-profiles'; mkdirSync(base, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: ['/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync),
  userDataDir: mkdtempSync(base + '/a-'), headless: 'new', args: ['--no-sandbox', '--disable-gpu'],
})
try {
  const p = await browser.newPage()
  for (const [file, size, html] of jobs) {
    await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 })
    await p.setContent(html)
    writeFileSync(root + 'assets/' + file, await p.screenshot({ omitBackground: true, type: 'png' }))
    console.log('OK', file, size + 'px')
  }
} finally { await browser.close() }
