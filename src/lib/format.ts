import { M2_TO_FT2 } from './btu'
import type { Lang } from './i18n'

const SEP: Record<Lang, { thousands: string; decimal: string }> = {
  es: { thousands: '.', decimal: ',' },
  en: { thousands: ',', decimal: '.' },
}

const group = (intPart: string, sep: string) => intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep)

/** BTU/h con separador de miles del idioma (también 4 cifras: 6.000 / 6,000). */
export function formatBtu(btu: number, lang: Lang): string {
  return group(String(Math.round(btu)), SEP[lang].thousands)
}

/** Decimal del idioma, sin ceros sobrantes (22,0 → 22) y con miles agrupados. */
export function formatDecimal(n: number, lang: Lang, decimals = 1): string {
  const [i, d = ''] = n.toFixed(decimals).split('.')
  const dec = d.replace(/0+$/, '')
  return group(i, SEP[lang].thousands) + (dec ? SEP[lang].decimal + dec : '')
}

/** Área siempre en las dos unidades: «22 m² · 236,8 ft²». */
export function formatArea(areaM2: number, lang: Lang): string {
  return `${formatDecimal(areaM2, lang)} m² · ${formatDecimal(areaM2 * M2_TO_FT2, lang)} ft²`
}
