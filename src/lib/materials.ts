/**
 * Materiales y componentes del cálculo específico. Cada cifra sale de ASHRAE Handbook—Fundamentals (leída el 28-nov-2026):
 *  - F26 (Propiedades de materiales), Tabla 1 → resistencias R (h·ft²·°F/Btu) y conductividades k (Btu·in/h·ft²·°F).
 *  - F17 (Cálculo de carga residencial): Tabla 2 (ventanas), Tabla 8 (absortancia de techos), Tabla 11 (malla), Tabla 7 (factores), ejemplo del capítulo.
 * Criterio cuando F26 da un rango: se toma el extremo que da MÁS carga (menos resistencia) — conservador y declarado.
 * Límites que la app DEBE decir: (a) los factores de la Tabla 7 de F17 son de construcción ligera; con mampostería pesada sobrestiman la carga
 * (el capítulo lo llama «conservador»); (b) la lámina metálica y la teja no tienen R documentado en las tablas leídas y se cuentan sin resistencia propia;
 * (c) la absortancia de fibrocemento y concreto no está en la Tabla 8: se usa el mayor valor entre las filas de teja y metal para ese color.
 */

export const FILM = {
  /** F26 Tabla 10: película interior flujo horizontal (pared) 0,68; flujo hacia arriba 0,61; hacia abajo 0,92; exterior de verano 0,25. */
  interiorWall: 0.68,
  interiorUp: 0.61,
  interiorDown: 0.92,
  exterior: 0.25,
} as const

export type Lang = 'es' | 'en'
export interface Named { id: string; es: string; en: string }

const IN_PER_CM = 1 / 2.54

// ───────────── Aislantes (F26 Tabla 1, k en Btu·in/h·ft²·°F; el extremo de MENOR resistencia) ─────────────
export const INSULATIONS: Array<Named & { rPerIn: number }> = [
  { id: 'fiberglass', es: 'Fibra de vidrio', en: 'Fiberglass batt', rPerIn: 1 / 0.33 }, // batt 0,47–0,51 lb/ft³: k 0,32–0,33 (Four manufacturers 2011) → 3,03/in
  { id: 'eps', es: 'Poliestireno expandido (EPS)', en: 'Expanded polystyrene (EPS)', rPerIn: 1 / 0.26 }, // EPS Tipo I: k 0,26 → 3,85/in
  { id: 'xps', es: 'Poliestireno extruido (XPS)', en: 'Extruded polystyrene (XPS)', rPerIn: 1 / 0.21 }, // XPS envejecido: k 0,21 → 4,76/in
]

