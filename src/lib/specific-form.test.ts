import { describe, it, expect } from 'vitest'
import { defaultForm, validateStep, buildInput, nearestCities, filterCities, type SpecificForm, type CityData } from './specific-form'
import { computeSpecific } from './specific'

const irr = { Et: 100, ED: 60, Ed: 40 }
const caracas: CityData = {
  id: 1, name: 'Caracas', country: 'VE', lat: 10.5, lon: -66.9, elevM: 900, station: { id: 'x', name: 'S', km: 10 }, years: '2016–2020',
  db1C: 33, tdC: 20, wDesign: 0.0148, hotMonth: 9, dailyRangeC: 9,
  irr: { N: irr, NE: irr, E: irr, SE: irr, S: irr, SW: irr, W: irr, NW: irr, H: irr },
}
const madrid: CityData = { ...caracas, id: 2, name: 'Madrid', country: 'ES', lat: 40.4, lon: -3.7, elevM: 650 }
const cities = [caracas, madrid]

function filled(): SpecificForm {
  const f = defaultForm()
  f.cityId = 1
  f.length = '4'; f.width = '3'; f.height = '2,6'
  f.walls[0].length = '4'
  return f
}

describe('paso 1 · ubicación', () => {
  it('sin ciudad elegida falla con el error «city»', () => {
    const r = validateStep(1, defaultForm(), cities)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.city).toBe('required')
  })
  it('con ciudad y valores por defecto pasa', () => expect(validateStep(1, filled(), cities).ok).toBe(true))
  it('temperatura interior fuera de rango (10 °C) falla', () => {
    const f = filled(); f.indoorC = '10'
    const r = validateStep(1, f, cities)
    expect(r.ok).toBe(false)
  })
  it('acepta coma decimal', () => {
    const f = filled(); f.indoorC = '24,5'
    expect(validateStep(1, f, cities).ok).toBe(true)
  })
})

describe('paso 2 · espacio', () => {
  it('largo, ancho y alto obligatorios y dentro de rango', () => {
    const f = filled(); f.length = ''
    expect(validateStep(2, f, cities).ok).toBe(false)
    const g = filled(); g.height = '9'
    expect(validateStep(2, g, cities).ok).toBe(false)
    expect(validateStep(2, filled(), cities).ok).toBe(true)
  })
  it('área de espacios conectados vacía = 0; negativa o texto falla', () => {
    const f = filled(); f.connectedArea = ''
    expect(validateStep(2, f, cities).ok).toBe(true)
    f.connectedArea = '-3'
    expect(validateStep(2, f, cities).ok).toBe(false)
    f.connectedArea = 'abc'
    expect(validateStep(2, f, cities).ok).toBe(false)
  })
})

describe('paso 3 · paredes', () => {
  it('una pared exterior sin largo falla', () => {
    const f = filled(); f.walls[0].length = ''
    expect(validateStep(3, f, cities).ok).toBe(false)
  })
  it('se permite no tener ninguna pared exterior (cuarto interior)', () => {
    const f = filled(); f.walls = []
    expect(validateStep(3, f, cities).ok).toBe(true)
  })
  it('el aislante pide espesor positivo', () => {
    const f = filled(); f.walls[0].insulationId = 'eps'; f.walls[0].insulationCm = '0'
    expect(validateStep(3, f, cities).ok).toBe(false)
    f.walls[0].insulationCm = '5'
    expect(validateStep(3, f, cities).ok).toBe(true)
  })
})

describe('paso 5 · ventanas', () => {
  it('ventana sin medidas falla; con medidas pasa', () => {
    const f = filled()
    f.windows.push({ ...f.windows[0] ?? { orientation: 'W', width: '', height: '', glass: 'clear1', frame: 'aluminum', operable: true, curtain: false, screen: false, count: 1 } })
    expect(validateStep(5, f, cities).ok).toBe(false)
    f.windows[0].width = '1,2'; f.windows[0].height = '1'
    expect(validateStep(5, f, cities).ok).toBe(true)
  })
})

describe('buildInput + motor', () => {
  it('con los datos por defecto produce un resultado coherente y positivo', () => {
    const f = filled()
    const v = buildInput(f, cities)
    expect(v.ok).toBe(true)
    if (!v.ok) return
    const r = computeSpecific(v.input)
    expect(r.total).toBeGreaterThan(0)
    expect(r.equipment).not.toBeNull()
  })
  it('usa la altitud y la temperatura de diseño editadas por el usuario', () => {
    const f = filled(); f.db1Override = '38'; f.elevOverride = '1500'
    const v = buildInput(f, cities)
    expect(v.ok && v.input.climate.db1C).toBe(38)
    expect(v.ok && v.input.climate.elevM).toBe(1500)
  })
  it('sin editar, usa los valores de la ciudad', () => {
    const v = buildInput(filled(), cities)
    expect(v.ok && v.input.climate.db1C).toBe(33)
    expect(v.ok && v.input.climate.elevM).toBe(900)
  })
  it('equipos: presets × cantidad + otros vatios; mascotas y plantas llegan al motor', () => {
    const f = filled()
    f.equip = { laptop: 2, tv: 1, pc: 0 }; f.otherEquipW = '100'
    f.dogs = '1'; f.dogKg = '10'; f.cats = '1'; f.catKg = '4'; f.plants = 3
    const v = buildInput(f, cities)
    expect(v.ok).toBe(true)
    if (!v.ok) return
    expect(v.input.equipmentW.reduce((s, x) => s + x, 0)).toBe(2 * 50 + 120 + 100)
    expect(v.input.pets).toEqual([{ kind: 'dog', kg: 10 }, { kind: 'cat', kg: 4 }])
    expect(v.input.plants).toBe(3)
  })
  it('perros sin peso falla en el paso 7', () => {
    const f = filled(); f.dogs = '1'; f.dogKg = ''
    expect(validateStep(7, f, cities).ok).toBe(false)
  })
  it('el espesor elegido debe existir para el material (si no, falla ruidosamente al construir)', () => {
    const f = filled(); f.walls[0].material = 'concreteBlock'; f.walls[0].thickness = '15'
    expect(validateStep(3, f, cities).ok).toBe(false)
  })
})

describe('ciudades', () => {
  it('nearestCities ordena por distancia', () => {
    const r = nearestCities(cities, 10, -67, 2)
    expect(r[0].name).toBe('Caracas')
  })
  it('filterCities ignora tildes y mayúsculas', () => {
    expect(filterCities(cities, 'CARÁCAS').map((c) => c.name)).toEqual(['Caracas'])
    expect(filterCities(cities, 've').map((c) => c.name)).toContain('Caracas')
    expect(filterCities(cities, '')).toHaveLength(2)
  })
})
