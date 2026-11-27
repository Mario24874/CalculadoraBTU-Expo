import { describe, it, expect } from 'vitest'
import { suggestEquipment, SPLIT_SIZES } from './equipment'

describe('tamaños comerciales de split de pared (con fuente: LG y Fujitsu General/AIRSTAGE)', () => {
  it('9.000, 12.000, 18.000, 24.000 y 36.000 BTU/h', () => expect([...SPLIT_SIZES]).toEqual([9000, 12000, 18000, 24000, 36000]))
})

describe('suggestEquipment', () => {
  it('sin cifra (fuera de tabla) → null', () => expect(suggestEquipment(null)).toBeNull())
  it('entre dos tamaños: el de abajo y el de arriba', () => {
    expect(suggestEquipment(11800)).toEqual({ below: 9000, above: 12000, exact: false, tooSmall: false, tooBig: false })
    expect(suggestEquipment(12001)).toEqual({ below: 12000, above: 18000, exact: false, tooSmall: false, tooBig: false })
    expect(suggestEquipment(34000)).toEqual({ below: 24000, above: 36000, exact: false, tooSmall: false, tooBig: false })
  })
  it('coincidencia exacta con un tamaño común', () => {
    for (const s of SPLIT_SIZES) expect(suggestEquipment(s)).toMatchObject({ exact: true, above: s, tooSmall: false, tooBig: false })
  })
  it('menor que el split más pequeño con fuente (9.000): aviso, sin tamaño de abajo', () => {
    expect(suggestEquipment(6000)).toEqual({ below: null, above: 9000, exact: false, tooSmall: true, tooBig: false })
    expect(suggestEquipment(8999)).toMatchObject({ tooSmall: true, above: 9000 })
  })
  it('mayor que 36.000: aviso, sin tamaño de arriba', () => {
    expect(suggestEquipment(36001)).toEqual({ below: 36000, above: null, exact: false, tooSmall: false, tooBig: true })
  })
})
