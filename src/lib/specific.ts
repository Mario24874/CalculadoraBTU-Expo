/**
 * Cálculo específico de carga de refrigeración de UN espacio: método RLF de ASHRAE F17 (ver ashrae.ts) con ganancias internas detalladas.
 * Entradas en unidades métricas; el cálculo interno es en IP (Btu/h, ft², °F), como el capítulo. Sin factores de seguridad sin fuente (regla de Mario).
 *
 * Decisiones y límites (se muestran en la app):
 *  - Espacios conectados con puerta abierta: su ÁREA se suma al espacio (regla de NYC HPD, Equipment Right-Sizing Guidelines, 2026).
 *  - Infiltración: se aplica la Tabla 3/5 de F17 a la superficie expuesta del espacio (el capítulo la define para el edificio completo).
 *  - Sin ventilación mecánica ni pérdidas por ductos (equipo split sin ductos: Fdl = 0).
 *  - Mascotas: calor = energía metabolizable (RER veterinario × factor); sin fracción latente documentada → se cuenta como sensible.
 *  - Altitud: factor de capacidad TOTAL del equipo (Bard), no carga adicional.
 *  - Techo expuesto (sin cielo raso bajo ático): el método RLF está calibrado para techos ligeros a 30–40 °N y con una losa expuesta en el
 *    trópico puede quedar corto (Mario, 28-nov, caso Barquisimeto). Se calcula además una COTA SUPERIOR sin el desfase de la masa:
 *    temperatura sol-aire Tsa = To + α·Et/ho (definición leída en CUNY; ho = 1/0,25 de ASHRAE F26; no se descuenta el enfriamiento hacia
 *    el cielo, que solo la bajaría). Se muestra el rango y el equipo se recomienda para el valor alto (regla: siempre el superior).
 */
import { CL, CS, FFS, fenestrationCF, iac, opaqueCF, pxi, slabCF, infiltrationCfm, leakageArea, UNIT_LEAKAGE_AREA } from './ashrae'
import {
  ALTITUDE_CAPACITY, CURTAIN_FCL, CURTAIN_IACCL, DOOR_U, FILM, FLOOR_COVERS, GLASSES, GYPSUM_CEILING_R, INSECT_SCREEN_TX,
  INSULATIONS, PLASTER_R_PER_FACE, ROOF_MATERIALS, WALL_MATERIALS, type Color, type Frame,
} from './materials'
import { humidityRatioFromDewPoint, saturationPressureKPa, stationPressureKPa } from './climate-calc'
import { suggestEquipment, type EquipmentSuggestion } from './equipment'

export const FT_PER_M = 3.28084
export const FT2_PER_M2 = 10.7639
export const W_TO_BTUH = 3.41214
const F_PER_C = 9 / 5

export type Orientation = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
export interface Irradiance { Et: number; ED: number; Ed: number }
export interface Climate {
  /** BS de diseño 1 %, punto de rocío coincidente y rango diario, °C. */
  db1C: number
  tdC: number
  dailyRangeC: number
  elevM: number
  /** Irradiancia pico en el mes de diseño por fachada vertical y horizontal (Btu/h·ft²). */
  irr: Record<Orientation | 'H', Irradiance>
}

export interface WallInput {
  /** Orientación de la pared (para sol); solo si es exterior. */
  orientation: Orientation
  /** 'exterior' da al aire libre; 'buffer' da a un espacio sin aire acondicionado (temperatura media entre interior y exterior); 'conditioned' a otro espacio acondicionado (no aporta). */
  faces: 'exterior' | 'buffer' | 'conditioned'
  lengthM: number
  material: string
  thicknessCm: number
  /** Friso (revoque de cemento) en ambas caras. */
  plaster: boolean
  insulation?: { id: string; cm: number }
  /** Recibe sol directo (sin sombra permanente de edificios o aleros anchos). */
  sunlit: boolean
}
export interface WindowInput {
  orientation: Orientation
  widthM: number
  heightM: number
  glass: string
  frame: Frame
  operable: boolean
  /** Cortina o persiana interior (a medias). */
  curtain: boolean
  /** Malla mosquitera exterior. */
  screen: boolean
  count: number
}
export interface DoorInput { orientation: Orientation; areaM2: number; faces: 'exterior' | 'buffer'; sunlit: boolean }
export interface RoofInput {
  /** 'exposed' = el techo da al exterior; 'conditioned' = hay otro piso acondicionado encima; 'buffer' = espacio sin A/C encima. */
  above: 'exposed' | 'conditioned' | 'buffer'
  material: string
  thicknessCm?: number
  finish: string
  color: Color
  /** Cielo raso de yeso bajo el techo (ático ventilado). */
  ceiling: boolean
  insulation?: { id: string; cm: number }
}
export interface FloorInput { below: 'ground' | 'conditioned' | 'buffer'; cover: string }
export interface PetInput { kind: 'dog' | 'cat'; kg: number }
export interface SpecificInput {
  climate: Climate
  indoorC: number
  indoorRH: number
  lengthM: number
  widthM: number
  heightM: number
  /** Áreas (m²) de espacios conectados con puerta abierta (baño, pasillo…). */
  connectedAreasM2: number[]
  walls: WallInput[]
  roof: RoofInput
  floor: FloorInput
  windows: WindowInput[]
  doors: DoorInput[]
  people: number
  equipmentW: number[]
  lightingW: number
  kitchenAppliance: boolean
  pets: PetInput[]
  plants: number
  airtightness: keyof typeof UNIT_LEAKAGE_AREA
}

