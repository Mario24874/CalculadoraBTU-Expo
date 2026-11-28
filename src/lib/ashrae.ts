/**
 * Método RLF (Residential Load Factor) de ASHRAE Handbook—Fundamentals, cap. 17 «Residential Cooling and Heating Load
 * Calculations», unidades IP (Btu/h, ft², °F). Fuente leída el 27-nov-2026: https://handbook.ashrae.org/Handbooks/F17/IP/f17_ch17/f17_ch17_ip.aspx
 * Cada constante lleva su tabla/ecuación. Se valida contra el ejemplo resuelto del capítulo (casa de Atlanta) en ashrae.test.ts.
 *
 * Límites declarados por el capítulo (Tabla 1): latitud 20–60 °, altitud < 6 500 ft, construcción ligera (la mampostería pesada es CONSERVADORA),
 * ventanas ≤ 15 % del piso por fachada y ≤ 30 % total. Las ecuaciones (14) de infiltración combinada solo están en imagen y no se
 * leyeron: con ventilación equilibrada (Qunbal = 0) se suman ventilación e infiltración, como hace el ejemplo del capítulo.
 */

/** Cs = 1,1 Btu/h·°F·cfm y Cl = 4 840 Btu/h·cfm al nivel del mar (cap. 17, factores del aire). */
export const CS = 1.1
export const CL = 4840

/** Tabla 7: factores de superficies opacas de refrigeración {OFt, OFb, OFr}. OFb de techos depende de la absortancia (ver roofOFb). */
export const OPAQUE_OF = {
  wallSunlit: { OFt: 1, OFb: 14.8, OFr: -0.36 },
  wallShaded: { OFt: 1, OFb: 0, OFr: -0.36 },
  doorSunlit: { OFt: 1, OFb: 14.8, OFr: -0.36 },
  doorShaded: { OFt: 1, OFb: 0, OFr: -0.36 },
  roofAssembly: { OFt: 1, OFb: NaN, OFr: -0.36 },
  ceilingUnderVentedAttic: { OFt: 0.62, OFb: NaN, OFr: -0.19 },
  floorOverOutdoors: { OFt: 1, OFb: 0, OFr: -0.06 },
} as const
export type OpaqueKind = keyof typeof OPAQUE_OF

/** Tabla 7: OFb de techos = 68,9·α − 12,6 (ensamblaje de techo) o 25,7·α − 8,1 (cielo raso bajo ático ventilado). */
export function roofOFb(kind: 'roofAssembly' | 'ceilingUnderVentedAttic', absorptance: number): number {
  return kind === 'roofAssembly' ? 68.9 * absorptance - 12.6 : 25.7 * absorptance - 8.1
}

/** Ecuación (21): CF = U·(OFt·Δt + OFb + OFr·DR). `absorptance` solo para techos. */
export function opaqueCF(U: number, kind: OpaqueKind, dt: number, dr: number, absorptance?: number): number {
  const f = OPAQUE_OF[kind]
  const OFb = kind === 'roofAssembly' || kind === 'ceilingUnderVentedAttic' ? roofOFb(kind, requireAbsorptance(kind, absorptance)) : f.OFb
  return U * (f.OFt * dt + OFb + f.OFr * dr)
}

function requireAbsorptance(kind: string, a: number | undefined): number {
  if (a === undefined || !Number.isFinite(a)) throw new Error(`ashrae: «${kind}» necesita la absortancia solar del techo`)
  return a
}

/** Ecuación (23): CFslab = 0,59 − 2,5·h, con h = 1/(Rcvr + 0,68) (Rcvr: resistencia de la cubierta del piso, h·ft²·°F/Btu). */
export function slabCF(Rcvr: number): number {
  return 0.59 - 2.5 / (Rcvr + 0.68)
}

/** Tabla 13: factores solares de ventana FFs, vivienda unifamiliar. */
export const FFS = { N: 0.44, NE: 0.21, E: 0.31, SE: 0.37, S: 0.47, SW: 0.58, W: 0.56, NW: 0.46, H: 0.58 } as const

/** Ecuación (28): Fshd = min[1, max(0, (SLF·Doh − Xoh)/h)]. */
export function fshd(slf: number, doh: number, xoh: number, h: number): number {
  return Math.min(1, Math.max(0, (slf * doh - xoh) / h))
}

/** Ecuación (29): IAC = 1 + Fcl·(IACcl − 1); Fcl = fracción cerrada de la protección interior (0 a 1). */
export function iac(fcl: number, iaccl: number): number {
  return 1 + fcl * (iaccl - 1)
}

/**
 * Ecuaciones (26) y (27): PXI = Tx·Et sin sombra permanente; PXI = Tx·[Ed + (1 − Fshd)·ED] con alero/aleta.
 * Et, Ed, ED = irradiancia pico total, difusa y directa sobre la superficie (Tabla 10), Btu/h·ft².
 */
export function pxi(a: { tx: number; Et?: number; Ed: number; ED: number; fshd: number | null }): number {
  if (a.fshd === null) {
    if (a.Et === undefined) throw new Error('ashrae: PXI sin sombra necesita la irradiancia total Et')
    return a.tx * a.Et
  }
  return a.tx * (a.Ed + (1 - a.fshd) * a.ED)
}

/** Ecuación (25): CFfen = U·(Δt − 0,46·DR) + PXI·SHGC·IAC·FFs. */
export function fenestrationCF(a: { U: number; SHGC: number; PXI: number; IAC: number; FFs: number; dt: number; dr: number }): number {
  return a.U * (a.dt - 0.46 * a.dr) + a.PXI * a.SHGC * a.IAC * a.FFs
}

/** Tabla 3: áreas de fuga unitarias Aul, in²/ft² de superficie expuesta. */
export const UNIT_LEAKAGE_AREA = { tight: 0.01, good: 0.02, average: 0.04, leaky: 0.08, veryLeaky: 0.15 } as const

/** Ecuación (9): AL = Aes·Aul (in²). Aes = superficie expuesta sobre el nivel del suelo que separa el exterior del espacio acondicionado. */
export function leakageArea(Aes: number, Aul: number): number {
  return Aes * Aul
}

/** Ecuación (8): Qi = AL·IDF (cfm). IDF de la Tabla 5 (cfm/in²). */
export function infiltrationCfm(AL: number, IDF: number): number {
  return AL * IDF
}

/** Ecuación (11): Qv = 0,03·Acf + 7,5·(Nbr + 1) (cfm). Solo si hay ventilación mecánica. */
export function ventilationCfm(Acf: number, Nbr: number): number {
  return 0.03 * Acf + 7.5 * (Nbr + 1)
}

/** Ecuación (15) sin recuperador: qvi,s = Cs·Q·Δt. */
export function sensibleAirLoad(cfm: number, dt: number): number {
  return CS * cfm * dt
}

/** Ecuación (16) sin recuperador: qvi,l = Cl·Q·ΔW. */
export function latentAirLoad(cfm: number, dW: number): number {
  return CL * cfm * dW
}

/** Ecuaciones (30) y (31): ganancias internas GENÉRICAS de una vivienda de EE. UU. (el cálculo específico las detalla en vez de usarlas). */
export function internalGainsDefault(Acf: number, Noc: number): { sensible: number; latent: number } {
  return { sensible: 464 + 0.7 * Acf + 75 * Noc, latent: 68 + 0.07 * Acf + 41 * Noc }
}
