/**
 * Estado y validación del asistente del cálculo específico. Lógica pura (sin React) para poder probarla.
 * Todo en unidades métricas (m, cm, m², °C, W). Los números se escriben con punto o coma decimal (parseDecimal).
 */
import { parseDecimal } from './form'
import type { Lang } from './i18n'
import type { Color, Frame } from './materials'
import { GLASSES, INSULATIONS, ROOF_MATERIALS, WALL_MATERIALS, FLOOR_COVERS } from './materials'
import type { Climate, Irradiance, Orientation, SpecificInput, WallInput, WindowInput, DoorInput } from './specific'
import { UNIT_LEAKAGE_AREA } from './ashrae'

export interface CityData {
  id: number; name: string; country: string; lat: number; lon: number; elevM: number
  station: { id: string; name: string; km: number }
  years: string
  db1C: number; tdC: number; wDesign: number; hotMonth: number; dailyRangeC: number
  irr: Record<Orientation | 'H', Irradiance>
}

export const ORIENTATIONS: Orientation[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
export const ORIENT_LABEL: Record<Lang, Record<Orientation, string>> = {
  es: { N: 'Norte', NE: 'Noreste', E: 'Este', SE: 'Sureste', S: 'Sur', SW: 'Suroeste', W: 'Oeste', NW: 'Noroeste' },
  en: { N: 'North', NE: 'Northeast', E: 'East', SE: 'Southeast', S: 'South', SW: 'Southwest', W: 'West', NW: 'Northwest' },
}
export const COUNTRY_NAME: Record<Lang, Record<string, string>> = {
  es: { MX: 'México', ES: 'España', CO: 'Colombia', VE: 'Venezuela', AR: 'Argentina', PE: 'Perú', BR: 'Brasil', CL: 'Chile', EC: 'Ecuador', GT: 'Guatemala', CU: 'Cuba', BO: 'Bolivia', DO: 'Rep. Dominicana', HN: 'Honduras', PY: 'Paraguay', NI: 'Nicaragua', CR: 'Costa Rica', PA: 'Panamá', SV: 'El Salvador', UY: 'Uruguay', PR: 'Puerto Rico' },
  en: { MX: 'Mexico', ES: 'Spain', CO: 'Colombia', VE: 'Venezuela', AR: 'Argentina', PE: 'Peru', BR: 'Brazil', CL: 'Chile', EC: 'Ecuador', GT: 'Guatemala', CU: 'Cuba', BO: 'Bolivia', DO: 'Dominican Rep.', HN: 'Honduras', PY: 'Paraguay', NI: 'Nicaragua', CR: 'Costa Rica', PA: 'Panama', SV: 'El Salvador', UY: 'Uruguay', PR: 'Puerto Rico' },
}

export interface WallForm { orientation: Orientation; faces: WallInput['faces']; length: string; material: string; thickness: string; plaster: boolean; insulationId: string; insulationCm: string; sunlit: boolean }
export interface WindowForm { orientation: Orientation; width: string; height: string; glass: string; frame: Frame; operable: boolean; curtain: boolean; screen: boolean; count: number }
export interface DoorForm { orientation: Orientation; area: string; faces: DoorInput['faces']; sunlit: boolean }
export interface SpecificForm {
  cityId: number | null
  db1Override: string
  elevOverride: string
  indoorC: string
  length: string; width: string; height: string
  connectedArea: string
  walls: WallForm[]
  roofAbove: 'exposed' | 'conditioned' | 'buffer'
  roofMaterial: string; roofThickness: string; roofFinish: string; roofColor: Color; roofCeiling: boolean; roofInsulationId: string; roofInsulationCm: string
  floorBelow: 'ground' | 'conditioned' | 'buffer'; floorCover: string
  windows: WindowForm[]
  doors: DoorForm[]
  people: number
  equip: { laptop: number; tv: number; pc: number }
  otherEquipW: string
  lightingW: string
  kitchen: boolean
  dogs: string; dogKg: string; cats: string; catKg: string
  plants: number
  airtightness: keyof typeof UNIT_LEAKAGE_AREA
}

/** Equipos con vatios de placa documentados (Virginia Cooperative Extension 2901-9014, 2020): portátil 50 W, TV de pantalla plana 120 W, PC de escritorio = CPU 120 W + monitor 150 W. */
export const EQUIPMENT_PRESETS = { laptop: 50, tv: 120, pc: 270 } as const

export const newWall = (): WallForm => ({ orientation: 'W', faces: 'exterior', length: '', material: 'clayBlock', thickness: '15', plaster: true, insulationId: 'none', insulationCm: '', sunlit: true })
export const newWindow = (): WindowForm => ({ orientation: 'W', width: '', height: '', glass: 'clear1', frame: 'aluminum', operable: true, curtain: true, screen: false, count: 1 })
export const newDoor = (): DoorForm => ({ orientation: 'S', area: '1,8', faces: 'exterior', sunlit: true })

export function defaultForm(): SpecificForm {
  return {
    cityId: null, db1Override: '', elevOverride: '', indoorC: '24',
    length: '', width: '', height: '', connectedArea: '',
    walls: [newWall()],
    roofAbove: 'exposed', roofMaterial: 'platabanda', roofThickness: '15', roofFinish: 'asphalt', roofColor: 'medium', roofCeiling: false, roofInsulationId: 'none', roofInsulationCm: '',
    floorBelow: 'ground', floorCover: 'hard',
    windows: [], doors: [],
    people: 2, equip: { laptop: 0, tv: 0, pc: 0 }, otherEquipW: '', lightingW: '', kitchen: false,
    dogs: '', dogKg: '', cats: '', catKg: '', plants: 0,
    airtightness: 'average',
  }
}

// ───────────── validación ─────────────
export type Code = 'required' | 'invalid' | 'range'
export type Errors = Record<string, Code>
export type StepResult = { ok: true } | { ok: false; errors: Errors }
export const STEPS = 8

/** Lee un número obligatorio (si `optional`, vacío vale 0). Devuelve el valor o el código de error. */
function num(text: string, min: number, max: number, optional = false): { v: number } | { e: Code } {
  if (text.trim() === '') return optional ? { v: 0 } : { e: 'required' }
  const v = parseDecimal(text)
  if (!Number.isFinite(v)) return { e: 'invalid' }
  if (v < min || v > max) return { e: 'range' }
  return { v }
}
export const LIMITS = {
  indoorC: [16, 30], db1C: [0, 55], elevM: [-100, 5000], length: [0.1, 100], width: [0.1, 100], height: [1.8, 6], connected: [0, 200],
  wallLength: [0.1, 100], insulationCm: [0.5, 30], windowSide: [0.1, 5], doorArea: [0.1, 10], lightingW: [0, 5000], otherW: [0, 20000], petCount: [0, 10], petKg: [0.5, 80],
} as const satisfies Record<string, readonly [number, number]>

export function validateStep(step: number, f: SpecificForm, cities: CityData[]): StepResult {
  const errors: Errors = {}
  const chk = (key: string, text: string, [min, max]: readonly [number, number], optional = false) => {
    const r = num(text, min, max, optional)
    if ('e' in r) errors[key] = r.e
  }
  if (step === 1) {
    if (f.cityId === null || !cities.some((c) => c.id === f.cityId)) errors.city = 'required'
    chk('indoorC', f.indoorC, LIMITS.indoorC)
    if (f.db1Override.trim() !== '') chk('db1', f.db1Override, LIMITS.db1C)
    if (f.elevOverride.trim() !== '') chk('elev', f.elevOverride, LIMITS.elevM)
  }
  if (step === 2) {
    chk('length', f.length, LIMITS.length); chk('width', f.width, LIMITS.width); chk('height', f.height, LIMITS.height)
    chk('connected', f.connectedArea, LIMITS.connected, true)
  }
  if (step === 3) {
    f.walls.forEach((w, i) => {
      if (w.faces !== 'conditioned') chk(`wall${i}.length`, w.length, LIMITS.wallLength)
      const m = WALL_MATERIALS.find((x) => x.id === w.material)
      const th = Number(w.thickness.replace(',', '.'))
      if (!m || !m.thicknesses.some((t) => t.cm === th)) errors[`wall${i}.thickness`] = 'invalid'
      if (w.insulationId !== 'none') {
        if (!INSULATIONS.some((x) => x.id === w.insulationId)) errors[`wall${i}.insulation`] = 'invalid'
        else chk(`wall${i}.insulation`, w.insulationCm, LIMITS.insulationCm)
      }
    })
  }
  if (step === 4) {
    const m = ROOF_MATERIALS.find((x) => x.id === f.roofMaterial)
    if (!m) errors.roof = 'invalid'
    else {
      if (m.thicknesses.length && !m.thicknesses.some((t) => t.cm === Number(f.roofThickness.replace(',', '.')))) errors['roof.thickness'] = 'invalid'
      if (!m.finishes.some((x) => x.id === f.roofFinish)) errors['roof.finish'] = 'invalid'
    }
    if (f.roofInsulationId !== 'none') {
      if (!INSULATIONS.some((x) => x.id === f.roofInsulationId)) errors['roof.insulation'] = 'invalid'
      else chk('roof.insulation', f.roofInsulationCm, LIMITS.insulationCm)
    }
    if (!FLOOR_COVERS.some((x) => x.id === f.floorCover)) errors.floor = 'invalid'
  }
  if (step === 5) {
    f.windows.forEach((w, i) => {
      chk(`window${i}.width`, w.width, LIMITS.windowSide); chk(`window${i}.height`, w.height, LIMITS.windowSide)
      if (!GLASSES.some((g) => g.id === w.glass)) errors[`window${i}.glass`] = 'invalid'
    })
  }
  if (step === 6) f.doors.forEach((d, i) => chk(`door${i}.area`, d.area, LIMITS.doorArea))
  if (step === 7) {
    chk('lighting', f.lightingW, LIMITS.lightingW, true); chk('otherW', f.otherEquipW, LIMITS.otherW, true)
    chk('dogs', f.dogs, LIMITS.petCount, true); chk('cats', f.cats, LIMITS.petCount, true)
    if ((parseDecimal(f.dogs) || 0) > 0) chk('dogKg', f.dogKg, LIMITS.petKg)
    if ((parseDecimal(f.cats) || 0) > 0) chk('catKg', f.catKg, LIMITS.petKg)
  }
  if (step === 8 && !(f.airtightness in UNIT_LEAKAGE_AREA)) errors.airtightness = 'invalid'
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true }
}

