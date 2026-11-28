/**
 * Cálculos puros del compilador de clima (paso 2 de D12). Se validan contra datos documentados en scripts/climate/validate.ts.
 * Fuentes (leídas el 28-nov-2026):
 *  - Condiciones de diseño por percentil de todas las horas y BH/Td coincidente a ±1 °F: NOAA/NCDC, Engineering Weather Data (método descrito en D12-BTU-INVESTIGACION.md §3).
 *  - Presión según altitud y relación de humedad: ASHRAE Fundamentals cap. 1 (ecuaciones de atmósfera estándar y W = 0,621945·pw/(p − pw)).
 *  - Presión de saturación: fórmula de Magnus con los coeficientes de Alduchov y Eskridge (1996): 0,61094·exp(17,625·T/(T + 243,04)) kPa.
 */

/** 1 Btu/h·ft² = 3,15459 W/m². */
export const WM2_PER_BTUH_FT2 = 3.15459

export const cToF = (c: number): number => (c * 9) / 5 + 32

export function saturationPressureKPa(tC: number): number {
  return 0.61094 * Math.exp((17.625 * tC) / (tC + 243.04))
}

/** Presión barométrica estándar a la altitud `elevM` (m): 101,325·(1 − 2,25577·10⁻⁵·z)^5,2559 kPa. */
export function stationPressureKPa(elevM: number): number {
  return 101.325 * Math.pow(1 - 2.25577e-5 * elevM, 5.2559)
}

/** W (kg de agua por kg de aire seco) a partir del punto de rocío y la presión: la presión de vapor es la de saturación al punto de rocío. */
export function humidityRatioFromDewPoint(tdC: number, pKPa: number): number {
  const pw = saturationPressureKPa(tdC)
  return (0.621945 * pw) / (pKPa - pw)
}

export interface HourObs {
  /** ISO local o UTC `YYYY-MM-DDTHH` (solo se usan mes, día y hora). */
  time: string
  /** Bulbo seco, °C. */
  t: number
  /** Punto de rocío, °C. */
  td: number
}

export interface DesignConditions {
  /** Mes (1–12) con la temperatura media más alta. */
  hotMonth: number
  /** BS superado por el 0,4 %, 1 % y 2 % de las horas, °C. */
  db04: number
  db1: number
  db2: number
  /** Punto de rocío medio de las horas a ±0,55 °C (≈ ±1 °F) del BS 1 %, °C, y nº de horas usadas. */
  tdCoincident1: number
  coincidentHours: number
  /** Rango diario medio (máx − mín) del mes más cálido, °C. */
  dailyRangeC: number
  hoursUsed: number
}

const NEAR_BAND_C = 0.55

export interface DesignOptions {
  /** Horas esperadas en el período (años × 8 760). Activa el percentil ponderado por hora local para series con huecos. */
  expectedHours?: number
  /** Longitud de la estación (°): permite conocer la hora local (≈ longitud/15) y aceptar días sin observaciones nocturnas. */
  lonDeg?: number
}

const localHour = (time: string, lonDeg: number) => (((Number(time.slice(11, 13)) + Math.round(lonDeg / 15)) % 24) + 24) % 24