// ───────────── Paredes ─────────────
export interface WallOption { id: string; es: string; en: string; thicknesses: Array<{ cm: number; r: number; label?: string }> }
/** Revoque (friso) de cemento: F26 «Cement plaster, sand aggregate» k 5,0; 1,5 cm = 0,59 in → R 0,118 por cara. */
export const PLASTER_R_PER_FACE = 0.59 / 5.0
export const WALL_MATERIALS: WallOption[] = [
  {
    id: 'concreteBlock', es: 'Bloque hueco de concreto', en: 'Hollow concrete block',
    // F26: 8 in (2–3 celdas) R 1,11–0,97 → 0,97; 12 in R 1,23. Otros espesores (p. ej. 15 cm) no están documentados para concreto de peso normal.
    thicknesses: [{ cm: 20, r: 0.97, label: '20 cm (8 in)' }, { cm: 30, r: 1.23, label: '30 cm (12 in)' }],
  },
  {
    id: 'clayBlock', es: 'Bloque hueco de arcilla', en: 'Hollow clay block',
    // F26 «Clay tile, hollow» (Rowley y Algren 1937): 4 in 1,11 · 6 in 1,52 · 8 in 1,85 · 10 in 2,22 · 12 in 2,50
    thicknesses: [
      { cm: 10, r: 1.11, label: '10 cm (4 in)' }, { cm: 15, r: 1.52, label: '15 cm (6 in)' }, { cm: 20, r: 1.85, label: '20 cm (8 in)' },
      { cm: 25, r: 2.22, label: '25 cm (10 in)' }, { cm: 30, r: 2.5, label: '30 cm (12 in)' },
    ],
  },
  {
    id: 'brick', es: 'Ladrillo macizo', en: 'Solid brick',
    // F26 «Brick, fired clay» 120 lb/ft³: k 5,6–6,8 → 6,8 (conservador). R = pulgadas / k
    thicknesses: [10, 15, 20].map((cm) => ({ cm, r: (cm * IN_PER_CM) / 6.8 })),
  },
  {
    id: 'concrete', es: 'Concreto macizo', en: 'Solid concrete',
    // F26 concreto de arena y grava 150 lb/ft³: k 10–20 → 20 (conservador)
    thicknesses: [10, 15, 20].map((cm) => ({ cm, r: (cm * IN_PER_CM) / 20 })),
  },
  {
    id: 'wood', es: 'Madera (tablas)', en: 'Wood boards',
    // F26 maderas blandas (pino del sur) k 1,00–1,12 → 1,12
    thicknesses: [{ cm: 2.5, r: (2.5 * IN_PER_CM) / 1.12 }, { cm: 4, r: (4 * IN_PER_CM) / 1.12 }],
  },
  {
    id: 'fiberCement', es: 'Plancha de fibrocemento', en: 'Fiber-cement board',
    // F26 «Fiber/cement board» k 1,7 (88 lb/ft³, Kumaran 2002); espesores en mm → cm
    thicknesses: [0.6, 0.8, 1.0].map((cm) => ({ cm, r: (cm * IN_PER_CM) / 1.7, label: `${cm * 10} mm` })),
  },
]

// ───────────── Techos ─────────────
/** Tabla 8 de F17: absortancia solar de techos por color (Blanco, Claro, Medio, Oscuro). */
export type Color = 'white' | 'light' | 'medium' | 'dark'
export const COLORS: Array<Named & { id: Color }> = [
  { id: 'white', es: 'Blanco', en: 'White' }, { id: 'light', es: 'Claro', en: 'Light' },
  { id: 'medium', es: 'Medio', en: 'Medium' }, { id: 'dark', es: 'Oscuro', en: 'Dark' },
]
const ABS: Record<'asphalt' | 'tile' | 'metal', Record<Color, number>> = {
  asphalt: { white: 0.75, light: 0.75, medium: 0.85, dark: 0.92 },
  tile: { white: 0.3, light: 0.4, medium: 0.8, dark: 0.8 },
  metal: { white: 0.35, light: 0.5, medium: 0.7, dark: 0.9 },
}
const ABS_ENVELOPE: Record<Color, number> = {
  white: Math.max(ABS.tile.white, ABS.metal.white), light: Math.max(ABS.tile.light, ABS.metal.light),
  medium: Math.max(ABS.tile.medium, ABS.metal.medium), dark: Math.max(ABS.tile.dark, ABS.metal.dark),
}
/** Recubrimiento elastomérico blanco: Tabla 8 → 0,30 (única fila sin color). */
export const ELASTOMERIC_ABSORPTANCE = 0.3
/** Membrana asfáltica: F26 «Built-up roofing 3/8 in» R 0,33. */
export const BUILT_UP_R = 0.33