export interface Breakdown { key: string; sensible: number; latent: number }
export interface SpecificResult {
  breakdown: Breakdown[]
  sensible: number
  latent: number
  total: number
  /** Carga que debe cubrir el equipo a la altitud del sitio (total / factor de capacidad). */
  requiredAtSite: number
  altitudeFactor: number
  /** Techo expuesto: carga del método (rlf) y cota superior con el sol a pleno sin desfase (bound, ≥ rlf). null si no aplica. */
  roofSun: { rlf: number; bound: number } | null
  /** Total con la cota del techo en lugar del valor del método (= total si no hay roofSun). */
  totalHigh: number
  /** totalHigh / factor de altitud: sobre esto se recomienda el equipo. */
  requiredHighAtSite: number
  equipment: EquipmentSuggestion | null
  warnings: string[]
  /** Datos intermedios útiles para mostrar y probar. */
  details: { dtF: number; drF: number; areaFt2: number; exposedFt2: number; infiltrationCfm: number; dW: number }
}

// ─────── tablas y utilidades ───────
/** Tabla 5 de F17: IDF de refrigeración (cfm/in²) a 85/95/105 °F de BS de diseño, por altura H (ft). */
const IDF_TABLE: Array<[h: number, v: [number, number, number]]> = [[8, [0.41, 0.48, 0.55]], [10, [0.43, 0.52, 0.61]], [12, [0.45, 0.55, 0.66]], [14, [0.47, 0.59, 0.71]]]
const lerp = (x: number, x0: number, x1: number, y0: number, y1: number) => (x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0))

export function idfCooling(heightFt: number, designF: number): number {
  const h = Math.min(14, Math.max(8, heightFt))
  const at = (v: [number, number, number]) => {
    const t = Math.min(105, Math.max(85, designF)) // fuera de 85–105 °F se usa el extremo (conservador por debajo)
    return t <= 95 ? lerp(t, 85, 95, v[0], v[1]) : lerp(t, 95, 105, v[1], v[2])
  }
  for (let i = 0; i < IDF_TABLE.length - 1; i++) {
    const [h0, v0] = IDF_TABLE[i], [h1, v1] = IDF_TABLE[i + 1]
    if (h <= h1) return lerp(h, h0, h1, at(v0), at(v1))
  }
  return at(IDF_TABLE[IDF_TABLE.length - 1][1])
}

export function altitudeCapacityFactor(elevM: number): number {
  const ft = Math.max(0, elevM * FT_PER_M)
  const t = ALTITUDE_CAPACITY
  if (ft >= t[t.length - 1][0]) return t[t.length - 1][1]
  for (let i = 0; i < t.length - 1; i++) if (ft <= t[i + 1][0]) return lerp(ft, t[i][0], t[i + 1][0], t[i][1], t[i + 1][1])
  return 1
}

/** Calor metabólico de un animal: RER = 70·kg^0,75 kcal/día × factor de mantenimiento (extremo superior de adultos esterilizados: perro 1,6; gato 1,4). 1 kcal/día = 0,04843 W. */
export function petHeatBtuh(p: PetInput): number {
  const rer = 70 * Math.pow(p.kg, 0.75)
  const mer = rer * (p.kind === 'dog' ? 1.6 : 1.4)
  return mer * 0.04843 * W_TO_BTUH
}

/** Resistencia de capas de una pared exterior o interior (sin películas). */
export function wallLayersR(w: Pick<WallInput, 'material' | 'thicknessCm' | 'plaster' | 'insulation'>): number {
  const m = WALL_MATERIALS.find((x) => x.id === w.material)
  if (!m) throw new Error(`pared: material desconocido «${w.material}»`)
  const t = m.thicknesses.find((x) => x.cm === w.thicknessCm)
  if (!t) throw new Error(`pared: espesor ${w.thicknessCm} cm no disponible para «${w.material}»`)
  return t.r + (w.plaster ? 2 * PLASTER_R_PER_FACE : 0) + insulationR(w.insulation)
}
function insulationR(ins?: { id: string; cm: number }): number {
  if (!ins || ins.cm <= 0) return 0
  const i = INSULATIONS.find((x) => x.id === ins.id)
  if (!i) throw new Error(`aislante desconocido «${ins.id}»`)
  return (ins.cm / 2.54) * i.rPerIn
}

