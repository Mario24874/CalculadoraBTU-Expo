/**
 * Tamaños comerciales de split de pared (BTU/h) con fuente, verificados el 27-nov-2026:
 *  - LG, folleto oficial de ductless (oct-2023): «Available in capacities from 9,000 to 36,000 Btu/h, LG's standard wall-mounted units…».
 *  - Fujitsu General / AIRSTAGE, fichas de Altair 700 y Altair 300: unidades de pared de 9, 12, 18 y 24 kBTU/h (y «15» solo en la lista de tamaños, sin modelo).
 * 15.000 NO se incluye (un solo fabricante, sin modelo que lo respalde). Daikin y Carrier muestran modelos sin capacidades; Midea y LG US no abrieron.
 * No hay fuente verificada sobre inversor vs. no inversor: no se afirma nada de eso.
 */
export const SPLIT_SIZES = [9000, 12000, 18000, 24000, 36000] as const

export interface EquipmentSuggestion {
  /** Mayor tamaño común por debajo de la carga (null si la carga ≤ 9.000). */
  below: number | null
  /** Menor tamaño común que cubre la carga (null si la carga > 36.000). */
  above: number | null
  exact: boolean
  /** La carga es menor que el split de pared más pequeño con fuente. */
  tooSmall: boolean
  /** La carga supera el split de pared más grande con fuente. */
  tooBig: boolean
}

export function suggestEquipment(totalBtu: number | null): EquipmentSuggestion | null {
  if (totalBtu === null) return null
  const above = SPLIT_SIZES.find((s) => s >= totalBtu) ?? null
  const below = [...SPLIT_SIZES].reverse().find((s) => s < totalBtu) ?? null
  return { below, above, exact: above === totalBtu, tooSmall: totalBtu < SPLIT_SIZES[0], tooBig: above === null }
}