export interface RoofOption {
  id: string; es: string; en: string
  /** Espesores del soporte (cm) con su R; vacío si el techo es una lámina sin resistencia documentada. */
  thicknesses: Array<{ cm: number; r: number; label?: string }>
  finishes: Array<Named & { r: number; absorptance: (c: Color) => number; needsColor: boolean }>
  note?: { es: string; en: string }
}
export const ROOF_MATERIALS: RoofOption[] = [
  {
    id: 'platabanda', es: 'Platabanda / losa de concreto', en: 'Flat concrete roof slab',
    thicknesses: [10, 15, 20].map((cm) => ({ cm, r: (cm * IN_PER_CM) / 20 })),
    finishes: [
      { id: 'asphalt', es: 'Membrana asfáltica', en: 'Asphalt membrane', r: BUILT_UP_R, absorptance: (c) => ABS.asphalt[c], needsColor: true },
      { id: 'elastomeric', es: 'Pintura elastomérica blanca', en: 'White elastomeric coating', r: 0, absorptance: () => ELASTOMERIC_ABSORPTANCE, needsColor: false },
      { id: 'painted', es: 'Concreto o pintura', en: 'Bare concrete or paint', r: 0, absorptance: (c) => ABS_ENVELOPE[c], needsColor: true },
    ],
    note: {
      es: 'La membrana asfáltica usa la fila de tejas asfálticas de ASHRAE (única superficie asfáltica documentada). El método está calibrado para techos ligeros: con losa pesada sobrestima.',
      en: 'The asphalt membrane uses ASHRAE’s asphalt-shingle row (the only documented asphalt surface). The method is calibrated for light roofs: with a heavy slab it overestimates.',
    },
  },
  {
    id: 'metal', es: 'Zinc / acerolit (lámina metálica)', en: 'Zinc / steel sheet',
    thicknesses: [],
    finishes: [{ id: 'metal', es: 'Lámina metálica', en: 'Metal sheet', r: 0, absorptance: (c) => ABS.metal[c], needsColor: true }],
    note: { es: 'No hay resistencia documentada para la lámina: se cuenta sin resistencia propia (solo películas de aire y capas adicionales).', en: 'No documented resistance for the sheet: counted with none (air films and extra layers only).' },
  },
  {
    id: 'clayTile', es: 'Teja de arcilla', en: 'Clay tile',
    thicknesses: [],
    finishes: [{ id: 'tile', es: 'Teja', en: 'Tile', r: 0, absorptance: (c) => ABS.tile[c], needsColor: true }],
    note: { es: 'No hay resistencia documentada para la teja: se cuenta sin resistencia propia.', en: 'No documented resistance for the tile: counted with none.' },
  },
  {
    id: 'fiberCement', es: 'Lámina de fibrocemento', en: 'Fiber-cement sheet',
    thicknesses: [0.6, 0.8, 1.0].map((cm) => ({ cm, r: (cm * IN_PER_CM) / 1.7, label: `${cm * 10} mm` })),
    finishes: [{ id: 'fc', es: 'Fibrocemento', en: 'Fiber cement', r: 0, absorptance: (c) => ABS_ENVELOPE[c], needsColor: true }],
    note: { es: 'La absortancia del fibrocemento no está en la Tabla 8: se usa el mayor valor entre las filas de teja y metal para ese color.', en: 'Fiber-cement absorptance is not in Table 8: the higher of the tile and metal rows for that color is used.' },
  },
]
/** Cielo raso de yeso/cartón-yeso 1,3 cm (½ in): F26 «Gypsum or plaster board» k 1,1 → R 0,45. Con él se usa la fila «cielo raso bajo ático ventilado» de la Tabla 7. */
export const GYPSUM_CEILING_R = 0.5 / 1.1

// ───────────── Pisos ─────────────
/** F26 Tabla 1: alfombra con base de caucho (pile carpet with rubber pad) R 1,59; piso duro (cerámica, porcelanato, cemento): terrazo de 1 in, R 0,08 (único piso duro documentado). */
export const FLOOR_COVERS: Array<Named & { r: number }> = [
  { id: 'hard', es: 'Cerámica, porcelanato o cemento', en: 'Tile, porcelain or cement', r: 0.08 },
  { id: 'carpet', es: 'Alfombra', en: 'Carpet', r: 1.59 },
]

