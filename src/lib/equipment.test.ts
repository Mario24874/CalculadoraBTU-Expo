import { describe, it, expect } from 'vitest'
import { suggestEquipment, SPLIT_SIZES } from './equipment'

describe('tamaños comerciales (lista de Mario + 36.000, con fuente)', () => {
  it('5.000, 9.000, 12.000, 15.000, 18.000, 24.000, 30.000 y 36.000 BTU/h', () => {
    expect([...SPLIT_SIZES]).toEqual([5000, 9000, 12000, 15000, 18000, 24000, 30000, 36000])
  })
})

describe('suggestEquipment: siempre el tamaño comercial inmediato SUPERIOR', () => {
  it('sin cifra (fuera de tabla) → null', () => expect(suggestEquipment(null)).toBeNull())
  it('el ejemplo de Mario: 13.500 → 15.000', () => {
    expect(suggestEquipment(13500)).toEqual({ below: 12000, recommended: 15000, exact: false, tooSmall: false, tooBig: false, excessPct: 11 })
  })
  it('entre dos tamaños recomienda el de arriba, nunca el de abajo', () => {
    expect(suggestEquipment(11800)).toMatchObject({ below: 9000, recommended: 12000, excessPct: 2 })
    expect(suggestEquipment(12001)).toMatchObject({ below: 12000, recommended: 15000 })
    expect(suggestEquipment(6000)).toMatchObject({ below: 5000, recommended: 9000, excessPct: 50 })
    expect(suggestEquipment(34000)).toMatchObject({ below: 30000, recommended: 36000, excessPct: 6 })
  })
  it('coincidencia exacta con un tamaño: se recomienda ese y no hay exceso', () => {
    for (const s of SPLIT_SIZES) expect(suggestEquipment(s)).toMatchObject({ exact: true, recommended: s, excessPct: 0, tooSmall: false, tooBig: false })
  })
  it('menos de 5.000: se recomienda 5.000 y se avisa', () => {
    expect(suggestEquipment(4000)).toEqual({ below: null, recommended: 5000, exact: false, tooSmall: true, tooBig: false, excessPct: 25 })
  })
  it('más de 36.000: sin tamaño recomendado y se avisa', () => {
    expect(suggestEquipment(36001)).toEqual({ below: 36000, recommended: null, exact: false, tooSmall: false, tooBig: true, excessPct: 0 })
  })
})