export type BuildResult = { ok: true; input: SpecificInput; city: CityData } | { ok: false; step: number; errors: Errors }

const n = (t: string) => parseDecimal(t) || 0

/** Valida los 8 pasos y arma la entrada del motor. Falla indicando el primer paso con error. */
export function buildInput(f: SpecificForm, cities: CityData[]): BuildResult {
  for (let s = 1; s <= STEPS; s++) {
    const r = validateStep(s, f, cities)
    if (!r.ok) return { ok: false, step: s, errors: r.errors }
  }
  const city = cities.find((c) => c.id === f.cityId)!
  const climate: Climate = {
    db1C: f.db1Override.trim() ? n(f.db1Override) : city.db1C,
    tdC: city.tdC,
    dailyRangeC: city.dailyRangeC,
    elevM: f.elevOverride.trim() ? n(f.elevOverride) : city.elevM,
    irr: city.irr,
  }
  const walls: WallInput[] = f.walls.map((w) => ({
    orientation: w.orientation, faces: w.faces, lengthM: w.faces === 'conditioned' ? 0 : n(w.length), material: w.material,
    thicknessCm: n(w.thickness), plaster: w.plaster, sunlit: w.sunlit,
    insulation: w.insulationId === 'none' ? undefined : { id: w.insulationId, cm: n(w.insulationCm) },
  }))
  const windows: WindowInput[] = f.windows.map((w) => ({ orientation: w.orientation, widthM: n(w.width), heightM: n(w.height), glass: w.glass, frame: w.frame, operable: w.operable, curtain: w.curtain, screen: w.screen, count: w.count }))
  const doors: DoorInput[] = f.doors.map((d) => ({ orientation: d.orientation, areaM2: n(d.area), faces: d.faces, sunlit: d.sunlit }))
  const equipmentW: number[] = []
  for (const k of Object.keys(EQUIPMENT_PRESETS) as Array<keyof typeof EQUIPMENT_PRESETS>) for (let i = 0; i < f.equip[k]; i++) equipmentW.push(EQUIPMENT_PRESETS[k])
  if (n(f.otherEquipW) > 0) equipmentW.push(n(f.otherEquipW))
  const pets: SpecificInput['pets'] = []
  for (let i = 0; i < n(f.dogs); i++) pets.push({ kind: 'dog', kg: n(f.dogKg) })
  for (let i = 0; i < n(f.cats); i++) pets.push({ kind: 'cat', kg: n(f.catKg) })
  const input: SpecificInput = {
    climate, indoorC: n(f.indoorC), indoorRH: 50,
    lengthM: n(f.length), widthM: n(f.width), heightM: n(f.height),
    connectedAreasM2: n(f.connectedArea) > 0 ? [n(f.connectedArea)] : [],
    walls,
    roof: {
      above: f.roofAbove, material: f.roofMaterial, thicknessCm: ROOF_MATERIALS.find((m) => m.id === f.roofMaterial)!.thicknesses.length ? n(f.roofThickness) : undefined,
      finish: f.roofFinish, color: f.roofColor, ceiling: f.roofCeiling,
      insulation: f.roofInsulationId === 'none' ? undefined : { id: f.roofInsulationId, cm: n(f.roofInsulationCm) },
    },
    floor: { below: f.floorBelow, cover: f.floorCover },
    windows, doors, people: f.people, equipmentW, lightingW: n(f.lightingW), kitchenAppliance: f.kitchen, pets, plants: f.plants, airtightness: f.airtightness,
  }
  return { ok: true, input, city }
}

// ───────────── ciudades ─────────────
const rad = Math.PI / 180
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const x = Math.sin(((bLat - aLat) * rad) / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLon - aLon) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(x))
}
export function nearestCities(cities: CityData[], lat: number, lon: number, count = 5): CityData[] {
  return [...cities].sort((a, b) => distanceKm(lat, lon, a.lat, a.lon) - distanceKm(lat, lon, b.lat, b.lon)).slice(0, count)
}
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
/** Filtra por nombre de ciudad, código o nombre de país (sin tildes ni mayúsculas). */
export function filterCities(cities: CityData[], query: string): CityData[] {
  const q = fold(query.trim())
  if (!q) return cities
  return cities.filter((c) => fold(c.name).includes(q) || fold(c.country) === q || fold(COUNTRY_NAME.es[c.country] ?? '').includes(q) || fold(COUNTRY_NAME.en[c.country] ?? '').includes(q))
}
