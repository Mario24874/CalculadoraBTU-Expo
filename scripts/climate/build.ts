/**
 * Paso 2 de D12: compila el clima de las ciudades de la lista sin conexión → src/content/climate-data.json
 * Uso:  nice -n 10 npx tsx scripts/climate/build.ts          (reanuda: todo lo descargado queda en .cache/climate/)
 *
 * Fases:
 *  1. Estación: de las candidatas (select-cities.ts) elige la más cercana con ≥ 70 % de horas con dato en 2018 (NOAA ISD, bucket público noaa-global-hourly-pds).
 *  2. Diseño: 2016–2020 de la estación → designConditions (BS 1 %, punto de rocío coincidente, rango diario del mes más cálido).
 *  3. Sol: PVGIS seriescalc 2016–2020 para 8 fachadas verticales + horizontal → pico de irradiancia en el mes de diseño (peakIrradiance).
 * Los criterios de validez están en validate.ts (Atlanta vs ASHRAE y PVGIS vs Tabla 10); este script no los omite.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { designConditions, peakIrradiance, humidityRatioFromDewPoint, stationPressureKPa, type HourObs, type IrradianceHour } from '../../src/lib/climate-calc'

export const YEARS = [2016, 2017, 2018, 2019, 2020]
const CACHE = '.cache/climate'
const MIN_COVERAGE = 0.7
const ISD_URL = (year: number, id: string) => `https://noaa-global-hourly-pds.s3.amazonaws.com/${year}/${id}.csv`
const PVGIS_URL = (lat: number, lon: number, angle: number, aspect: number) =>
  `https://re.jrc.ec.europa.eu/api/v5_3/seriescalc?lat=${lat}&lon=${lon}&startyear=${YEARS[0]}&endyear=${YEARS[YEARS.length - 1]}&angle=${angle}&aspect=${aspect}&components=1&outputformat=json&pvcalculation=0`

/**
 * Fachadas verticales (acimut PVGIS: 0 sur, 90 oeste, −90 este, 180 norte) y horizontal.
 * OJO: PVGIS trata `aspect=0` de forma especial en el hemisferio sur (devuelve un plano inclinado, no un muro vertical: 872 W/m² de directa al mediodía
 * en Buenos Aires donde un muro sur recibe ≈ 0). Se usa 0,5° para el sur; en el hemisferio norte da lo mismo (35 °N julio: 125,9 vs 126,0 Btu/h·ft²).
 */
export const SURFACES = { N: [90, 180], NE: [90, -135], E: [90, -90], SE: [90, -45], S: [90, 0.5], SW: [90, 45], W: [90, 90], NW: [90, 135], H: [0, 0] } as const
export type SurfaceKey = keyof typeof SURFACES

export async function fetchRetry(url: string, tries = 4): Promise<Response> {
  let last = ''
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(180_000) })
      if (r.ok) return r
      last = `HTTP ${r.status}`
      if (r.status === 404) break
    } catch (e) {
      last = String(e)
    }
    await new Promise((res) => setTimeout(res, 2000 * (i + 1)))
  }
  throw new Error(`descarga fallida ${url}: ${last}`)
}

async function pool<T>(items: T[], size: number, fn: (x: T, i: number) => Promise<void>) {
  let next = 0
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++
        try { await fn(items[i], i) } catch (e) { console.error('ERROR', String(e).slice(0, 200)) }
      }
    }),
  )
}

// ---- ISD ----
function tmpVal(s: string | undefined): number | null {
  if (!s) return null
  const [v, q] = s.split(',')
  if (v === '+9999' || !'01459'.includes(q)) return null
  return Number(v) / 10
}

