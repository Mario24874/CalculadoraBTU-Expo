import { describe, it, expect } from 'vitest'
import { calculateBtu, toMeters, M2_TO_FT2, BtuInputError, TABLE } from './btu'

// Entrada base: 5,5 × 4 m = 22 m² (236,8 pies²), techo 2,4 m, 2 personas, sin cocina, luz normal.
const base = { lengthM: 5.5, widthM: 4, heightM: 2.4, people: 2, kitchen: false, sun: 'normal' as const }
const total = (o = {}) => calculateBtu({ ...base, ...o }).totalBtu

describe('tabla de capacidad (ENERGY STAR, techo de 8 pies)', () => {
  it('22 m² → 6 000 BTU/h', () => expect(total()).toBe(6000))
  it('el caso que motivó el refactor (5,5×4×2,8 m) da ~6 000, no 32 000', () => {
    expect(total({ heightM: 2.8 })).toBe(6000)
  })
  it('12 m² (129,2 pies²) → 5 000', () => expect(total({ lengthM: 4, widthM: 3 })).toBe(5000))
  it('cada fila de la tabla (valor medio de su rango)', () => {
    const ft2 = (a: number) => Math.sqrt(a / M2_TO_FT2) // cuarto cuadrado de a pies²
    for (const [min, , btu] of TABLE) {
      const lado = ft2(min + 1)
      expect(total({ lengthM: lado, widthM: lado })).toBe(btu)
    }
  })
  it('el límite superior de cada fila es exclusivo: 150 pies² exactos → 6 000; 149 → 5 000', () => {
    expect(total({ lengthM: toMeters(10, 'ft'), widthM: toMeters(15, 'ft') })).toBe(6000)
    expect(total({ lengthM: toMeters(10, 'ft'), widthM: toMeters(14.9, 'ft') })).toBe(5000)
  })
  it('exactamente 100 pies² está en la tabla (5 000, sin aviso)', () => {
    const r = calculateBtu({ ...base, lengthM: toMeters(10, 'ft'), widthM: toMeters(10, 'ft') })
    expect(r.totalBtu).toBe(5000)
    expect(r.outOfTable).toBeNull()
  })
})

describe('ajustes (ENERGY STAR): primero el porcentaje, luego se suma', () => {
  it('muy soleado +10 %', () => expect(total({ sun: 'sunny' })).toBe(6600))
  it('muy sombreado −10 %', () => expect(total({ sun: 'shaded' })).toBe(5400))
  it('más de 2 personas: +600 por cada una adicional', () => {
    expect(total({ people: 1 })).toBe(6000)
    expect(total({ people: 2 })).toBe(6000)
    expect(total({ people: 3 })).toBe(6600)
    expect(total({ people: 4 })).toBe(7200)
  })
  it('cocina +4 000', () => expect(total({ kitchen: true })).toBe(10000))
  it('combinados: soleado + 4 personas + cocina = 6 600 + 1 200 + 4 000', () => {
    expect(total({ sun: 'sunny', people: 4, kitchen: true })).toBe(11800)
  })
  it('el resultado trae el desglose de cada paso', () => {
    const r = calculateBtu({ ...base, sun: 'sunny', people: 4, kitchen: true })
    expect(r.baseBtu).toBe(6000)
    expect(r.breakdown.map((b) => [b.key, b.btu])).toEqual([['sun', 600], ['people', 1200], ['kitchen', 4000]])
  })
})

describe('fuera de tabla y avisos (fallas ruidosas, nunca un número inventado)', () => {
  it('menos de 100 pies² (8 m²): 5 000 con aviso «below»', () => {
    const r = calculateBtu({ ...base, lengthM: 4, widthM: 2 })
    expect(r.totalBtu).toBe(5000)
    expect(r.outOfTable).toBe('below')
  })
  it('2 500 pies² o más (250 m²): sin cifra y aviso «above»', () => {
    const r = calculateBtu({ ...base, lengthM: 20, widthM: 12.5 })
    expect(r.totalBtu).toBeNull()
    expect(r.baseBtu).toBeNull()
    expect(r.outOfTable).toBe('above')
  })
  it('techo > 2,44 m (8 pies): aviso de techo alto y el número NO cambia', () => {
    const alto = calculateBtu({ ...base, heightM: 3.2 })
    expect(alto.notes).toContain('high-ceiling')
    expect(alto.totalBtu).toBe(6000)
    expect(calculateBtu({ ...base, heightM: 2.44 }).notes).not.toContain('high-ceiling')
  })
  it('siempre incluye el aviso de no sobredimensionar', () => {
    expect(calculateBtu({ ...base, kitchen: true }).notes).toContain('no-oversize')
  })
})

describe('entradas inválidas fallan con error explícito', () => {
  const bad = (o: object) => () => calculateBtu({ ...base, ...o } as never)
  it('largo/ancho/alto no positivos o no finitos', () => {
    for (const k of ['lengthM', 'widthM', 'heightM']) {
      for (const v of [0, -1, NaN, Infinity]) expect(bad({ [k]: v })).toThrow(BtuInputError)
    }
  })
  it('límites razonables (largo/ancho ≤ 100 m, alto 1,8–6 m)', () => {
    expect(bad({ lengthM: 101 })).toThrow(BtuInputError)
    expect(bad({ heightM: 1.7 })).toThrow(BtuInputError)
    expect(bad({ heightM: 6.1 })).toThrow(BtuInputError)
  })
  it('personas: entero entre 1 y 50', () => {
    for (const v of [0, -2, 1.5, 51, NaN]) expect(bad({ people: v })).toThrow(BtuInputError)
  })
  it('luz desconocida', () => expect(bad({ sun: 'mucha' })).toThrow(BtuInputError))
})

describe('unidades', () => {
  it('pies → metros', () => expect(toMeters(10, 'ft')).toBeCloseTo(3.048, 6))
  it('metros se queda igual', () => expect(toMeters(5.5, 'm')).toBe(5.5))
  it('m² → pies²', () => expect(22 * M2_TO_FT2).toBeCloseTo(236.8, 1))
})