export function designConditions(hours: HourObs[], opts: DesignOptions = {}): DesignConditions {
  const ok = hours.filter((h) => Number.isFinite(h.t) && Number.isFinite(h.td))
  if (ok.length === 0) throw new Error('designConditions: sin datos válidos')
  const sorted = ok.map((h) => h.t).sort((a, b) => a - b)
  const n = sorted.length
  let pct = (p: number) => sorted[Math.min(n - 1, Math.floor(n * (1 - p / 100)))]
  if (opts.expectedHours !== undefined && opts.lonDeg !== undefined) {
    // Percentil ponderado: cada observación pesa (días esperados / observaciones de su hora local), con tope 5. Las horas nocturnas ausentes
    // son más frías que el valor de diseño (que ocurre por la tarde), así que no cambian el percentil; los huecos diurnos sí se reponen.
    const expectedDays = opts.expectedHours / 24
    const count = new Array<number>(24).fill(0)
    for (const h of ok) count[localHour(h.time, opts.lonDeg)]++
    const weighted = ok.map((h) => ({ t: h.t, w: Math.min(5, Math.max(1, expectedDays / count[localHour(h.time, opts.lonDeg!)])) })).sort((a, b) => b.t - a.t)
    pct = (p: number) => {
      const target = (p / 100) * opts.expectedHours!
      let acc = 0
      for (const x of weighted) { acc += x.w; if (acc >= target) return x.t }
      return weighted[weighted.length - 1].t
    }
  }
  const db1 = pct(1)

  const near = ok.filter((h) => Math.abs(h.t - db1) <= NEAR_BAND_C)
  const tdCoincident1 = near.reduce((s, h) => s + h.td, 0) / near.length

  const byMonth = new Map<number, number[]>()
  const byDay = new Map<string, Array<{ t: number; lh: number }>>()
  for (const h of ok) {
    const m = Number(h.time.slice(5, 7))
    if (!byMonth.has(m)) byMonth.set(m, [])
    byMonth.get(m)!.push(h.t)
    const d = h.time.slice(0, 10)
    if (!byDay.has(d)) byDay.set(d, [])
    byDay.get(d)!.push({ t: h.t, lh: opts.lonDeg === undefined ? -1 : localHour(h.time, opts.lonDeg) })
  }
  let hotMonth = 0
  let hotMean = -Infinity
  for (const [m, v] of byMonth) {
    const mean = v.reduce((s, x) => s + x, 0) / v.length
    if (mean > hotMean) {
      hotMean = mean
      hotMonth = m
    }
  }
  // Rango diario del mes más cálido: días con ≥ 20 horas de dato; con la longitud conocida también valen días sin noche
  // (≥ 6 observaciones, con una al amanecer —5 a 8 h locales— y otra por la tarde —12 a 17 h—).
  const ranges: number[] = []
  for (const [d, v] of byDay) {
    if (Number(d.slice(5, 7)) !== hotMonth) continue
    const complete = v.length >= 20
    const partial = opts.lonDeg !== undefined && v.length >= 6 && v.some((x) => x.lh >= 5 && x.lh <= 8) && v.some((x) => x.lh >= 12 && x.lh <= 17)
    if (complete || partial) { const ts = v.map((x) => x.t); ranges.push(Math.max(...ts) - Math.min(...ts)) }
  }
  if (ranges.length === 0) throw new Error(`designConditions: el mes más cálido (${hotMonth}) no tiene días completos`)

  return {
    hotMonth,
    db04: pct(0.4),
    db1,
    db2: pct(2),
    tdCoincident1,
    coincidentHours: near.length,
    dailyRangeC: ranges.reduce((s, x) => s + x, 0) / ranges.length,
    hoursUsed: n,
  }
}

export interface IrradianceHour {
  time: string
  /** Directa, difusa y reflejada sobre la superficie, W/m² (PVGIS `Gb(i)`, `Gd(i)`, `Gr(i)`). */
  gb: number
  gd: number
  gr: number
}

export interface PeakIrradiance {
  /** Pico total, directo y difuso (incluye reflejada, como la Tabla 10 de ASHRAE), Btu/h·ft². */
  Et: number
  ED: number
  Ed: number
  /** Días usados en el promedio. */
  days: number
}

/**
 * Pico de irradiancia de una orientación en el mes de diseño: promedio de los `topN` días más intensos del mes
 * (máximo horario total de cada día) y de la directa/difusa en esa hora. Misma base que la validación contra la Tabla 10 de ASHRAE.
 */
export function peakIrradiance(hours: IrradianceHour[], month: number, topN = 5): PeakIrradiance {
  const best = new Map<string, { tot: number; gb: number; dif: number }>()
  for (const h of hours) {
    if (Number(h.time.slice(5, 7)) !== month) continue
    const tot = h.gb + h.gd + h.gr
    const day = h.time.slice(0, 10)
    const cur = best.get(day)
    if (!cur || tot > cur.tot) best.set(day, { tot, gb: h.gb, dif: h.gd + h.gr })
  }
  if (best.size === 0) throw new Error(`peakIrradiance: sin datos en el mes ${month}`)
  const top = [...best.values()].sort((a, b) => b.tot - a.tot).slice(0, topN)
  const mean = (f: (x: (typeof top)[number]) => number) => top.reduce((s, x) => s + f(x), 0) / top.length / WM2_PER_BTUH_FT2
  return { Et: mean((x) => x.tot), ED: mean((x) => x.gb), Ed: mean((x) => x.dif), days: top.length }
}