/** U (Btu/h·ft²·°F) del techo y factor de la Tabla 7 que le corresponde. */
export function roofUAndKind(r: RoofInput): { U: number; kind: 'roofAssembly' | 'ceilingUnderVentedAttic'; absorptance: number } {
  const m = ROOF_MATERIALS.find((x) => x.id === r.material)
  if (!m) throw new Error(`techo: material desconocido «${r.material}»`)
  const f = m.finishes.find((x) => x.id === r.finish)
  if (!f) throw new Error(`techo: acabado desconocido «${r.finish}» para «${r.material}»`)
  let support = 0
  if (m.thicknesses.length) {
    const t = m.thicknesses.find((x) => x.cm === r.thicknessCm)
    if (!t) throw new Error(`techo: espesor ${r.thicknessCm} cm no disponible para «${r.material}»`)
    support = t.r
  }
  const absorptance = f.absorptance(r.color)
  const ins = insulationR(r.insulation)
  if (r.ceiling) {
    // Cielo raso bajo ático ventilado (Tabla 7, fila 2): U del conjunto del cielo raso (yeso + aislante + películas); el techo de arriba solo aporta su absortancia.
    return { U: 1 / (FILM.interiorDown * 2 + GYPSUM_CEILING_R + ins), kind: 'ceilingUnderVentedAttic', absorptance }
  }
  return { U: 1 / (FILM.interiorDown + support + f.r + ins + FILM.exterior), kind: 'roofAssembly', absorptance }
}

const sumOf = (xs: number[]) => xs.reduce((s, x) => s + x, 0)

