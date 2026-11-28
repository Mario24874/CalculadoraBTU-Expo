/** Resumen de los datos con los que se hizo un cálculo específico, agrupado por paso del asistente (para mostrarlo con el resultado y poder corregir cada grupo). Lógica pura. */
import { COLORS, FLOOR_COVERS, GLASSES, ROOF_MATERIALS, WALL_MATERIALS } from './materials'
import { COUNTRY_NAME, ORIENT_LABEL, type CityData, type SpecificForm } from './specific-form'
import { translate, type Key, type Lang } from './i18n'

export interface SummarySection { step: number; title: Key; lines: string[] }

const STEP_TITLE: Key[] = ['spStep1', 'spStep2', 'spStep3', 'spStep4', 'spStep5', 'spStep6', 'spStep7', 'spStep8']
const AIR_KEY = { tight: 'spAirTight', good: 'spAirGood', average: 'spAirAverage', leaky: 'spAirLeaky', veryLeaky: 'spAirVeryLeaky' } as const
const FACES_KEY = { exterior: 'spFacesExterior', buffer: 'spFacesBuffer', conditioned: 'spFacesConditioned' } as const
const ABOVE_KEY = { exposed: 'spAboveExposed', conditioned: 'spAboveConditioned', buffer: 'spAboveBuffer' } as const
const BELOW_KEY = { ground: 'spBelowGround', conditioned: 'spBelowConditioned', buffer: 'spBelowBuffer' } as const
const num = (s: string) => Number(s.replace(',', '.')) || 0

export function buildSummary(f: SpecificForm, cities: CityData[], lang: Lang): SummarySection[] {
  const t = (k: Key, v?: Record<string, string | number>) => translate(lang, k, v)
  const name = (m: { es: string; en: string }) => m[lang]
  const orient = (o: keyof (typeof ORIENT_LABEL)['es']) => ORIENT_LABEL[lang][o]
  const none = [t('spNone')]
  const city = cities.find((c) => c.id === f.cityId)

  const s1 = [`${city ? `${city.name} · ${COUNTRY_NAME[lang][city.country] ?? city.country}` : '—'}`, `${t('spIndoor')}: ${f.indoorC}`]
  if (f.db1Override.trim()) s1.push(`${t('spDb1')}: ${f.db1Override}`)
  if (f.elevOverride.trim()) s1.push(`${t('spElev')}: ${f.elevOverride}`)

  const s2 = [`${f.length} × ${f.width} × ${f.height} m`]
  if (num(f.connectedArea) > 0) s2.push(`${t('spConnected')}: ${f.connectedArea}`)

  const s3 = f.walls.map((w, i) => {
    const parts = [`${t('spWallN', { n: i + 1 })}: ${t(FACES_KEY[w.faces])}`]
    if (w.faces === 'conditioned') return parts[0]
    if (w.faces === 'exterior') parts.push(orient(w.orientation))
    const mat = WALL_MATERIALS.find((x) => x.id === w.material)
    parts.push(`${w.length} m`, `${mat ? name(mat) : w.material} ${w.thickness} cm`)
    return parts.join(' · ')
  })

  const roofParts = [`${t('spC_roof')}: ${t(ABOVE_KEY[f.roofAbove])}`]
  if (f.roofAbove === 'exposed') {
    const m = ROOF_MATERIALS.find((x) => x.id === f.roofMaterial)
    if (m) {
      roofParts.push(name(m))
      if (m.thicknesses.length) roofParts.push(`${f.roofThickness} cm`)
      const fin = m.finishes.find((x) => x.id === f.roofFinish)
      if (fin && m.finishes.length > 1) roofParts.push(name(fin))
      if (fin?.needsColor) { const c = COLORS.find((x) => x.id === f.roofColor); if (c) roofParts.push(name(c)) }
    }
  }
  const floorParts = [`${t('spC_floor')}: ${t(BELOW_KEY[f.floorBelow])}`]
  if (f.floorBelow === 'ground') { const c = FLOOR_COVERS.find((x) => x.id === f.floorCover); if (c) floorParts.push(name(c)) }

  const s5 = f.windows.map((w, i) => {
    const g = GLASSES.find((x) => x.id === w.glass)
    return `${t('spWindowN', { n: i + 1 })}: ${orient(w.orientation)} · ${w.width} × ${w.height} m · ${g ? name(g) : w.glass} · × ${w.count}`
  })
  const s6 = f.doors.map((d, i) => `${t('spDoorN', { n: i + 1 })}: ${t(FACES_KEY[d.faces])}${d.faces === 'exterior' ? ` · ${orient(d.orientation)}` : ''} · ${d.area} m²`)

  const s7 = [`${t('spPeopleTitle')}: ${f.people}`]
  if (f.equip.laptop) s7.push(`${t('spLaptop')} × ${f.equip.laptop}`)
  if (f.equip.tv) s7.push(`${t('spTv')} × ${f.equip.tv}`)
  if (f.equip.pc) s7.push(`${t('spPc')} × ${f.equip.pc}`)
  if (num(f.otherEquipW) > 0) s7.push(`${t('spC_equipment')}: ${f.otherEquipW} W`)
  if (num(f.lightingW) > 0) s7.push(`${t('spC_lighting')}: ${f.lightingW} W`)
  if (f.kitchen) s7.push(t('spKitchen'))
  if (num(f.dogs) > 0) s7.push(`${t('spDogs')}: ${f.dogs} · ${f.dogKg} kg`)
  if (num(f.cats) > 0) s7.push(`${t('spCats')}: ${f.cats} · ${f.catKg} kg`)
  if (f.plants > 0) s7.push(`${t('spPlants')}: ${f.plants}`)

  const lines = [s1, s2, s3, [roofParts.join(' · '), floorParts.join(' · ')], s5.length ? s5 : none, s6.length ? s6 : none, s7, [t(AIR_KEY[f.airtightness])]]
  return lines.map((l, i) => ({ step: i + 1, title: STEP_TITLE[i], lines: l }))
}