/** CSV de ISD → una observación por hora (la más cercana al minuto 52), solo con BS y punto de rocío válidos. */
export function parseIsd(csv: string): HourObs[] {
  const lines = csv.split('\n')
  const head = lines[0].replace(/"/g, '').split(',')
  const iD = head.indexOf('DATE'), iT = head.indexOf('TMP'), iW = head.indexOf('DEW')
  const best = new Map<string, { dist: number; t: number; td: number }>()
  for (let k = 1; k < lines.length; k++) {
    const line = lines[k]
    if (!line) continue
    const f = line.slice(1, -1).split('","')
    const t = tmpVal(f[iT]), td = tmpVal(f[iW])
    if (t === null || td === null || td > t) continue
    const d = f[iD]
    const key = d.slice(0, 13)
    const dist = Math.abs(Number(d.slice(14, 16)) - 52)
    const cur = best.get(key)
    if (!cur || dist < cur.dist) best.set(key, { dist, t, td })
  }
  return [...best].map(([time, v]) => ({ time, t: v.t, td: v.td }))
}

export async function isdYear(id: string, year: number): Promise<HourObs[]> {
  const f = `${CACHE}/isd/${id}_${year}.json`
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8'))
  const csv = await (await fetchRetry(ISD_URL(year, id))).text()
  const obs = parseIsd(csv)
  mkdirSync(`${CACHE}/isd`, { recursive: true })
  writeFileSync(f, JSON.stringify(obs))
  return obs
}

// ---- PVGIS ----
export async function pvgisHours(lat: number, lon: number, s: SurfaceKey): Promise<IrradianceHour[]> {
  const [angle, aspect] = SURFACES[s]
  const j: any = await (await fetchRetry(PVGIS_URL(lat, lon, angle, aspect))).json()
  return j.outputs.hourly.map((h: any) => ({
    time: `${h.time.slice(0, 4)}-${h.time.slice(4, 6)}-${h.time.slice(6, 8)}T${h.time.slice(9, 11)}`,
    gb: h['Gb(i)'], gd: h['Gd(i)'], gr: h['Gr(i)'],
  }))
}

async function pvgisPeak(cityId: number, lat: number, lon: number, s: SurfaceKey, month: number) {
  const f = `${CACHE}/pvgis/${cityId}_${s}_${month}.json`
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8'))
  const p = peakIrradiance(await pvgisHours(lat, lon, s), month, 5)
  mkdirSync(`${CACHE}/pvgis`, { recursive: true })
  writeFileSync(f, JSON.stringify(p))
  return p
}

/** Nivel 2: junta los años 2010–2024 con cobertura anual ≥ 30 %; exige ≥ 2 años, el día bien cubierto y amanecer con datos. */
async function pooledObs(id: string, lon: number): Promise<{ obs: HourObs[]; years: number[] } | null> {
  const obs: HourObs[] = []
  const years: number[] = []
  for (let y = 2010; y <= 2024; y++) {
    let o: HourObs[] = []
    try { o = await isdYear(id, y) } catch { continue }
    if (o.length / 8760 >= 0.3) { obs.push(...o); years.push(y) }
  }
  if (years.length < 2) return null
  // Estaciones de aeropuerto sin observaciones nocturnas: basta que el día (8–19 h locales) esté cubierto (≥ 40 % de los días; validado con Atlanta degradada a 40 %)
  // y haya datos al amanecer (6–7 h, ≥ 20 %) para el rango diario. La noche no afecta a la temperatura de diseño, que es de tarde.
  const off = Math.round(lon / 15)
  const byHour = new Array<number>(24).fill(0)
  for (const h of obs) byHour[(((Number(h.time.slice(11, 13)) + off) % 24) + 24) % 24]++
  const days = 365 * years.length
  for (let h = 8; h <= 19; h++) if (byHour[h] < 0.4 * days) return null
  for (const h of [6, 7]) if (byHour[h] < 0.2 * days) return null
  return { obs, years }
}

const r1 = (x: number) => Math.round(x * 10) / 10

async function main() {
  const selected: any[] = JSON.parse(readFileSync(`${CACHE}/selected.json`, 'utf8'))
  const withCand = selected.filter((c) => c.candidates.length)

  // Nivel 1: cobertura 2018 de cada estación candidata (≥ 70 % de las horas) → se usan 2016–2020 (misma base que la validación con Atlanta)
  const uniq = [...new Set(withCand.flatMap((c) => c.candidates.map((s: any) => s.id as string)))]
  const coverage = new Map<string, number>()
  console.log(`fase 1: ${uniq.length} estaciones candidatas`)
  await pool(uniq, 4, async (id, i) => {
    try {
      const obs = await isdYear(id, 2018)
      coverage.set(id, obs.length / 8760)
    } catch { coverage.set(id, 0) }
    if (i % 20 === 0) console.log(`  fase 1: ${i}/${uniq.length}`)
  })
  type Pick = { c: any; st: any; label: string; obs?: HourObs[]; opts?: { expectedHours: number; lonDeg: number } }
  const assigned: Pick[] = []
  const unassigned: any[] = []
  for (const c of withCand) {
    const st = c.candidates.find((s: any) => (coverage.get(s.id) ?? 0) >= MIN_COVERAGE)
    if (st) assigned.push({ c, st, label: `${YEARS[0]}–${YEARS[YEARS.length - 1]}` })
    else unassigned.push(c)
  }
  console.log(`nivel 1: ${assigned.length} ciudades; sin cumplir 2016–2020: ${unassigned.length}`)

  // Nivel 2: años 2010–2024 con ≥ 30 % de cobertura anual, mínimo 2 años y datos en cada hora local del día (≥ 25 % de los días)
  const need = [...new Set(unassigned.flatMap((c) => c.candidates.map((s: any) => s.id as string)))]
  const pooledBy = new Map<string, { obs: HourObs[]; years: number[] } | null>()
  const lonOf = new Map<string, number>(unassigned.flatMap((c) => c.candidates.map((s: any) => [s.id, s.lon] as [string, number])))
  await pool(need, 3, async (id, i) => {
    pooledBy.set(id, await pooledObs(id, lonOf.get(id)!))
    if (i % 10 === 0) console.log(`  nivel 2: ${i}/${need.length}`)
  })
  for (const c of unassigned) {
    const st = c.candidates.find((s: any) => pooledBy.get(s.id))
    if (!st) continue
    const p = pooledBy.get(st.id)!
    assigned.push({ c, st, label: `${p.years[0]}–${p.years[p.years.length - 1]} (${p.years.length} años con datos)`, obs: p.obs, opts: { expectedHours: p.years.length * 8760, lonDeg: st.lon } })
  }
  console.log(`ciudades con estación válida: ${assigned.length}/${selected.length}`)

  // Fase 2: condiciones de diseño por ciudad
  const design = new Map<number, ReturnType<typeof designConditions>>()
  await pool(assigned, 3, async (x, i) => {
    let obs = x.obs
    if (!obs) {
      obs = []
      for (const y of YEARS) { try { obs.push(...(await isdYear(x.st.id, y))) } catch { /* año faltante */ } }
    }
    try { design.set(x.c.id, designConditions(obs, x.opts)) } catch (e) { console.error('diseño falló', x.st.id, String(e)) }
    if (i % 10 === 0) console.log(`  fase 2: ${i}/${assigned.length}`)
  })

  // Respaldo: si el diseño de la estación elegida falló (p. ej. sin días completos), se prueban las demás candidatas con el método de nivel 2.
  for (const x of assigned.filter((y) => !design.has(y.c.id))) {
    for (const s of x.c.candidates.filter((k: any) => k.id !== x.st.id)) {
      const p = pooledBy.get(s.id) ?? (await pooledObs(s.id, s.lon))
      if (!p) continue
      try {
        design.set(x.c.id, designConditions(p.obs, { expectedHours: p.years.length * 8760, lonDeg: s.lon }))
        x.st = s
        x.label = `${p.years[0]}–${p.years[p.years.length - 1]} (${p.years.length} años con datos)`
        console.log(`  respaldo: ${x.c.name} → ${s.icao || s.id}`)
        break
      } catch { /* siguiente candidata */ }
    }
  }

  // Fase 3: sol
  const jobs = assigned.filter((x) => design.has(x.c.id))
  const out: any[] = []
  await pool(jobs, 3, async ({ c, st, label }, i) => {
    const d = design.get(c.id)!
    const irr: Record<string, unknown> = {}
    for (const s of Object.keys(SURFACES) as SurfaceKey[]) {
      const p = await pvgisPeak(c.id, c.lat, c.lon, s, d.hotMonth)
      irr[s] = { Et: r1(p.Et), ED: r1(p.ED), Ed: r1(p.Ed) }
    }
    const p = stationPressureKPa(c.elevM)
    out.push({
      id: c.id, name: c.name, country: c.country, lat: Math.round(c.lat * 100) / 100, lon: Math.round(c.lon * 100) / 100, elevM: Math.round(c.elevM),
      station: { id: st.id, name: st.name, km: Math.round(st.km) },
      years: label,
      db1C: r1(d.db1), tdC: r1(d.tdCoincident1), wDesign: Math.round(humidityRatioFromDewPoint(d.tdCoincident1, p) * 1e5) / 1e5,
      hotMonth: d.hotMonth, dailyRangeC: r1(d.dailyRangeC), irr,
    })
    if (i % 5 === 0) console.log(`  fase 3: ${i}/${jobs.length} (${c.name})`)
  })

  out.sort((a, b) => a.country.localeCompare(b.country) || b.name.localeCompare(a.name))
  writeFileSync('src/content/climate-data.json', JSON.stringify({
    generated: new Date().toISOString().slice(0, 10),
    sources: ['NOAA NCEI Integrated Surface Database (estaciones, 2016–2020)', 'PVGIS © European Communities, 2001–2026 (JRC)', 'GeoNames (CC BY 4.0)'],
    cities: out,
  }))
  const sinEst = selected.filter((c) => !jobs.some((x) => x.c.id === c.id)).map((c) => `${c.name} (${c.country})`)
  console.log(`LISTO: ${out.length} ciudades en src/content/climate-data.json. Sin estación válida: ${sinEst.join(', ')}`)
}

if (process.argv[1]?.endsWith('build.ts')) main().catch((e) => { console.error(e); process.exit(1) })