// ───────────── Ventanas (F17 Tabla 2, ventana completa: U y SHGC) ─────────────
export type Frame = 'aluminum' | 'aluminumBreak' | 'woodVinyl'
export const FRAMES: Array<Named & { id: Frame }> = [
  { id: 'aluminum', es: 'Aluminio', en: 'Aluminum' },
  { id: 'aluminumBreak', es: 'Aluminio con rotura térmica', en: 'Thermally broken aluminum' },
  { id: 'woodVinyl', es: 'Madera o vinilo (PVC)', en: 'Wood or vinyl (PVC)' },
]
type UG = { U: number; SHGC: number }
/** [marco][operable|fija]. Operable: columnas «Operable»; fija: columnas «Fixed» (Aluminum, Aluminum w/ thermal break, Wood/Vinyl = 4.ª de fija). */
export const GLASSES: Array<Named & { id: string; table: Record<Frame, { operable: UG; fixed: UG }> }> = [
  { id: 'clear1', es: 'Vidrio simple claro', en: 'Single clear', table: {
    aluminum: { operable: { U: 1.27, SHGC: 0.75 }, fixed: { U: 1.13, SHGC: 0.78 } },
    aluminumBreak: { operable: { U: 1.08, SHGC: 0.75 }, fixed: { U: 1.07, SHGC: 0.78 } },
    woodVinyl: { operable: { U: 0.89, SHGC: 0.64 }, fixed: { U: 0.98, SHGC: 0.75 } } } },
  { id: 'clear2', es: 'Doble vidrio claro', en: 'Double clear', table: {
    aluminum: { operable: { U: 0.81, SHGC: 0.67 }, fixed: { U: 0.64, SHGC: 0.69 } },
    aluminumBreak: { operable: { U: 0.6, SHGC: 0.67 }, fixed: { U: 0.57, SHGC: 0.69 } },
    woodVinyl: { operable: { U: 0.51, SHGC: 0.57 }, fixed: { U: 0.5, SHGC: 0.67 } } } },
  { id: 'tinted1', es: 'Vidrio simple tintado (absorbente de calor)', en: 'Single tinted (heat-absorbing)', table: {
    aluminum: { operable: { U: 1.27, SHGC: 0.64 }, fixed: { U: 1.13, SHGC: 0.66 } },
    aluminumBreak: { operable: { U: 1.08, SHGC: 0.64 }, fixed: { U: 1.07, SHGC: 0.66 } },
    woodVinyl: { operable: { U: 0.89, SHGC: 0.54 }, fixed: { U: 0.98, SHGC: 0.64 } } } },
  { id: 'reflective1', es: 'Vidrio simple reflectivo', en: 'Single reflective', table: {
    aluminum: { operable: { U: 1.27, SHGC: 0.28 }, fixed: { U: 1.13, SHGC: 0.29 } },
    aluminumBreak: { operable: { U: 1.08, SHGC: 0.28 }, fixed: { U: 1.07, SHGC: 0.29 } },
    woodVinyl: { operable: { U: 0.89, SHGC: 0.24 }, fixed: { U: 0.98, SHGC: 0.27 } } } },
  { id: 'lowELowSolar2', es: 'Doble vidrio bajo-e (control solar)', en: 'Double low-e (low solar)', table: {
    aluminum: { operable: { U: 0.67, SHGC: 0.37 }, fixed: { U: 0.48, SHGC: 0.38 } },
    aluminumBreak: { operable: { U: 0.47, SHGC: 0.37 }, fixed: { U: 0.41, SHGC: 0.38 } },
    woodVinyl: { operable: { U: 0.39, SHGC: 0.31 }, fixed: { U: 0.35, SHGC: 0.36 } } } },
]
/** F17 Tabla 11: transmisión de la malla mosquitera exterior. */
export const INSECT_SCREEN_TX = 0.64
/** F17 ejemplo (Tabla 14): cortina de trama cerrada, IACcl = 0,68, a medias (Fcl = 0,5) → IAC 0,84. «Salvo circunstancias especiales debe suponerse protección interior». */
export const CURTAIN_IACCL = 0.68
export const CURTAIN_FCL = 0.5
/** F17 ejemplo (Tabla 17): puerta de madera maciza U = 0,40. */
export const DOOR_U = 0.4

// ───────────── Altitud: factor de capacidad TOTAL del equipo (Bard F1993, 2017; ft → factor) ─────────────
export const ALTITUDE_CAPACITY: Array<[ft: number, factor: number]> = [
  [0, 1], [1000, 0.99], [2000, 0.98], [3000, 0.98], [4000, 0.97], [5000, 0.96], [6000, 0.95], [7000, 0.94], [8000, 0.93],
]
