import { describe, it, expect } from 'vitest'
import {
  saturationPressureKPa,
  stationPressureKPa,
  humidityRatioFromDewPoint,
  designConditions,
  peakIrradiance,
  WM2_PER_BTUH_FT2,
  cToF,
} from './climate-calc'

describe('psicrometría (referencia: estándar IAPWS-IF97, calculado con el paquete Python «iapws» el 28-nov-2026)', () => {
  it('presión de saturación (IAPWS-IF97: 0 °C 0,6112 · 10 °C 1,2282 · 20 °C 2,3392 · 30 °C 4,2467 kPa) con error < 0,5 %', () => {
    for (const [t, ref] of [[0, 0.6112], [10, 1.2282], [20, 2.3392], [30, 4.2467]] as const)
      expect(Math.abs(saturationPressureKPa(t) / ref - 1)).toBeLessThan(0.005)
  })
  it('presión a 0 m = 101,325 kPa y a 1 000 m ≈ 89,87 kPa (de la misma ecuación estándar, calculada a mano)', () => {
    expect(stationPressureKPa(0)).toBeCloseTo(101.325, 3)
    expect(stationPressureKPa(1000)).toBeCloseTo(89.87, 1)
  })
  it('relación de humedad con punto de rocío 20 °C al nivel del mar (IAPWS: 0,014698) con error < 0,5 %', () => {
    expect(Math.abs(humidityRatioFromDewPoint(20, 101.325) / 0.014698 - 1)).toBeLessThan(0.005)
  })
  it('a mayor altitud la misma humedad da mayor relación de humedad', () => {
    expect(humidityRatioFromDewPoint(20, stationPressureKPa(1000))).toBeGreaterThan(humidityRatioFromDewPoint(20, 101.325))
  })
  it('conversión °C → °F', () => expect(cToF(33.1)).toBeCloseTo(91.58, 2))
})

/** 30 días × 24 h; temperatura = base + oscilación diaria de amplitud `range` (máx − mín = range), punto de rocío = t − 10. */
function syntheticHours(month: string, base: number, range: number, days = 30) {
  const out: Array<{ time: string; t: number; td: number }> = []
  for (let d = 1; d <= days; d++)
    for (let h = 0; h < 24; h++) {
      const t = base + (range * (h / 23) - range / 2) // sube de base−range/2 a base+range/2
      out.push({ time: `2018-${month}-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}`, t, td: t - 10 })
    }
  return out
}

describe('designConditions (método NOAA/NCDC: percentil de todas las horas)', () => {
  it('el mes más cálido por media y su rango diario medio', () => {
    const hours = [...syntheticHours('01', 20, 6), ...syntheticHours('07', 30, 12)]
    const r = designConditions(hours)
    expect(r.hotMonth).toBe(7)
    expect(r.dailyRangeC).toBeCloseTo(12, 5)
  })
  it('BS 1 % = valor superado por el 1 % de las horas', () => {
    // 1 000 horas con t = 0,0 … 99,9
    const hours = Array.from({ length: 1000 }, (_, i) => ({ time: `2018-07-${String(1 + Math.floor(i / 24)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}`, t: i / 10, td: i / 10 - 5 }))
    const r = designConditions(hours)
    expect(r.db1).toBeCloseTo(99.0, 1)
  })
  it('punto de rocío coincidente = media de las horas a ±0,55 °C del BS', () => {
    const hours = syntheticHours('07', 30, 12)
    const r = designConditions(hours)
    expect(Math.abs(r.tdCoincident1 - (r.db1 - 10))).toBeLessThan(0.6)
  })
  it('descarta horas sin dato (NaN) y avisa de la cobertura', () => {
    const hours = syntheticHours('07', 30, 12)
    hours[5] = { ...hours[5], t: NaN }
    const r = designConditions(hours)
    expect(r.hoursUsed).toBe(hours.length - 1)
  })
  it('sin horas suficientes falla ruidosamente', () => {
    expect(() => designConditions([])).toThrow(/sin datos/i)
  })
})

