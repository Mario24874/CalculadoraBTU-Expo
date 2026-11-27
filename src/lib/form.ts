import { toMeters, type Unit } from './btu'
import { formatDecimal } from './format'
import type { Lang } from './i18n'

export type Field = 'length' | 'width' | 'height'
export type FieldError = 'required' | 'invalid' | 'range'
export interface SpaceForm { length: string; width: string; height: string }
export type SpaceResult =
  | { ok: true; lengthM: number; widthM: number; heightM: number }
  | { ok: false; errors: Partial<Record<Field, FieldError>> }

// Mismos límites que btu.ts (en metros). Largo/ancho 0,1–100 m; alto del techo 1,8–6 m.
const LIMITS_M: Record<Field, [number, number]> = { length: [0.1, 100], width: [0.1, 100], height: [1.8, 6] }
const FT = 0.3048

/** Límites en la unidad mostrada. En pies: mínimo hacia arriba y máximo hacia abajo (a 1 decimal), así lo mostrado siempre es aceptado. */
export function limits(unit: Unit): Record<Field, [number, number]> {
  if (unit === 'm') return { ...LIMITS_M }
  const f = ([lo, hi]: [number, number]): [number, number] => [Math.ceil((lo / FT) * 10 - 1e-9) / 10, Math.floor((hi / FT) * 10 + 1e-9) / 10]
  return { length: f(LIMITS_M.length), width: f(LIMITS_M.width), height: f(LIMITS_M.height) }
}

/** Lee un número con punto O coma decimal. Cualquier otra cosa (texto, dos separadores, notación científica) es NaN: no adivina. */
export function parseDecimal(text: string): number {
  const t = text.trim()
  if (!/^-?\d+([.,]\d+)?$|^-?[.,]\d+$/.test(t)) return NaN
  return Number(t.replace(',', '.'))
}

export function validateSpace(form: SpaceForm, unit: Unit): SpaceResult {
  const lim = limits(unit)
  const errors: Partial<Record<Field, FieldError>> = {}
  const value = {} as Record<Field, number>
  for (const f of ['length', 'width', 'height'] as const) {
    const raw = form[f]
    const n = parseDecimal(raw)
    if (raw.trim() === '') errors[f] = 'required'
    else if (Number.isNaN(n)) errors[f] = 'invalid'
    else if (n < lim[f][0] || n > lim[f][1]) errors[f] = 'range'
    else value[f] = n
  }
  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, lengthM: toMeters(value.length, unit), widthM: toMeters(value.width, unit), heightM: toMeters(value.height, unit) }
}

/** Al cambiar de unidad convierte lo ya escrito (2 decimales, con el separador del idioma); lo que no es un número se deja igual. */
export function convertText(text: string, from: Unit, to: Unit, lang: Lang): string {
  if (from === to) return text
  const n = parseDecimal(text)
  if (Number.isNaN(n)) return text
  return formatDecimal(from === 'm' ? n / FT : n * FT, lang, 2)
}
