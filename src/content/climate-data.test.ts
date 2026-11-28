import { describe, it, expect } from 'vitest'
import climate from './climate-data.json'
import { ORIENTATIONS, type CityData } from '../lib/specific-form'
import { buildInput, defaultForm } from '../lib/specific-form'
import { computeSpecific } from '../lib/specific'

const cities = (climate as unknown as { cities: CityData[] }).cities

describe('datos de clima compilados (src/content/climate-data.json)', () => {
  it('no es el marcador: hay al menos 80 ciudades (falla si se empaqueta sin compilar)', () => {
    expect(climate.generated).not.toBe('placeholder')
    expect(cities.length).toBeGreaterThanOrEqual(80)
  })
  it('ids únicos y estación a ≤ 60 km', () => {
    expect(new Set(cities.map((c) => c.id)).size).toBe(cities.length)
    for (const c of cities) expect(c.station.km, c.name).toBeLessThanOrEqual(60)
  })
  it('valores físicamente razonables por ciudad', () => {
    for (const c of cities) {
      expect(c.db1C, `${c.name} db1`).toBeGreaterThan(15); expect(c.db1C, `${c.name} db1`).toBeLessThan(50)
      expect(c.tdC, `${c.name} td`).toBeLessThanOrEqual(c.db1C)
      expect(c.wDesign, `${c.name} W`).toBeGreaterThan(0.002); expect(c.wDesign, `${c.name} W`).toBeLessThan(0.035)
      expect(c.dailyRangeC, `${c.name} rango`).toBeGreaterThan(2); expect(c.dailyRangeC, `${c.name} rango`).toBeLessThan(25)
      expect(c.hotMonth).toBeGreaterThanOrEqual(1); expect(c.hotMonth).toBeLessThanOrEqual(12)
    }
  })
  it('irradiancia: 8 fachadas + horizontal con total ≈ directa + difusa y la horizontal supera a todas las verticales', () => {
    for (const c of cities) {
      for (const o of [...ORIENTATIONS, 'H' as const]) {
        const e = c.irr[o]
        expect(e.Et, `${c.name} ${o}`).toBeGreaterThan(0)
        expect(Math.abs(e.ED + e.Ed - e.Et) / e.Et, `${c.name} ${o}`).toBeLessThan(0.02)
      }
      const maxV = Math.max(...ORIENTATIONS.map((o) => c.irr[o].Et))
      expect(c.irr.H.Et, c.name).toBeGreaterThan(maxV * 0.8)
    }
  })
  it('en latitudes medias (≥ 25°) la fachada que mira al ecuador recibe más que la opuesta, en ambos hemisferios', () => {
    // Regresión: PVGIS trataba aspect=0 de forma especial en el hemisferio sur y daba el muro sur como un plano inclinado.
    const medias = cities.filter((c) => Math.abs(c.lat) >= 25)
    expect(medias.length).toBeGreaterThan(20)
    for (const c of medias) {
      const sol = c.lat > 0 ? c.irr.S.Et : c.irr.N.Et
      const opuesta = c.lat > 0 ? c.irr.N.Et : c.irr.S.Et
      expect(sol, `${c.name} (${c.lat})`).toBeGreaterThan(opuesta)
    }
  })
  it('ninguna fachada vertical supera el 95 % de la horizontal (un muro no recibe más que el suelo en el pico)', () => {
    for (const c of cities) for (const o of ORIENTATIONS) expect(c.irr[o].Et, `${c.name} ${o}`).toBeLessThan(c.irr.H.Et * 0.95)
  })
  it('cada ciudad produce un cálculo completo sin errores', () => {
    for (const c of cities) {
      const f = defaultForm(); f.cityId = c.id; f.length = '4'; f.width = '3'; f.height = '2,6'; f.walls[0].length = '4'
      const b = buildInput(f, cities)
      expect(b.ok, c.name).toBe(true)
      if (b.ok) { const r = computeSpecific(b.input); expect(r.total, c.name).toBeGreaterThan(0); expect(Number.isFinite(r.total), c.name).toBe(true) }
    }
  })
})
