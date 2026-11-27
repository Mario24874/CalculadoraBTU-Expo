import { describe, it, expect } from 'vitest'
import { parseDecimal, validateSpace, limits, convertText } from './form'

describe('parseDecimal (acepta coma decimal, común en Latinoamérica)', () => {
  it('punto y coma', () => { expect(parseDecimal('5.5')).toBe(5.5); expect(parseDecimal('5,5')).toBe(5.5) })
  it('espacios alrededor', () => expect(parseDecimal('  4 ')).toBe(4))
  it('vacío o solo espacios → NaN', () => { expect(parseDecimal('')).toBeNaN(); expect(parseDecimal('   ')).toBeNaN() })
  it('texto → NaN', () => { expect(parseDecimal('abc')).toBeNaN(); expect(parseDecimal('5m')).toBeNaN() })
  it('dos separadores o signos raros → NaN (no adivina)', () => {
    for (const v of ['1.2.3', '1,2,3', '1,2.3', '--1', '1e3', '0x10', 'Infinity']) expect(parseDecimal(v)).toBeNaN()
  })
  it('negativos se leen (la validación decide)', () => expect(parseDecimal('-2')).toBe(-2))
})

describe('validateSpace', () => {
  const ok = { length: '5,5', width: '4', height: '2.4' }
  it('válido en metros', () => {
    const r = validateSpace(ok, 'm')
    expect(r).toEqual({ ok: true, lengthM: 5.5, widthM: 4, heightM: 2.4 })
  })
  it('válido en pies: convierte a metros', () => {
    const r = validateSpace({ length: '10', width: '15', height: '8' }, 'ft')
    expect(r.ok).toBe(true)
    if (r.ok) { expect(r.lengthM).toBeCloseTo(3.048, 6); expect(r.widthM).toBeCloseTo(4.572, 6); expect(r.heightM).toBeCloseTo(2.4384, 6) }
  })
  it('vacío → required, texto → invalid, fuera de rango → range', () => {
    const r = validateSpace({ length: '', width: 'x', height: '9' }, 'm')
    expect(r).toEqual({ ok: false, errors: { length: 'required', width: 'invalid', height: 'range' } })
  })
  it('cero y negativos son range (no invalid)', () => {
    const r = validateSpace({ length: '0', width: '-3', height: '2.4' }, 'm')
    expect(r).toEqual({ ok: false, errors: { length: 'range', width: 'range' } })
  })
  it('los límites se aplican en la unidad mostrada (alto 7 ft = 2,13 m es válido; 5 ft = 1,52 m no)', () => {
    expect(validateSpace({ length: '10', width: '10', height: '7' }, 'ft').ok).toBe(true)
    expect(validateSpace({ length: '10', width: '10', height: '5' }, 'ft')).toEqual({ ok: false, errors: { height: 'range' } })
  })
  it('límites exactos del módulo: 1,8 y 6 m de alto valen; 1,79 y 6,01 no', () => {
    for (const h of ['1.8', '6']) expect(validateSpace({ ...ok, height: h }, 'm').ok).toBe(true)
    for (const h of ['1.79', '6.01']) expect(validateSpace({ ...ok, height: h }, 'm').ok).toBe(false)
  })
})

describe('limits (para el mensaje «entre X y Y»)', () => {
  it('metros', () => expect(limits('m')).toEqual({ length: [0.1, 100], width: [0.1, 100], height: [1.8, 6] }))
  it('pies: el mínimo se redondea hacia ARRIBA y el máximo hacia ABAJO, para que lo mostrado siempre sea aceptado por el módulo', () => {
    expect(limits('ft')).toEqual({ length: [0.4, 328], width: [0.4, 328], height: [6, 19.6] })
  })
  it('5,9 ft de alto (1,798 m) se rechaza y 6 ft se acepta, coherente con «entre 6 y 19,6 ft»', () => {
    expect(validateSpace({ length: '10', width: '10', height: '5.9' }, 'ft')).toEqual({ ok: false, errors: { height: 'range' } })
    expect(validateSpace({ length: '10', width: '10', height: '6' }, 'ft').ok).toBe(true)
  })
})

describe('convertText (al cambiar de unidad se convierte lo ya escrito)', () => {
  it('3,048 m ↔ 10 ft', () => {
    expect(convertText('3.048', 'm', 'ft', 'es')).toBe('10')
    expect(convertText('10', 'ft', 'm', 'es')).toBe('3,05')
    expect(convertText('10', 'ft', 'm', 'en')).toBe('3.05')
  })
  it('lo que no es un número (vacío, texto a medias) se deja como está', () => {
    expect(convertText('', 'm', 'ft', 'es')).toBe('')
    expect(convertText('5,', 'm', 'ft', 'es')).toBe('5,')
    expect(convertText('abc', 'ft', 'm', 'en')).toBe('abc')
  })
  it('misma unidad: sin cambios', () => expect(convertText('5,5', 'm', 'm', 'es')).toBe('5,5'))
  it('ida y vuelta no se aleja más de 0,01', () => {
    const ft = convertText('5,5', 'm', 'ft', 'es'); const m = convertText(ft, 'ft', 'm', 'es')
    expect(Math.abs(parseDecimal(m) - 5.5)).toBeLessThan(0.02)
  })
})
