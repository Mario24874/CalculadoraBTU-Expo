import { describe, it, expect } from 'vitest'
import {
  opaqueCF,
  roofOFb,
  slabCF,
  fshd,
  iac,
  pxi,
  fenestrationCF,
  leakageArea,
  infiltrationCfm,
  ventilationCfm,
  sensibleAirLoad,
  latentAirLoad,
  internalGainsDefault,
  OPAQUE_OF,
  UNIT_LEAKAGE_AREA,
  FFS,
} from './ashrae'

/**
 * Validación contra el EJEMPLO RESUELTO de ASHRAE Handbook—Fundamentals, cap. 17, sección 9
 * (casa de Atlanta, 33,64 °N, 1 027 ft). Entradas y resultados leídos del texto del capítulo (27-nov-2026).
 * Condiciones de diseño de refrigeración: Δt = 17 °F, rango diario DR = 17 °F, ΔW = 0,0050.
 */
const DT = 17
const DR = 17

describe('factores de superficies opacas (Tabla 7, ecuaciones 20–21) — Tabla 20 del ejemplo', () => {
  it('cielo raso bajo ático ventilado, U 0,031, α 0,85 → CF 0,65', () => {
    const f = OPAQUE_OF.ceilingUnderVentedAttic
    expect(f.OFt).toBe(0.62)
    expect(f.OFr).toBe(-0.19)
    expect(roofOFb('ceilingUnderVentedAttic', 0.85)).toBeCloseTo(13.745, 3) // 25,7·0,85 − 8,1 (el capítulo redondea a 13,75)
    expect(opaqueCF(0.031, 'ceilingUnderVentedAttic', DT, DR, 0.85)).toBeCloseTo(0.65, 2)
  })
  it('pared de madera con sol, U 0,090 → CF 2,31', () => {
    expect(opaqueCF(0.09, 'wallSunlit', DT, DR)).toBeCloseTo(2.31, 2)
  })
  it('pared de garaje (a la sombra), U 0,090 → CF 0,98', () => {
    expect(opaqueCF(0.09, 'wallShaded', DT, DR)).toBeCloseTo(0.98, 2)
  })
  it('puerta con sol, U 0,40 → CF 10,27', () => {
    expect(opaqueCF(0.4, 'doorSunlit', DT, DR)).toBeCloseTo(10.27, 2)
  })
  it('losa sobre terreno con alfombra (Rcvr 1,2) → CF −0,74 (ecuación 23)', () => {
    expect(slabCF(1.2)).toBeCloseTo(-0.74, 2)
  })
  it('techo-ensamblaje: OFb = 68,9·α − 12,6 (Tabla 7)', () => {
    expect(roofOFb('roofAssembly', 0.5)).toBeCloseTo(21.85, 2)
  })
})

describe('ventanas (ecuaciones 25–29, Tabla 13) — Tabla 21 del ejemplo', () => {
  it('IAC con cortina a medias: Fcl 0,5, IACcl 0,68 → 0,84', () => {
    expect(iac(0.5, 0.68)).toBeCloseTo(0.84, 2)
  })
  it('fracción sombreada por alero: oeste, latitud 34° (SLF 1,1), alero 2 ft, h 3 ft → 0,73', () => {
    expect(fshd(1.1, 2, 0, 3)).toBeCloseTo(0.733, 3)
    expect(fshd(1.1, 2, 0, 6)).toBeCloseTo(0.367, 3)
    expect(fshd(1.1, 2, 0, 8)).toBeCloseTo(0.275, 3)
  })
  it('la fracción sombreada se limita a [0, 1]', () => {
    expect(fshd(1.1, 2, 0, 1)).toBe(1)
    expect(fshd(1.1, 0, 0, 3)).toBe(0)
  })
  it('PXI oeste (Ed 52, ED 181), ventana fija 3 ft (Tx 1, Fshd 0,73) → 101', () => {
    expect(pxi({ tx: 1, Ed: 52, ED: 181, fshd: 0.73 })).toBeCloseTo(100.87, 2)
  })
  it('PXI ventana operable con malla (Tx 0,64) → 65', () => {
    expect(pxi({ tx: 0.64, Ed: 52, ED: 181, fshd: 0.73 })).toBeCloseTo(64.56, 2)
  })
  it('PXI sin sombra: Tx·Et', () => {
    expect(pxi({ tx: 1, Et: 233, Ed: 52, ED: 181, fshd: null })).toBe(233)
  })
  it('CF oeste, fija 3 ft: U 0,35, SHGC 0,36 → 20,3', () => {
    const cf = fenestrationCF({ U: 0.35, SHGC: 0.36, PXI: 100.87, IAC: 0.84, FFs: FFS.W, dt: DT, dr: DR })
    expect(cf).toBeCloseTo(20.3, 1)
  })
  it('CF oeste, operable 3 ft: U 0,39, SHGC 0,31 → 13,0 (ejemplo del texto)', () => {
    const cf = fenestrationCF({ U: 0.39, SHGC: 0.31, PXI: 65, IAC: 0.84, FFs: FFS.W, dt: DT, dr: DR })
    expect(cf).toBeCloseTo(13.06, 2) // el capítulo imprime 13 (redondeado)
    expect(Math.round(cf)).toBe(13)
  })
  it('CF sur, fija 4 ft (sin sombra, PXI 124, FFs 0,47) → 20,8', () => {
    const cf = fenestrationCF({ U: 0.35, SHGC: 0.36, PXI: 124, IAC: 0.84, FFs: FFS.S, dt: DT, dr: DR })
    expect(cf).toBeCloseTo(20.8, 1)
  })
  it('Tabla 13 (vivienda unifamiliar)', () => {
    expect(FFS).toEqual({ N: 0.44, NE: 0.21, E: 0.31, SE: 0.37, S: 0.47, SW: 0.58, W: 0.56, NW: 0.46, H: 0.58 })
  })
})