export function computeSpecific(inp: SpecificInput): SpecificResult {
  const warnings: string[] = []
  const c = inp.climate
  const dtF = (c.db1C - inp.indoorC) * F_PER_C
  const drF = c.dailyRangeC * F_PER_C
  if (dtF <= 0) warnings.push('designBelowIndoor')

  const floorAreaFt2 = (inp.lengthM * inp.widthM + sumOf(inp.connectedAreasM2)) * FT2_PER_M2
  const heightFt = inp.heightM * FT_PER_M
  const out: Breakdown[] = []
  const add = (key: string, sensible: number, latent = 0) => out.push({ key, sensible, latent })

  // ── Paredes ──
  let wallsExposedFt2 = 0
  let wallsQ = 0
  let windowsAreaFt2 = 0
  let doorsAreaFt2 = 0
  for (const w of inp.walls) {
    if (w.faces === 'conditioned') continue
    const grossFt2 = w.lengthM * inp.heightM * FT2_PER_M2
    const openingsFt2 =
      sum2(inp.windows.filter((x) => x.orientation === w.orientation && w.faces === 'exterior').map((x) => x.widthM * x.heightM * x.count * FT2_PER_M2)) +
      sum2(inp.doors.filter((x) => x.orientation === w.orientation && x.faces === w.faces).map((x) => x.areaM2 * FT2_PER_M2))
    const netFt2 = Math.max(0, grossFt2 - openingsFt2)
    if (netFt2 === 0 && openingsFt2 > grossFt2) warnings.push('openingsExceedWall')
    if (w.faces === 'exterior') {
      wallsExposedFt2 += grossFt2
      const U = 1 / (FILM.interiorWall + wallLayersR(w) + FILM.exterior)
      wallsQ += netFt2 * opaqueCF(U, w.sunlit ? 'wallSunlit' : 'wallShaded', dtF, drF)
    } else {
      const U = 1 / (FILM.interiorWall * 2 + wallLayersR(w))
      wallsQ += netFt2 * U * (dtF / 2) // espacio sin A/C: temperatura media entre interior y exterior (F17)
    }
  }
  add('walls', wallsQ)

  // ── Techo ──
  let roofExposedFt2 = 0
  let roofSun: SpecificResult['roofSun'] = null
  if (inp.roof.above === 'exposed') {
    const { U, kind, absorptance } = roofUAndKind(inp.roof)
    roofExposedFt2 = floorAreaFt2
    const rlf = floorAreaFt2 * opaqueCF(U, kind, dtF, drF, absorptance)
    add('roof', rlf)
    if (kind === 'roofAssembly') {
      const tSolAirF = c.db1C * F_PER_C + 32 + absorptance * c.irr.H.Et * FILM.exterior
      roofSun = { rlf, bound: Math.max(rlf, floorAreaFt2 * U * (tSolAirF - (inp.indoorC * F_PER_C + 32))) }
    }
  } else if (inp.roof.above === 'buffer') {
    const U = 1 / (FILM.interiorDown * 2 + GYPSUM_CEILING_R) // cielo raso de yeso entre dos espacios: dos películas + yeso
    add('roof', floorAreaFt2 * U * (dtF / 2))
  } else add('roof', 0)

  // ── Piso ──
  if (inp.floor.below === 'ground') {
    const cover = FLOOR_COVERS.find((x) => x.id === inp.floor.cover)
    if (!cover) throw new Error(`piso: cubierta desconocida «${inp.floor.cover}»`)
    add('floor', floorAreaFt2 * slabCF(cover.r))
  } else add('floor', 0)

  // ── Ventanas ──
  let windowsQ = 0
  for (const w of inp.windows) {
    const g = GLASSES.find((x) => x.id === w.glass)
    if (!g) throw new Error(`ventana: vidrio desconocido «${w.glass}»`)
    const { U, SHGC } = g.table[w.frame][w.operable ? 'operable' : 'fixed']
    const e = c.irr[w.orientation]
    const area = w.widthM * w.heightM * w.count * FT2_PER_M2
    windowsAreaFt2 += area
    const PXI = pxi({ tx: w.screen ? INSECT_SCREEN_TX : 1, Et: e.Et, Ed: e.Ed, ED: e.ED, fshd: null })
    const IAC = w.curtain ? iac(CURTAIN_FCL, CURTAIN_IACCL) : 1
    windowsQ += area * fenestrationCF({ U, SHGC, PXI, IAC, FFs: FFS[w.orientation], dt: dtF, dr: drF })
  }
  add('windows', windowsQ)

  // ── Puertas ──
  let doorsQ = 0
  for (const d of inp.doors) {
    const area = d.areaM2 * FT2_PER_M2
    doorsAreaFt2 += area
    doorsQ += d.faces === 'exterior' ? area * opaqueCF(DOOR_U, d.sunlit ? 'doorSunlit' : 'doorShaded', dtF, drF) : area * DOOR_U * (dtF / 2)
  }
  add('doors', doorsQ)

  // ── Infiltración (sensible y latente) ──
  const aes = wallsExposedFt2 + roofExposedFt2
  const AL = leakageArea(aes, UNIT_LEAKAGE_AREA[inp.airtightness])
  const Qi = infiltrationCfm(AL, idfCooling(heightFt, c.db1C * F_PER_C + 32))
  const p = stationPressureKPa(c.elevM)
  const wOut = humidityRatioFromDewPoint(c.tdC, p)
  const wIn = (0.621945 * (inp.indoorRH / 100) * saturationPressureKPa(inp.indoorC)) / (p - (inp.indoorRH / 100) * saturationPressureKPa(inp.indoorC))
  const dW = Math.max(0, wOut - wIn)
  add('infiltration', CS * Qi * Math.max(0, dtF), CL * Qi * dW)

  // ── Ganancias internas ──
  // Personas: Manual J residencial 230 sensible + 200 latente (ICC CodeNotes 2017); aparato de cocina 1 200 Btu/h (Manual J).
  add('people', 230 * inp.people, 200 * inp.people)
  add('equipment', sumOf(inp.equipmentW) * W_TO_BTUH + (inp.kitchenAppliance ? 1200 : 0))
  add('lighting', inp.lightingW * W_TO_BTUH)
  add('pets', sumOf(inp.pets.map(petHeatBtuh)))
  // Plantas: 58 g de agua/día por planta (Berger et al. 2024, verano) × 2,45 kJ/g → 5,6 Btu/h latentes (cálculo propio sobre la cifra citada).
  add('plants', 0, inp.plants * ((58 * 2.45) / 86.4) * W_TO_BTUH)

  const sensible = Math.max(0, sumOf(out.map((x) => x.sensible)))
  const latent = Math.max(0, sumOf(out.map((x) => x.latent)))
  const total = sensible + latent
  const altitudeFactor = altitudeCapacityFactor(c.elevM)
  const requiredAtSite = total / altitudeFactor
  const totalHigh = roofSun ? total + (roofSun.bound - roofSun.rlf) : total
  const requiredHighAtSite = totalHigh / altitudeFactor
  if (windowsAreaFt2 > 0.3 * floorAreaFt2) warnings.push('windowsAbove30pct')
  if (c.elevM * FT_PER_M >= 6500) warnings.push('altitudeAbove6500ft')
  return {
    breakdown: out, sensible, latent, total, requiredAtSite, altitudeFactor, roofSun, totalHigh, requiredHighAtSite,
    equipment: suggestEquipment(Math.round(requiredHighAtSite)), warnings,
    details: { dtF, drF, areaFt2: floorAreaFt2, exposedFt2: aes, infiltrationCfm: Qi, dW },
  }
}
const sum2 = sumOf
