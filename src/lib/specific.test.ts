import { describe, it, expect } from 'vitest'
import { computeSpecific, idfCooling, altitudeCapacityFactor, petHeatBtuh, wallLayersR, roofUAndKind, type SpecificInput, type Climate } from './specific'
import { WALL_MATERIALS, ROOF_MATERIALS, GLASSES } from './materials'

/** Clima de prueba: Δt = 18 °F (BS 34 °C, interior 24 °C), rango 10 °C = 18 °F, nivel del mar. Irradiancia oeste: Et 250. */
const irr = { Et: 100, ED: 60, Ed: 40 }
const climate: Climate = {
  db1C: 34, tdC: 22, dailyRangeC: 10, elevM: 0,
  irr: { N: irr, NE: irr, E: irr, SE: irr, S: irr, SW: irr, W: { Et: 250, ED: 200, Ed: 50 }, NW: irr, H: irr },
}
/** Espacio vacío base: sin paredes, techo ni piso aportando, para aislar un componente por prueba. */
const base: SpecificInput = {
  climate, indoorC: 24, indoorRH: 50, lengthM: 4, widthM: 3, heightM: 2.6, connectedAreasM2: [],
  walls: [], roof: { above: 'conditioned', material: 'platabanda', thicknessCm: 15, finish: 'asphalt', color: 'dark', ceiling: false },
  floor: { below: 'conditioned', cover: 'hard' }, windows: [], doors: [], people: 0, equipmentW: [], lightingW: 0, kitchenAppliance: false,
  pets: [], plants: 0, airtightness: 'average',
}
const q = (r: ReturnType<typeof computeSpecific>, key: string) => r.breakdown.find((b) => b.key === key)!

describe('materiales (cada R sale de ASHRAE F26)', () => {
  it('lista de Mario + platabanda y fibrocemento', () => {
    const ids = WALL_MATERIALS.map((m) => m.id)
    for (const id of ['concreteBlock', 'clayBlock', 'brick', 'concrete', 'wood', 'fiberCement']) expect(ids).toContain(id)
    const roofs = ROOF_MATERIALS.map((m) => m.id)
    for (const id of ['platabanda', 'metal', 'clayTile', 'fiberCement']) expect(roofs).toContain(id)
  })
  it('bloque de concreto 20 cm: R 0,97; arcilla 20 cm: 1,85; con friso por ambas caras suma 2×0,118', () => {
    expect(wallLayersR({ material: 'concreteBlock', thicknessCm: 20, plaster: false })).toBeCloseTo(0.97, 3)
    expect(wallLayersR({ material: 'clayBlock', thicknessCm: 20, plaster: false })).toBeCloseTo(1.85, 3)
    expect(wallLayersR({ material: 'clayBlock', thicknessCm: 20, plaster: true })).toBeCloseTo(1.85 + 2 * 0.118, 3)
  })
  it('aislante: 5 cm de EPS suman (5/2,54)/0,26 = 7,57', () => {
    expect(wallLayersR({ material: 'concreteBlock', thicknessCm: 20, plaster: false, insulation: { id: 'eps', cm: 5 } })).toBeCloseTo(0.97 + 7.57, 2)
  })
  it('espesor o material inexistente falla ruidosamente', () => {
    expect(() => wallLayersR({ material: 'concreteBlock', thicknessCm: 15, plaster: false })).toThrow(/espesor/)
    expect(() => wallLayersR({ material: 'nada', thicknessCm: 10, plaster: false })).toThrow(/desconocido/)
  })
  it('ventana de madera/vinilo bajo-e del ejemplo de ASHRAE: operable U 0,39 SHGC 0,31; fija U 0,35 SHGC 0,36', () => {
    const g = GLASSES.find((x) => x.id === 'lowELowSolar2')!.table.woodVinyl
    expect(g.operable).toEqual({ U: 0.39, SHGC: 0.31 })
    expect(g.fixed).toEqual({ U: 0.35, SHGC: 0.36 })
  })
})

