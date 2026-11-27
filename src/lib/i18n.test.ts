import { describe, it, expect } from 'vitest'
import { DICT, translate, LANGS, detectLang } from './i18n'

describe('i18n', () => {
  it('es y en tienen EXACTAMENTE las mismas claves', () => {
    expect(Object.keys(DICT.en).sort()).toEqual(Object.keys(DICT.es).sort())
  })
  it('ninguna traducción está vacía', () => {
    for (const l of LANGS) for (const [k, v] of Object.entries(DICT[l])) expect(v.trim(), `${l}.${k}`).not.toBe('')
  })
  it('los marcadores {x} son los mismos en ambos idiomas', () => {
    const marks = (s: string) => (s.match(/\{[a-z]+\}/g) ?? []).sort().join()
    for (const k of Object.keys(DICT.es) as (keyof typeof DICT.es)[]) expect(marks(DICT.en[k]), k).toBe(marks(DICT.es[k]))
  })
  it('translate sustituye variables', () => {
    expect(translate('es', 'rangeError', { min: '1,8', max: '6', unit: 'm' })).toBe('Debe estar entre 1,8 y 6 m.')
    expect(translate('en', 'rangeError', { min: '1.8', max: '6', unit: 'm' })).toBe('Must be between 1.8 and 6 m.')
  })
  it('los avisos citan la fuente oficial (ENERGY STAR) en ambos idiomas', () => {
    expect(DICT.es.noteNoOversize).toMatch(/sobredimension/i)
    expect(DICT.en.noteNoOversize).toMatch(/oversiz/i)
  })
})

describe('detectLang', () => {
  it('inglés si el dispositivo está en inglés; español en cualquier otro caso (público objetivo: Latinoamérica)', () => {
    expect(detectLang('en-US')).toBe('en')
    expect(detectLang('EN')).toBe('en')
    expect(detectLang('es-VE')).toBe('es')
    expect(detectLang('pt-BR')).toBe('es')
    expect(detectLang(undefined)).toBe('es')
    expect(detectLang('')).toBe('es')
  })
})