describe('infiltración y ventilación (Tablas 3 y 5, ecuaciones 8–11, 15–16)', () => {
  it('Tabla 3: áreas de fuga unitarias', () => {
    expect(UNIT_LEAKAGE_AREA).toEqual({ tight: 0.01, good: 0.02, average: 0.04, leaky: 0.08, veryLeaky: 0.15 })
  })
  it('AL = Aes × Aul = 3 848 × 0,02 = 77 in²', () => {
    expect(leakageArea(3848, 0.02)).toBeCloseTo(76.96, 2)
  })
  it('infiltración Qi = AL × IDF (IDF 0,48 en refrigeración)', () => {
    expect(infiltrationCfm(76.96, 0.48)).toBeCloseTo(36.94, 2)
  })
  it('ventilación mecánica Qv = 0,03·Acf + 7,5·(Nbr+1): 2 088 ft², 3 dormitorios → 93 cfm', () => {
    expect(ventilationCfm(2088, 3)).toBeCloseTo(92.64, 2)
  })
  it('sensible por aire: 1,1 × 129 cfm × 17 °F = 2 412 Btu/h', () => {
    expect(sensibleAirLoad(129, DT)).toBeCloseTo(2412.3, 1)
  })
  it('latente por aire: 4 840 × 129 cfm × 0,0050 = 3 122 Btu/h', () => {
    expect(latentAirLoad(129, 0.005)).toBeCloseTo(3121.8, 1) // el capítulo imprime 3 122
  })
  it('ganancias internas genéricas de vivienda (eqs. 30–31): sensible 2 226 y latente 378', () => {
    const g = internalGainsDefault(2088, 4)
    expect(g.sensible).toBeCloseTo(2225.6, 1)
    expect(g.latent).toBeCloseTo(378.2, 1)
  })
})

describe('EJEMPLO COMPLETO de ASHRAE F17 (Atlanta): carga sensible total 14 453 Btu/h', () => {
  // Componentes de las Tablas 19, 21 y 22 del capítulo.
  it('envolvente: suma de componentes de la Tabla 22 ≈ 6 742 Btu/h (±1 %)', () => {
    const ceiling = 2088 * opaqueCF(0.031, 'ceilingUnderVentedAttic', DT, DR, 0.85)
    const wall = 1180 * opaqueCF(0.09, 'wallSunlit', DT, DR)
    const garage = 384 * opaqueCF(0.09, 'wallShaded', DT, DR)
    const door = 42 * opaqueCF(0.4, 'doorSunlit', DT, DR)
    const floor = 2088 * slabCF(1.2)
    // Ventanas de la Tabla 21/22: [área, CF del capítulo recalculado con las ecuaciones]
    const fen = (U: number, SHGC: number, tx: number, h: number, doh: number, ffs: number, irr: { Ed: number; ED: number; Et: number } | null, pxiDirect?: number) => {
      const p = pxiDirect ?? pxi({ tx, Ed: irr!.Ed, ED: irr!.ED, fshd: fshd(1.1, doh, 0, h) })
      return fenestrationCF({ U, SHGC, PXI: p, IAC: iac(0.5, 0.68), FFs: ffs, dt: DT, dr: DR })
    }
    const irrW = { Ed: 52, ED: 181, Et: 233 }
    const w =
      4.5 * fen(0.35, 0.36, 1, 3, 2, FFS.W, irrW) +
      4.5 * fen(0.39, 0.31, 0.64, 3, 2, FFS.W, irrW) +
      12 * fen(0.35, 0.36, 1, 6, 2, FFS.W, irrW) +
      12 * fen(0.39, 0.31, 0.64, 6, 2, FFS.W, irrW) +
      48 * fen(0.35, 0.36, 1, 8, 2, FFS.W, irrW) +
      // Sur sin alero (Fshd 0): PXI de la Tabla 21 (124 fija, 79 operable)
      8 * fen(0.35, 0.36, 1, 4, 0, FFS.S, null, 124) +
      8 * fen(0.39, 0.31, 0.64, 4, 0, FFS.S, null, 79) +
      // Este con alero de 2 ft: SLF del este a 34° = 1,1 con alturas 3 y 4 ft (Fshd 0,73 y 0,55)
      4.5 * fen(0.35, 0.36, 1, 3, 2, FFS.E, irrW) +
      4.5 * fen(0.39, 0.31, 0.64, 3, 2, FFS.E, irrW) +
      24 * fen(0.35, 0.36, 1, 4, 2, FFS.E, irrW) +
      24 * fen(0.39, 0.31, 0.64, 4, 2, FFS.E, irrW)
    const envelope = ceiling + wall + garage + door + floor + w
    expect(envelope / 6742).toBeGreaterThan(0.99)
    expect(envelope / 6742).toBeLessThan(1.01)
  })

  it('total sensible: envolvente 6 742 + aire 2 412 + internas 2 226 = 11 380; ductos 0,27 → 14 453 (±1 %)', () => {
    const envelope = 6742
    const air = sensibleAirLoad(ventilationCfm(2088, 3) + infiltrationCfm(leakageArea(3848, 0.02), 0.48), DT)
    const internal = internalGainsDefault(2088, 4).sensible
    const subtotal = envelope + air + internal
    const total = subtotal * (1 + 0.27)
    expect(subtotal / 11380).toBeGreaterThan(0.99)
    expect(subtotal / 11380).toBeLessThan(1.01)
    expect(total / 14453).toBeGreaterThan(0.99)
    expect(total / 14453).toBeLessThan(1.01)
  })
})
