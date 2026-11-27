/**
 * Cálculo de capacidad de aire acondicionado (BTU/h) para UN cuarto.
 * Fuente: tabla «Cooling capacity» y reglas «Adjust as necessary» de ENERGY STAR (room air conditioners),
 * https://www.energystar.gov/products/room_air_conditioners — leída el 27-nov-2026 (la página no muestra fecha de edición).
 * La tabla está calculada con techo de 8 pies (2,44 m). ENERGY STAR NO da ajuste numérico por techo alto, clima ni altitud:
 * aquí no se inventa ninguno (techo alto = solo aviso). Orden de los ajustes (ENERGY STAR no lo indica): primero el
 * porcentaje de sol/sombra sobre la capacidad base, luego se suman personas y cocina.
 */

export const M2_TO_FT2 = 10.763910416709722
export const STD_CEILING_M = 2.44 // 8 pies

/** [desde (pies², inclusive), hasta (pies², exclusivo), BTU/h] */
export const TABLE: ReadonlyArray<readonly [number, number, number]> = [
  [100, 150, 5000], [150, 250, 6000], [250, 300, 7000], [300, 350, 8000], [350, 400, 9000],
  [400, 450, 10000], [450, 550, 12000], [550, 700, 14000], [700, 1000, 18000], [1000, 1200, 21000],
  [1200, 1400, 23000], [1400, 1500, 24000], [1500, 2000, 30000], [2000, 2500, 34000],
]
const MIN_FT2 = TABLE[0][0]
const MAX_FT2 = TABLE[TABLE.length - 1][1]

export type Sun = 'normal' | 'sunny' | 'shaded'
export type Unit = 'm' | 'ft'
export type Note = 'high-ceiling' | 'no-oversize'

export interface BtuInput {
  lengthM: number
  widthM: number
  heightM: number
  people: number
  kitchen: boolean
  sun: Sun
}
export interface Adjustment { key: 'sun' | 'people' | 'kitchen'; btu: number }
export interface BtuResult {
  areaM2: number
  areaFt2: number
  /** Capacidad de la tabla; null si el área es ≥ 2 500 pies² (fuera de tabla). */
  baseBtu: number | null
  breakdown: Adjustment[]
  /** Capacidad total en BTU/h; null si está fuera de tabla por arriba (no se inventa una cifra). */
  totalBtu: number | null
  /** 'below': < 100 pies² (se usa 5 000 y se avisa); 'above': ≥ 2 500 pies² (sin cifra). */
  outOfTable: 'below' | 'above' | null
  notes: Note[]
}

export class BtuInputError extends Error {
  constructor(public field: keyof BtuInput, message: string) {
    super(message)
    this.name = 'BtuInputError'
  }
}

export const toMeters = (value: number, unit: Unit): number => (unit === 'ft' ? value * 0.3048 : value)

function positive(field: 'lengthM' | 'widthM' | 'heightM', v: number, min: number, max: number) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) {
    throw new BtuInputError(field, `${field} debe ser un número entre ${min} y ${max} (recibido: ${String(v)})`)
  }
}

export function calculateBtu(input: BtuInput): BtuResult {
  positive('lengthM', input.lengthM, 0.1, 100)
  positive('widthM', input.widthM, 0.1, 100)
  positive('heightM', input.heightM, 1.8, 6)
  if (!Number.isInteger(input.people) || input.people < 1 || input.people > 50) {
    throw new BtuInputError('people', `people debe ser un entero entre 1 y 50 (recibido: ${String(input.people)})`)
  }
  if (!['normal', 'sunny', 'shaded'].includes(input.sun)) {
    throw new BtuInputError('sun', `sun desconocido: ${String(input.sun)}`)
  }

  const areaM2 = input.lengthM * input.widthM
  const areaFt2 = Math.round(areaM2 * M2_TO_FT2 * 1e6) / 1e6 // sin ruido de coma flotante en los límites de fila
  const notes: Note[] = ['no-oversize']
  if (input.heightM > STD_CEILING_M) notes.push('high-ceiling')

  if (areaFt2 >= MAX_FT2) {
    return { areaM2, areaFt2, baseBtu: null, breakdown: [], totalBtu: null, outOfTable: 'above', notes }
  }
  const outOfTable = areaFt2 < MIN_FT2 ? 'below' : null
  const baseBtu = areaFt2 < MIN_FT2 ? TABLE[0][2] : TABLE.find(([from, to]) => areaFt2 >= from && areaFt2 < to)![2]

  const breakdown: Adjustment[] = []
  let total = baseBtu
  if (input.sun === 'sunny') breakdown.push({ key: 'sun', btu: Math.round(baseBtu * 0.1) })
  if (input.sun === 'shaded') breakdown.push({ key: 'sun', btu: -Math.round(baseBtu * 0.1) })
  if (input.people > 2) breakdown.push({ key: 'people', btu: 600 * (input.people - 2) })
  if (input.kitchen) breakdown.push({ key: 'kitchen', btu: 4000 })
  for (const a of breakdown) total += a.btu

  return { areaM2, areaFt2, baseBtu, breakdown, totalBtu: total, outOfTable, notes }
}
