// Recorrido de punta a punta de la interfaz web exportada (dist/): `yarn build:web && node scripts/ui-check.mjs`
// Contra el sitio publicado: `UI_URL=https://calculator-btu-expo.netlify.app node scripts/ui-check.mjs`
// Abre la app en Chromium con idioma es-VE (el del público objetivo) y comprueba el flujo con datos reales.
import http from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import puppeteer from 'puppeteer-core'

const ROOT = new URL('../dist/', import.meta.url).pathname
const SHOTS = process.env.UI_SHOTS // carpeta opcional para capturas
const REMOTE = process.env.UI_URL // sitio ya publicado (sin servidor local)
if (!REMOTE && !existsSync(ROOT + 'index.html')) { console.error('Falta dist/: ejecuta `yarn build:web` primero'); process.exit(2) }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.ttf': 'font/ttf' }
const server = REMOTE ? null : http.createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  let f = join(ROOT, p)
  if (!existsSync(f) || p === '/' || !extname(f)) f = join(ROOT, 'index.html') // SPA
  res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f))
})
if (server) await new Promise((r) => server.listen(0, r))
const BASE = REMOTE ?? `http://127.0.0.1:${server.address().port}`

const base = new URL('../chrome-profiles', import.meta.url).pathname; mkdirSync(base, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: ['/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync),
  userDataDir: mkdtempSync(base + '/p-'), headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--lang=es-VE'],
})
let bad = 0
const ok = (name, cond, extra = '') => { if (!cond) bad++; console.log(cond ? 'OK   ' : 'FALLO', name, extra ? `(${extra})` : '') }
const q = (page, id) => `[data-testid="${id}"]`
const text = (page, id) => page.$eval(q(page, id), (e) => e.textContent.trim())
const has = async (page, id) => !!(await page.$(q(page, id)))
// La portada sigue montada (oculta) bajo el Stack: hay que pulsar el elemento VISIBLE, como un usuario
const clickVisible = async (page, id) => {
  const h = await page.evaluateHandle((sel) => [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length > 0) ?? null, q(page, id))
  const el = h.asElement(); if (!el) throw new Error(`no hay un «${id}» visible`); await el.click()
}
const shot = async (page, name) => { if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: `${SHOTS}/${name}.png` }) } }
// Ctrl+A y borrar (el triple clic con emulación táctil no selecciona todo el texto)
const clear = async (page, id) => { await page.focus(q(page, id)); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace') }
const fill = async (page, id, v) => { await clear(page, id); await page.type(q(page, id), v) }

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  const problems = []
  page.on('pageerror', (e) => problems.push('pageerror: ' + e))
  page.on('console', (m) => { if (m.type() === 'error') problems.push('console: ' + m.text()) })
  page.on('requestfailed', (r) => problems.push('requestfailed: ' + r.url()))

  // Dispositivo en inglés (el predeterminado de este Chromium): la app arranca en inglés
  const pageEn = await browser.newPage()
  await pageEn.goto(BASE + '/', { waitUntil: 'networkidle0' })
  ok('dispositivo en inglés → portada en inglés', (await text(pageEn, 'start')).includes('Quick basic calculation') && (await text(pageEn, 'start-specific')).includes('Specific calculation'))
  await pageEn.close()

  // Dispositivo es-VE (público objetivo): el idioma por defecto del navegador se fija con el protocolo (--lang se ignora en headless)
  await (await page.createCDPSession()).send('Emulation.setLocaleOverride', { locale: 'es-VE' })
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' })
  ok('portada en español (idioma del dispositivo es-VE)', (await page.$eval('body', (b) => b.innerText)).includes('Calculadora BTU') && (await text(page, 'start')).includes('Cálculo básico rápido') && (await text(page, 'start-specific')).includes('Cálculo específico'))
  ok('portada: logo de marca cargado (imagen real, no emoji)', await page.$eval('[data-testid="logo"]', (i) => (i.tagName === 'IMG' ? i.naturalWidth : i.querySelector('img')?.naturalWidth ?? 0) >= 256), 'logo')
  ok('portada: firma «Mario Moreno»', (await page.$eval('body', (b) => b.innerText)).includes('Mario Moreno'))
  await shot(page, '1-portada')
  await page.click(q(page, 'start')); await page.waitForSelector(q(page, 'step-space'))
  ok('paso 1 visible con «Paso 1 de 3»', (await text(page, 'step-header')).includes('Paso 1 de 3'))
  await shot(page, '2-espacio')

  // Validaciones
  await page.click(q(page, 'next'))
  ok('campos vacíos: 3 errores «Escribe un número.»', (await Promise.all(['length', 'width', 'height'].map((f) => text(page, `field-${f}-error`)))).every((t) => t === 'Escribe un número.'))
  await fill(page, 'field-length', '0'); await fill(page, 'field-width', 'abc'); await fill(page, 'field-height', '9')
  await page.click(q(page, 'next'))
  ok('0 → rango de 0,1 a 100 m (coma decimal en el mensaje)', (await text(page, 'field-length-error')) === 'Debe estar entre 0,1 y 100 m.')
  ok('texto → «Solo números»', (await text(page, 'field-width-error')).startsWith('Solo números'))
  ok('alto 9 → rango de 1,8 a 6 m', (await text(page, 'field-height-error')) === 'Debe estar entre 1,8 y 6 m.')
  await shot(page, '3-errores')

  // Caso base con coma decimal: 5,5 × 4 × 2,8 m → 6.000 (no 32.000 como la fórmula vieja)
  await fill(page, 'field-length', '5,5'); await fill(page, 'field-width', '4'); await fill(page, 'field-height', '2,8')
  await page.click(q(page, 'next')); await page.waitForSelector(q(page, 'step-conditions'))
  await shot(page, '4-condiciones')
  await page.click(q(page, 'calculate')); await page.waitForSelector(q(page, 'result'))
  ok('5,5 × 4 × 2,8 m → 6.000 BTU/h', (await text(page, 'result-total')) === '6.000', await text(page, 'result-total'))
  ok('área en las dos unidades', (await text(page, 'result-area')) === '22 m² · 236,8 ft²', await text(page, 'result-area'))
  ok('sin ajustes cuando no hay', !(await has(page, 'result-adj-sun')) && !(await has(page, 'result-adj-people')) && !(await has(page, 'result-adj-kitchen')))
  ok('equipo: 6.000 → se recomienda 9.000 (el tamaño comercial inmediato superior)', (await text(page, 'equip-size')) === '9.000 BTU/h' && (await text(page, 'equip-line')).includes('inmediato por encima es 9.000'), await text(page, 'equip-size'))
  ok('aviso de techo alto (2,8 m > 2,44 m) y de no sobredimensionar', (await has(page, 'note-high-ceiling')) && (await has(page, 'note-no-oversize')))
  await shot(page, '5-resultado')

  // Editar conserva los datos; ajustes combinados: soleado + 4 personas + cocina = 11.800
  await page.click(q(page, 'edit')); await page.waitForSelector(q(page, 'step-space'))
  ok('«Editar datos» conserva lo escrito', (await page.$eval(q(page, 'field-length'), (e) => e.value)) === '5,5')
  await page.click(q(page, 'next')); await page.waitForSelector(q(page, 'step-conditions'))
  await page.click(q(page, 'sun-sunny')); await page.click(q(page, 'people-plus')); await page.click(q(page, 'people-plus')); await page.click(q(page, 'kitchen'))
  ok('contador de personas en 4', (await text(page, 'people-value')) === '4')
  await page.click(q(page, 'calculate')); await page.waitForSelector(q(page, 'result'))
  ok('soleado + 4 personas + cocina → 11.800', (await text(page, 'result-total')) === '11.800', await text(page, 'result-total'))
  ok('desglose +600 / +1.200 / +4.000', (await text(page, 'result-adj-sun')) === '+600' && (await text(page, 'result-adj-people')) === '+1.200' && (await text(page, 'result-adj-kitchen')) === '+4.000')
  ok('equipo: 11.800 → se recomienda 12.000 (2 % más)', (await text(page, 'equip-size')) === '12.000 BTU/h' && (await text(page, 'equip-line')) === 'Tu cálculo es 11.800 BTU/h. El tamaño comercial inmediato por encima es 12.000 BTU/h (2 % más): es el que se recomienda.', await text(page, 'equip-line'))

  // Inglés: mismo resultado, otro formato
  await clickVisible(page, 'lang-toggle')
  ok('inglés: 11,800 y etiquetas en inglés', (await text(page, 'result-total')) === '11,800' && (await page.$eval('body', (b) => b.innerText)).includes('Recommended capacity'))
  ok('inglés: se recomienda 12,000 (2 % more)', (await text(page, 'equip-size')) === '12,000 BTU/h' && (await text(page, 'equip-line')) === 'Your result is 11,800 BTU/h. The next commercial size up is 12,000 BTU/h (2 % more): that is the one recommended.', await text(page, 'equip-line'))
  await shot(page, '6-ingles')
  await clickVisible(page, 'lang-toggle')

  // Nuevo cálculo + pies: 10 × 15 ft = 150 ft² → 6.000 (límite exclusivo de la fila)
  await page.click(q(page, 'new')); await page.waitForSelector(q(page, 'step-space'))
  ok('«Nuevo cálculo» limpia los campos', (await page.$eval(q(page, 'field-length'), (e) => e.value)) === '')
  await page.click(q(page, 'unit-ft'))
  await fill(page, 'field-length', '10'); await fill(page, 'field-width', '15'); await fill(page, 'field-height', '8')
  await page.click(q(page, 'next')); await page.waitForSelector(q(page, 'step-conditions')); await page.click(q(page, 'calculate')); await page.waitForSelector(q(page, 'result'))
  ok('10 × 15 ft (150 ft² exactos) → 6.000', (await text(page, 'result-total')) === '6.000', await text(page, 'result-total'))
  ok('área en pies exacta: 13,9 m² · 150 ft²', (await text(page, 'result-area')) === '13,9 m² · 150 ft²', await text(page, 'result-area'))
  ok('8 ft de techo (2,44 m) NO muestra aviso de techo alto', !(await has(page, 'note-high-ceiling')))

  // Conversión al cambiar de unidad
  await page.click(q(page, 'new')); await page.waitForSelector(q(page, 'step-space'))
  // «Nuevo cálculo» conserva la unidad elegida (quien trabaja en pies sigue en pies): se vuelve a metros a propósito
  await page.click(q(page, 'unit-m'))
  await fill(page, 'field-length', '5,5'); await page.click(q(page, 'unit-ft'))
  ok('5,5 m → 18,04 ft al cambiar de unidad', (await page.$eval(q(page, 'field-length'), (e) => e.value)) === '18,04', await page.$eval(q(page, 'field-length'), (e) => e.value))

  // Guía y fuentes: se llega desde la portada y desde el resultado
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' })
  await clickVisible(page, 'open-guide'); await page.waitForSelector(q(page, 'guide'))
  const secciones = await page.$$eval('[data-testid^="guide-section-"]', (e) => e.map((x) => x.getAttribute('data-testid')))
  ok('guía: 4 secciones (mantenimiento, uso, zona, estación)', secciones.join() === 'guide-section-maintenance,guide-section-use,guide-section-climate,guide-section-season', secciones.join())
  const items = await page.$$eval('[data-testid^="guide-item-"]', (e) => e.length)
  ok('guía: 19 elementos (6 mantenimiento + 5 uso + 5 zona + 3 estación)', items === 19, String(items))
  ok('guía: el filtro cita «una vez al mes» y el 5–15 %', (await text(page, 'guide-item-filters')).includes('una vez al mes') && (await text(page, 'guide-item-filters')).includes('5 y 15'))
  ok('guía: la altitud sale marcada «Sin fuente verificada» y sin fuentes', (await text(page, 'guide-item-altitude')).includes('Sin fuente verificada') && !(await has(page, 'src-doe_hc101-altitude')))
  ok('guía: cada recomendación con fuente muestra su botón de fuente', await page.$$eval('[data-testid="guide-item-filters"] [data-testid^="src-"]', (e) => e.length === 2))
  await shot(page, '7-guia')
  await clickVisible(page, 'open-sources'); await page.waitForSelector(q(page, 'sources'))
  const urls = await page.$$eval('[data-testid^="source-url-"]', (e) => e.map((x) => x.textContent.trim()))
  ok('fuentes: 21 fuentes con URL https (9 originales + 12 del cálculo específico)', urls.length === 21 && urls.every((u) => u.startsWith('https://')), String(urls.length))
  ok('fuentes: incluye ENERGY STAR, DOE, LG y Fujitsu', ['energystar.gov/products/room_air_conditioners', 'HomeCooling101-final.pdf', 'lge.com', 'airstagehvac.com'].every((x) => urls.some((u) => u.includes(x))))
  ok('fuentes: la lista «Lo que la app no afirma» menciona inversor y altitud', (await text(page, 'limits')).includes('Inversor') && (await text(page, 'limits')).includes('altitud'))
  ok('fuentes: avisa que el documento del DOE es de 2014', (await text(page, 'source-doe_hc101')).includes('2014'))
  await shot(page, '8-fuentes')
  await clickVisible(page, 'lang-toggle')
  ok('fuentes en inglés', (await text(page, 'sources')).includes('What the app does not claim') && (await text(page, 'limits')).includes('Inverter'))
  await page.goto(BASE + '/guide', { waitUntil: 'networkidle0' })
  ok('al recargar, el idioma vuelve al del dispositivo (es): no se guarda la elección', (await text(page, 'guide')).includes('Mantenimiento'))
  // desde el resultado
  await page.goto(BASE + '/calculator', { waitUntil: 'networkidle0' })
  await fill(page, 'field-length', '5'); await fill(page, 'field-width', '4'); await fill(page, 'field-height', '2.4')
  await page.click(q(page, 'next')); await page.waitForSelector(q(page, 'step-conditions')); await page.click(q(page, 'calculate')); await page.waitForSelector(q(page, 'result'))
  await clickVisible(page, 'open-guide-result'); await page.waitForSelector(q(page, 'guide'))
  ok('el resultado enlaza a la guía', true)


  // ── Cálculo específico (asistente de 8 pasos) ──
  await page.goto(BASE + '/', { waitUntil: 'networkidle0' })
  await clickVisible(page, 'start-specific'); await page.waitForSelector(q(page, 'sp-step-1'))
  ok('específico: «Paso 1 de 8 · Ubicación»', (await text(page, 'sp-step-header')).includes('Paso 1 de 8') && (await text(page, 'sp-step-header')).includes('Ubicación'))
  await page.click(q(page, 'sp-next'))
  ok('específico: sin ciudad avisa «Elige una ciudad»', await has(page, 'sp-city-error'))
  await fill(page, 'sp-city-search', 'Caracas')
  const cityBtn = await page.evaluateHandle(() => [...document.querySelectorAll('[data-testid^="sp-city-"]')].find((e) => /^sp-city-\d+$/.test(e.getAttribute('data-testid'))) ?? null)
  ok('específico: la búsqueda encuentra Caracas', !!cityBtn.asElement())
  await cityBtn.asElement().click(); await page.waitForSelector(q(page, 'sp-city-chosen'))
  ok('específico: muestra la estación meteorológica usada', (await text(page, 'sp-city-chosen')).includes('Estación'))
  { const s1 = await text(page, 'sp-step-1'); ok('específico: el paso 1 habla en lenguaje llano (sin «diseño»)', s1.includes('días más calurosos') && !s1.includes('diseño'), s1.slice(0, 60)) }
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-2'))
  await page.click(q(page, 'sp-next'))
  ok('específico: espacio vacío → errores en largo, ancho y alto', await has(page, 'sp-length-error') && await has(page, 'sp-width-error') && await has(page, 'sp-height-error'))
  await fill(page, 'sp-length', '4'); await fill(page, 'sp-width', '3'); await fill(page, 'sp-height', '2,6')
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-3'))
  await shot(page, '9-especifico-paredes')
  ok('específico: la pared por defecto pide el largo', (await page.click(q(page, 'sp-next')), await has(page, 'sp-wall-0-length-error')))
  await fill(page, 'sp-wall-0-length', '4')
  await clickVisible(page, 'sp-add-wall')
  ok('específico: se puede agregar y quitar una pared', await has(page, 'sp-wall-1') && (await clickVisible(page, 'sp-wall-1-remove'), !(await has(page, 'sp-wall-1'))))
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-4'))
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-5'))
  await clickVisible(page, 'sp-add-window')
  await page.click(q(page, 'sp-next'))
  ok('específico: la ventana sin medidas falla', await has(page, 'sp-window-0-w-error'))
  await fill(page, 'sp-window-0-w', '1,2'); await fill(page, 'sp-window-0-h', '1')
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-6'))
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-7'))
  await page.click(q(page, 'sp-people-plus'))
  ok('específico: el contador de personas sube a 3', (await text(page, 'sp-people-value')) === '3')
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-8'))
  await shot(page, '10-especifico-hermeticidad')
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-result'))
  const total = Number((await text(page, 'sp-total')).replace(/\D/g, ''))
  ok('específico: resultado con carga positiva y razonable (1.000–40.000 BTU/h)', total > 1000 && total < 40000, String(total))
  ok('específico: muestra el equipo comercial recomendado', await has(page, 'sp-equip-size'))
  ok('específico: muestra el desglose por componente (paredes, ventanas, personas)', await has(page, 'sp-c-walls') && await has(page, 'sp-c-windows') && await has(page, 'sp-c-people'))
  { const hi = Number((await text(page, 'sp-total-high').catch(() => '0')).replace(/\D/g, '')); ok('específico: techo expuesto muestra rango (valor bajo – valor alto) y su explicación', hi > total && await has(page, 'sp-range-note') && await has(page, 'sp-c-roofSun'), `${total} – ${hi}`) }
  ok('específico: lista lo que el cálculo no sabe', (await text(page, 'sp-limits')).includes('no sabe'))
  await shot(page, '11-especifico-resultado')
  await clickVisible(page, 'lang-toggle')
  ok('específico: el resultado cambia a inglés', (await text(page, 'sp-result')).includes('Heat your unit must remove') && (await text(page, 'sp-limits')).includes('does not know'))
  await clickVisible(page, 'lang-toggle')
  // Resumen de datos, «Cambiar» por grupo y «Recalcular» (pedido de Mario 28-nov)
  const sum = await text(page, 'sp-summary')
  ok('específico: el resultado trae el resumen de los datos (ciudad, medidas, pared, ventana)', sum.includes('Caracas') && sum.includes('4 × 3 × 2,6') && sum.includes('Pared 1') && sum.includes('Ventana 1'), sum.slice(0, 80))
  await shot(page, '11b-especifico-resumen')
  await clickVisible(page, 'sp-sum-3-change'); await page.waitForSelector(q(page, 'sp-step-3'))
  ok('específico: «Cambiar» abre el paso de ese dato y el botón dice «Recalcular»', (await text(page, 'sp-next')) === 'Recalcular' && (await text(page, 'sp-back')) === 'Volver al resultado')
  await clear(page, 'sp-wall-0-length'); await fill(page, 'sp-wall-0-length', '2')
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-result'))
  ok('específico: recalcular con la pared más corta baja la carga', Number((await text(page, 'sp-total')).replace(/\D/g, '')) < total, `${total} → ${(await text(page, 'sp-total'))}`)
  ok('específico: el resumen muestra el dato corregido', (await text(page, 'sp-sum-3')).includes('2 m'))
  await clickVisible(page, 'sp-sum-2-change'); await page.waitForSelector(q(page, 'sp-step-2'))
  await page.click(q(page, 'sp-back')); await page.waitForSelector(q(page, 'sp-result'))
  ok('específico: «Volver al resultado» cancela la corrección sin cambiar nada', (await text(page, 'sp-sum-2')).includes('4 × 3 × 2,6'))
  await clickVisible(page, 'sp-edit'); await page.waitForSelector(q(page, 'sp-step-1'))
  await page.click(q(page, 'sp-back')); await page.waitForSelector(q(page, 'sp-result'))
  // Atrás en el flujo normal: paso 2 → paso 1 conserva la ciudad; en el paso 1 vuelve a la portada
  await clickVisible(page, 'sp-new'); await page.waitForSelector(q(page, 'sp-step-1'))
  await fill(page, 'sp-city-search', 'Caracas')
  const cb = await page.evaluateHandle(() => [...document.querySelectorAll('[data-testid^="sp-city-"]')].find((e) => /^sp-city-\d+$/.test(e.getAttribute('data-testid'))) ?? null)
  await cb.asElement().click(); await page.waitForSelector(q(page, 'sp-city-chosen'))
  await page.click(q(page, 'sp-next')); await page.waitForSelector(q(page, 'sp-step-2'))
  await page.click(q(page, 'sp-back')); await page.waitForSelector(q(page, 'sp-step-1'))
  ok('específico: «Atrás» del paso 2 vuelve al 1 y conserva la ciudad', await has(page, 'sp-city-chosen'))
  await page.goto(BASE + '/calculator', { waitUntil: 'networkidle0' })
  ok('cálculo básico: muestra el aviso de que puede variar frente al específico', (await text(page, 'basic-warning')).includes('puede variar'))

  ok('sin errores de consola ni peticiones fallidas', problems.length === 0, problems.join(' | '))
} finally { await browser.close(); server?.close() }
console.log(bad ? `\nHAY ${bad} FALLO(S)` : '\nRESULTADO: todo bien')
process.exit(bad ? 1 : 0)