describe('componentes (valores calculados aparte, a mano)', () => {
  it('pared de bloque de concreto 20 cm, 4 m × 2,6 m, con sol: U 0,5263 → 1 550,7 Btu/h', () => {
    const r = computeSpecific({ ...base, walls: [{ orientation: 'N', faces: 'exterior', lengthM: 4, material: 'concreteBlock', thicknessCm: 20, plaster: false, sunlit: true }] })
    expect(q(r, 'walls').sensible).toBeCloseTo(1550.7, 0)
  })
  it('la pared a la sombra aporta menos que con sol', () => {
    const w = { orientation: 'N' as const, faces: 'exterior' as const, lengthM: 4, material: 'concreteBlock', thicknessCm: 20, plaster: false }
    const sun = q(computeSpecific({ ...base, walls: [{ ...w, sunlit: true }] }), 'walls').sensible
    const shade = q(computeSpecific({ ...base, walls: [{ ...w, sunlit: false }] }), 'walls').sensible
    expect(shade).toBeLessThan(sun)
  })
  it('pared hacia otro espacio acondicionado no aporta; hacia espacio sin A/C aporta con Δt/2', () => {
    const w = { orientation: 'N' as const, lengthM: 4, material: 'concreteBlock', thicknessCm: 20, plaster: false, sunlit: true }
    expect(q(computeSpecific({ ...base, walls: [{ ...w, faces: 'conditioned' }] }), 'walls').sensible).toBe(0)
    const buf = q(computeSpecific({ ...base, walls: [{ ...w, faces: 'buffer' }] }), 'walls').sensible
    const U = 1 / (0.68 * 2 + 0.97)
    expect(buf).toBeCloseTo(4 * 2.6 * 10.7639 * U * 9, 0)
  })
  it('ventana oeste de aluminio, vidrio simple claro, operable, sin cortina ni malla: 1 515,7 Btu/h', () => {
    const r = computeSpecific({ ...base, windows: [{ orientation: 'W', widthM: 1.2, heightM: 1, glass: 'clear1', frame: 'aluminum', operable: true, curtain: false, screen: false, count: 1 }] })
    expect(q(r, 'windows').sensible).toBeCloseTo(1515.7, 0)
  })
  it('la cortina y la malla reducen la carga de la ventana', () => {
    const w = { orientation: 'W' as const, widthM: 1.2, heightM: 1, glass: 'clear1', frame: 'aluminum' as const, operable: true, count: 1 }
    const a = q(computeSpecific({ ...base, windows: [{ ...w, curtain: false, screen: false }] }), 'windows').sensible
    const b = q(computeSpecific({ ...base, windows: [{ ...w, curtain: true, screen: true }] }), 'windows').sensible
    expect(b).toBeLessThan(a)
  })
  it('piso sobre terreno con piso duro: CF −2,699 (ecuación 23 con R 0,08) → −348,7 Btu/h en 12 m²', () => {
    const r = computeSpecific({ ...base, floor: { below: 'ground', cover: 'hard' } })
    expect(q(r, 'floor').sensible).toBeCloseTo(-348.7, 0)
  })
  it('personas: 230 sensibles + 200 latentes cada una (Manual J)', () => {
    const r = computeSpecific({ ...base, people: 2 })
    expect(q(r, 'people')).toEqual({ key: 'people', sensible: 460, latent: 400 })
  })
  it('equipos: vatios × 3,41214; cocina 1 200', () => {
    expect(q(computeSpecific({ ...base, equipmentW: [100] }), 'equipment').sensible).toBeCloseTo(341.2, 1)
    expect(q(computeSpecific({ ...base, kitchenAppliance: true }), 'equipment').sensible).toBe(1200)
  })
  it('iluminación: 60 W → 204,7 Btu/h', () => {
    expect(q(computeSpecific({ ...base, lightingW: 60 }), 'lighting').sensible).toBeCloseTo(204.7, 1)
  })
  it('mascotas: perro de 10 kg 104,1 Btu/h; gato de 4 kg 45,8 Btu/h (RER × factor superior, 0,04843 W por kcal/día)', () => {
    expect(petHeatBtuh({ kind: 'dog', kg: 10 })).toBeCloseTo(104.08, 1)
    expect(petHeatBtuh({ kind: 'cat', kg: 4 })).toBeCloseTo(45.8, 1)
  })
  it('plantas: 10 plantas → 56,1 Btu/h latentes (58 g/día × 2,45 kJ/g)', () => {
    expect(q(computeSpecific({ ...base, plants: 10 }), 'plants').latent).toBeCloseTo(56.1, 1)
  })
  it('espacios conectados suman su área al piso/techo (techo expuesto)', () => {
    const roof = { ...base.roof, above: 'exposed' as const }
    const a = q(computeSpecific({ ...base, roof }), 'roof').sensible
    const b = q(computeSpecific({ ...base, roof, connectedAreasM2: [4] }), 'roof').sensible
    expect(b / a).toBeCloseTo(16 / 12, 3)
  })
})