describe('designConditions con huecos nocturnos (estaciones de aeropuerto que no observan de noche)', () => {
  /** 28 días con ciclo diario: máx 33 °C a las 15 h locales, mín 21 °C a las 5 h; algunos días más calientes. Longitud 0: hora local = hora UTC. */
  const full: Array<{ time: string; t: number; td: number }> = []
  for (let d = 0; d < 28; d++)
    for (let h = 0; h < 24; h++) {
      const base = 27 + 6 * Math.cos(((h - 15) / 24) * 2 * Math.PI) + (d % 10) * 0.3
      full.push({ time: `2018-07-${String(d + 1).padStart(2, '0')}T${String(h).padStart(2, '0')}`, t: Math.round(base * 10) / 10, td: base - 8 })
    }
  const sinNoche = full.filter((x) => Number(x.time.slice(11, 13)) >= 6)
  it('con opciones de longitud, el BS 1 % de la serie sin noche coincide con el de la serie completa (±0,3 °C)', () => {
    const a = designConditions(full)
    const b = designConditions(sinNoche, { expectedHours: full.length, lonDeg: 0 })
    expect(Math.abs(a.db1 - b.db1)).toBeLessThan(0.3)
  })
  it('rango diario con días parciales (6–23 h locales): no pasa de 2,5 °C de diferencia y SUBESTIMA (el mínimo real ocurre antes de las 6 h), lo que es conservador porque el rango resta carga', () => {
    const a = designConditions(full)
    const b = designConditions(sinNoche, { expectedHours: full.length, lonDeg: 0 })
    expect(a.dailyRangeC - b.dailyRangeC).toBeGreaterThanOrEqual(0)
    expect(a.dailyRangeC - b.dailyRangeC).toBeLessThan(2.5)
  })
  it('sin opciones, esos días parciales no cuentan y falla ruidosamente (comportamiento previo)', () => {
    expect(() => designConditions(sinNoche)).toThrow(/días completos/)
  })
})

describe('peakIrradiance (pico de una orientación en el mes de diseño)', () => {
  const W = WM2_PER_BTUH_FT2
  // 3 días del mes 7 con picos de total 300, 400, 500 W/m²; y un día del mes 1 con 900 (debe ignorarse)
  const rec = (time: string, gb: number, gd: number, gr: number) => ({ time, gb, gd, gr })
  const data = [
    rec('2018-07-01T10', 100, 100, 100), rec('2018-07-01T15', 200, 50, 50), // máx. 300
    rec('2018-07-02T15', 300, 60, 40), // 400
    rec('2018-07-03T15', 380, 80, 40), rec('2018-07-03T16', 100, 10, 10), // 500
    rec('2018-01-05T15', 800, 50, 50), // otro mes
  ]
  it('promedia el máximo diario de los N días más intensos del mes', () => {
    const p = peakIrradiance(data, 7, 2)
    expect(p.Et).toBeCloseTo(((400 + 500) / 2) / W, 5)
  })
  it('directa = Gb; difusa = Gd + Gr (incluye reflejada, como ASHRAE) en las horas del pico', () => {
    const p = peakIrradiance(data, 7, 2)
    expect(p.ED).toBeCloseTo(((300 + 380) / 2) / W, 5)
    expect(p.Ed).toBeCloseTo(((100 + 120) / 2) / W, 5)
  })
  it('si hay menos días que N usa los que haya', () => {
    expect(peakIrradiance(data, 7, 10).days).toBe(3)
  })
  it('mes sin datos falla ruidosamente', () => {
    expect(() => peakIrradiance(data, 3, 5)).toThrow(/sin datos/i)
  })
  it('factor de conversión W/m² por Btu/h·ft²', () => expect(W).toBeCloseTo(3.15459, 5))
})
