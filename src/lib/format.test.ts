import { describe, it, expect } from 'vitest'
import { formatBtu, formatDecimal, formatArea } from './format'

describe('formatBtu (miles agrupados según el idioma)', () => {
  it('es usa punto, en usa coma', () => { expect(formatBtu(11800, 'es')).toBe('11.800'); expect(formatBtu(11800, 'en')).toBe('11,800') })
  it('4 cifras también se agrupan (6.000), por consistencia', () => { expect(formatBtu(6000, 'es')).toBe('6.000'); expect(formatBtu(6000, 'en')).toBe('6,000') })
  it('menos de mil no se agrupa', () => expect(formatBtu(600, 'es')).toBe('600'))
  it('34 000 y 5 000 (extremos de la tabla)', () => { expect(formatBtu(34000, 'en')).toBe('34,000'); expect(formatBtu(5000, 'es')).toBe('5.000') })
})
describe('formatDecimal', () => {
  it('es usa coma decimal, en punto', () => { expect(formatDecimal(236.8, 'es')).toBe('236,8'); expect(formatDecimal(236.8, 'en')).toBe('236.8') })
  it('quita ceros sobrantes', () => { expect(formatDecimal(22, 'es')).toBe('22'); expect(formatDecimal(22.04, 'es', 1)).toBe('22') })
})
describe('formatArea (siempre en las dos unidades)', () => {
  it('22 m² = 236,8 ft²', () => expect(formatArea(22, 'es')).toBe('22 m² · 236,8 ft²'))
  it('en inglés', () => expect(formatArea(22, 'en')).toBe('22 m² · 236.8 ft²'))
})
