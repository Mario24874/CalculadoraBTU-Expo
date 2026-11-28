import { describe, it, expect } from 'vitest'
import { defaultForm, newWall, newWindow, type CityData, type SpecificForm } from './specific-form'
import { buildSummary } from './specific-summary'

const irr = { Et: 100, ED: 60, Ed: 40 }
const city: CityData = {
  id: 7, name: 'Barquisimeto', country: 'VE', lat: 10, lon: -69, elevM: 606, station: { id: 'x', name: 'S', km: 10 }, years: '2016–2020',
  db1C: 33, tdC: 17, wDesign: 0.0148, hotMonth: 9, dailyRangeC: 9,
  irr: { N: irr, NE: irr, E: irr, SE: irr, S: irr, SW: irr, W: irr, NW: irr, H: irr },
}
function room(): SpecificForm {
  const f = defaultForm()
  f.cityId = 7; f.length = '3'; f.width = '3'; f.height = '2,5'; f.people = 2
  f.walls = (['N', 'E', 'S', 'W'] as const).map((o) => ({ ...newWall(), orientation: o, length: '3', faces: 'buffer' as const }))
  return f
}
const all = (s: ReturnType<typeof buildSummary>) => s.flatMap((x) => x.lines).join('\n')

describe('resumen de los datos del cálculo específico', () => {
  it('trae una sección por cada paso, en orden 1..8', () => {
    expect(buildSummary(room(), [city], 'es').map((s) => s.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })
  it('muestra ciudad, temperatura interior y medidas tal como se escribieron', () => {
    const s = buildSummary(room(), [city], 'es')
    expect(s[0].lines.join(' ')).toContain('Barquisimeto')
    expect(s[0].lines.join(' ')).toContain('24')
    expect(s[1].lines.join(' ')).toContain('3 × 3 × 2,5')
  })
  it('lista cada pared con a qué da (espacio sin A/C), su largo y su material', () => {
    const walls = buildSummary(room(), [city], 'es')[2].lines
    expect(walls).toHaveLength(4)
    for (const l of walls) { expect(l).toContain('Espacio sin aire acondicionado'); expect(l).toContain('3 m') }
  })
  it('una pared exterior incluye su orientación; una que da a otro cuarto con A/C no pide medidas', () => {
    const f = room(); f.walls[0] = { ...newWall(), orientation: 'W', faces: 'exterior', length: '3' }; f.walls[1] = { ...newWall(), faces: 'conditioned' }
    const l = buildSummary(f, [city], 'es')[2].lines
    expect(l[0]).toContain('Oeste'); expect(l[1]).toContain('Otro cuarto con aire acondicionado'); expect(l[1]).not.toContain(' m')
  })
  it('techo expuesto muestra su material; sin ventanas ni puertas dice «Ninguno»', () => {
    const s = buildSummary(room(), [city], 'es')
    expect(s[3].lines.join(' ')).toContain('Platabanda')
    expect(s[4].lines).toEqual(['Ninguno']); expect(s[5].lines).toEqual(['Ninguno'])
  })
  it('ventana con medidas, orientación y cantidad', () => {
    const f = room(); f.windows = [{ ...newWindow(), orientation: 'S', width: '1,2', height: '1', count: 2 }]
    const l = buildSummary(f, [city], 'es')[4].lines[0]
    expect(l).toContain('Sur'); expect(l).toContain('1,2 × 1 m'); expect(l).toContain('× 2')
  })
  it('personas, equipos y mascotas aparecen solo si se pusieron', () => {
    const f = room(); f.equip.laptop = 1; f.dogs = '1'; f.dogKg = '10'
    const t = buildSummary(f, [city], 'es')[6].lines.join('\n')
    expect(t).toContain('2'); expect(t).toContain('50 W'); expect(t).toContain('10 kg')
    expect(buildSummary(room(), [city], 'es')[6].lines.join('\n')).not.toContain('kg')
  })
  it('sale en inglés cuando se pide', () => {
    expect(all(buildSummary(room(), [city], 'en'))).toContain('Space without air conditioning')
  })
})
