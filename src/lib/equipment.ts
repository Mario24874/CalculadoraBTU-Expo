/**
 * Tamaños comerciales de equipos (BTU/h). Regla de Mario (27-nov-2026): se recomienda SIEMPRE el tamaño comercial inmediato por encima del cálculo.
 * Lista de Mario: 5, 9, 12, 15, 18, 24 y 30 mil, más 36 mil. Evidencia leída el 27-nov-2026:
 *  - 5.000 y 30.000: tabla de capacidad de aires de cuarto de ENERGY STAR (https://www.energystar.gov/products/room_air_conditioners).
 *  - 9.000, 12.000, 18.000 y 24.000: Fujitsu General / AIRSTAGE, unidades de pared Altair 700 y Altair 300 (con modelo).
 *  - 15.000: Fujitsu General / AIRSTAGE, Altair 300: «Size (kBTU/h): 9, 12, 15, 18, 24» (en la lista; sin fila de modelo en las páginas leídas).
 *  - 36.000: LG, folleto de ductless: «Available in capacities from 9,000 to 36,000 Btu/h» (unidades de pared estándar).
 * No hay fuente verificada sobre inversor vs. no inversor: no se afirma nada de eso.
 */
export const SPLIT_SIZES = [5000, 9000, 12000, 15000, 18000, 24000, 30000, 36000] as const

export interface EquipmentSuggestion {
  /** Mayor tamaño comercial por debajo del cálculo (null si el cálculo ≤ 5.000). */
  below: number | null
  /** Tamaño comercial RECOMENDADO: el menor que cubre el cálculo (null si el cálculo > 36.000). */
  recommended: number | null
  /** El cálculo coincide con un tamaño comercial. */
  exact: boolean
  /** El cálculo es menor que el equipo comercial más pequeño (5.000). */
  tooSmall: boolean
  /** El cálculo supera el equipo comercial más grande (36.000). */
  tooBig: boolean
  /** % que el equipo recomendado excede al cálculo (0 si coincide o no hay recomendado). */
  excessPct: number
}

export function suggestEquipment(totalBtu: number | null): EquipmentSuggestion | null {
  if (totalBtu === null) return null
  const recommended = SPLIT_SIZES.find((s) => s >= totalBtu) ?? null
  const below = [...SPLIT_SIZES].reverse().find((s) => s < totalBtu) ?? null
  const exact = recommended === totalBtu
  return {
    below,
    recommended,
    exact,
    tooSmall: totalBtu < SPLIT_SIZES[0],
    tooBig: recommended === null,
    excessPct: recommended === null || exact ? 0 : Math.round((recommended / totalBtu - 1) * 100),
  }
}