describe('techos', () => {
  it('platabanda con membrana asfáltica oscura: absortancia 0,92 y R de losa 15 cm = (15/2,54)/20', () => {
    const { U, kind, absorptance } = roofUAndKind({ above: 'exposed', material: 'platabanda', thicknessCm: 15, finish: 'asphalt', color: 'dark', ceiling: false })
    expect(kind).toBe('roofAssembly')
    expect(absorptance).toBe(0.92)
    expect(U).toBeCloseTo(1 / (0.92 + (15 / 2.54) / 20 + 0.33 + 0.25), 4)
  })
  it('zinc sin cielo raso: sin resistencia propia; con cielo raso usa la fila de ático ventilado (Tabla 7)', () => {
    const z = roofUAndKind({ above: 'exposed', material: 'metal', finish: 'metal', color: 'medium', ceiling: false })
    expect(z.U).toBeCloseTo(1 / (0.92 + 0.25), 4)
    const c = roofUAndKind({ above: 'exposed', material: 'metal', finish: 'metal', color: 'medium', ceiling: true })
    expect(c.kind).toBe('ceilingUnderVentedAttic')
  })
  it('techo blanco/elastomérico carga menos que oscuro', () => {
    const dark = computeSpecific({ ...base, roof: { above: 'exposed', material: 'platabanda', thicknessCm: 15, finish: 'asphalt', color: 'dark', ceiling: false } })
    const white = computeSpecific({ ...base, roof: { above: 'exposed', material: 'platabanda', thicknessCm: 15, finish: 'elastomeric', color: 'white', ceiling: false } })
    expect(q(white, 'roof').sensible).toBeLessThan(q(dark, 'roof').sensible)
  })
  it('piso superior acondicionado: el techo no aporta', () => {
    expect(q(computeSpecific(base), 'roof').sensible).toBe(0)
  })
  it('techo con espesor inexistente falla ruidosamente', () => {
    expect(() => roofUAndKind({ above: 'exposed', material: 'platabanda', thicknessCm: 7, finish: 'asphalt', color: 'dark', ceiling: false })).toThrow(/espesor/)
  })
})

describe('infiltración (Tablas 3 y 5)', () => {
  it('IDF de refrigeración interpola altura y temperatura de diseño', () => {
    expect(idfCooling(8, 95)).toBeCloseTo(0.48, 3)
    expect(idfCooling(9, 95)).toBeCloseTo(0.5, 3)
    expect(idfCooling(8, 90)).toBeCloseTo(0.445, 3)
    expect(idfCooling(8, 60)).toBeCloseTo(0.41, 3) // fuera de rango: extremo
  })
  it('la hermeticidad escala con Aul (muy suelta 0,15 / promedio 0,04)', () => {
    const w = { orientation: 'N' as const, faces: 'exterior' as const, lengthM: 4, material: 'concreteBlock', thicknessCm: 20, plaster: false, sunlit: true }
    const a = computeSpecific({ ...base, walls: [w], airtightness: 'average' }).details.infiltrationCfm
    const b = computeSpecific({ ...base, walls: [w], airtightness: 'veryLeaky' }).details.infiltrationCfm
    expect(b / a).toBeCloseTo(0.15 / 0.04, 3)
  })
  it('carga latente = 4 840 × Q × ΔW y sensible = 1,1 × Q × Δt', () => {
    const w = { orientation: 'N' as const, faces: 'exterior' as const, lengthM: 4, material: 'concreteBlock', thicknessCm: 20, plaster: false, sunlit: true }
    const r = computeSpecific({ ...base, walls: [w] })
    const inf = q(r, 'infiltration')
    expect(inf.sensible).toBeCloseTo(1.1 * r.details.infiltrationCfm * 18, 2)
    expect(inf.latent).toBeCloseTo(4840 * r.details.infiltrationCfm * r.details.dW, 2)
    expect(r.details.dW).toBeGreaterThan(0)
  })
})

describe('altitud y equipo', () => {
  it('factor de capacidad: 0 m → 1; 1 000 ft → 0,99; 1 500 ft → 0,985; ≥ 8 000 ft → 0,93', () => {
    expect(altitudeCapacityFactor(0)).toBe(1)
    expect(altitudeCapacityFactor(1000 / 3.28084)).toBeCloseTo(0.99, 4)
    expect(altitudeCapacityFactor(1500 / 3.28084)).toBeCloseTo(0.985, 4)
    expect(altitudeCapacityFactor(5000)).toBe(0.93)
  })
  it('a mayor altitud el equipo debe cubrir más carga', () => {
    const lo = computeSpecific({ ...base, people: 4, climate: { ...climate, elevM: 0 } })
    const hi = computeSpecific({ ...base, people: 4, climate: { ...climate, elevM: 2000 } })
    expect(hi.requiredAtSite).toBeGreaterThan(lo.requiredAtSite)
  })
  it('recomienda siempre el tamaño comercial inmediato superior', () => {
    const r = computeSpecific({ ...base, people: 10, equipmentW: [1500] })
    expect(r.equipment!.recommended).toBeGreaterThanOrEqual(Math.round(r.requiredAtSite))
  })
  it('exterior más frío que el interior avisa y no da carga negativa', () => {
    const r = computeSpecific({ ...base, climate: { ...climate, db1C: 20 } })
    expect(r.warnings).toContain('designBelowIndoor')
    expect(r.total).toBeGreaterThanOrEqual(0)
  })
})

describe('techo expuesto al sol: rango con cota sin desfase (opción A, 28-nov)', () => {
  // Caso de Mario: cuarto 3×3×2,5 m en Barquisimeto, platabanda expuesta, 4 paredes hacia espacios sin A/C, 2 personas.
  const barq: Climate = {
    db1C: 33, tdC: 17.1, dailyRangeC: 9.9, elevM: 606,
    irr: { N: irr, NE: irr, E: irr, SE: irr, S: irr, SW: irr, W: irr, NW: irr, H: { Et: 315.1, ED: 268.8, Ed: 46.3 } },
  }
  const wall = (o: 'N' | 'E' | 'S' | 'W') => ({ orientation: o, faces: 'buffer' as const, lengthM: 3, material: 'clayBlock', thicknessCm: 15, plaster: true, sunlit: true })
  const room: SpecificInput = {
    ...base, climate: barq, lengthM: 3, widthM: 3, heightM: 2.5, people: 2,
    walls: [wall('N'), wall('E'), wall('S'), wall('W')],
    roof: { above: 'exposed', material: 'platabanda', thicknessCm: 15, finish: 'asphalt', color: 'medium', ceiling: false },
    floor: { below: 'ground', cover: 'hard' },
  }
  it('la cota del techo sale de la temperatura sol-aire con película exterior 0,25: ≈ 4 487 Btu/h (cálculo aparte)', () => {
    const r = computeSpecific(room)
    expect(r.roofSun).not.toBeNull()
    expect(Math.abs(r.roofSun!.bound - 4487)).toBeLessThan(2)
    expect(r.roofSun!.rlf).toBeCloseTo(q(r, 'roof').sensible, 6)
  })
  it('el total alto suma solo la diferencia del techo', () => {
    const r = computeSpecific(room)
    expect(r.totalHigh - r.total).toBeCloseTo(r.roofSun!.bound - r.roofSun!.rlf, 6)
  })
  it('se recomienda el equipo para el valor alto: tu cuarto da menos de 5.000 con el método, pero se recomienda 9.000', () => {
    const r = computeSpecific(room)
    expect(r.total).toBeLessThan(5000)
    expect(r.totalHigh).toBeGreaterThan(5000)
    expect(r.equipment!.recommended).toBe(9000)
  })
  it('techo hacia otro piso con A/C o espacio sin A/C: no hay rango', () => {
    for (const above of ['conditioned', 'buffer'] as const) {
      const r = computeSpecific({ ...room, roof: { ...room.roof, above } })
      expect(r.roofSun).toBeNull(); expect(r.totalHigh).toBe(r.total)
    }
  })
  it('con cielo raso bajo ático ventilado el sol no pega directo en el cuarto: no hay rango', () => {
    const r = computeSpecific({ ...room, roof: { ...room.roof, ceiling: true } })
    expect(r.roofSun).toBeNull(); expect(r.totalHigh).toBe(r.total)
  })
  it('el valor alto nunca es menor que el bajo, aunque el techo esté aislado', () => {
    const r = computeSpecific({ ...room, roof: { ...room.roof, insulation: { id: 'eps', cm: 10 } } })
    expect(r.totalHigh).toBeGreaterThanOrEqual(r.total)
  })
})
