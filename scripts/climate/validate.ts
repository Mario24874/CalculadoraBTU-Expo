/**
 * Validación del compilador de clima contra valores DOCUMENTADOS (falla ruidosamente si no cuadran). Uso: npx tsx scripts/climate/validate.ts
 *  1. Atlanta (estación KATL, NOAA ISD 2016–2020) vs ASHRAE F17 Tabla 18: BS 1 % = 91,5 °F, BH coincidente 74 °F, rango 16,7 °F.
 *  2. PVGIS vs ASHRAE F17 Tabla 10 (julio, lat. 30/35/40 °N): E/O/S dentro de ±10 % en irradiancia total. NORTE: se informa pero no se exige
 *     (excepción decidida por Mario el 28-nov-2026: PVGIS da 22–36 % más; se declara en la app).
 */
import { designConditions, peakIrradiance, cToF, saturationPressureKPa } from '../../src/lib/climate-calc'
import { fetchRetry, parseIsd, pvgisHours, YEARS, type SurfaceKey } from './build'

const TABLA_10_ET: Record<'N' | 'E' | 'W' | 'S', Record<number, number>> = {
  N: { 30: 58, 35: 55, 40: 53 }, E: { 30: 228, 35: 233, 40: 237 }, W: { 30: 228, 35: 233, 40: 237 }, S: { 30: 97, 35: 123, 40: 149 },
}
const fails: string[] = []
const check = (ok: boolean, msg: string) => { console.log(`${ok ? 'OK ' : 'FALLA'} ${msg}`); if (!ok) fails.push(msg) }

// Stull (2011), solo para la comprobación del bulbo húmedo coincidente
const rh = (t: number, td: number) => 100 * (saturationPressureKPa(td) / saturationPressureKPa(t))
const wb = (t: number, r: number) => t * Math.atan(0.151977 * (r + 8.313659) ** 0.5) + Math.atan(t + r) - Math.atan(r - 1.676331) + 0.00391838 * r ** 1.5 * Math.atan(0.023101 * r) - 4.686035

async function main() {
  const all = []
  for (const y of YEARS) all.push(...parseIsd(await (await fetchRetry(`https://noaa-global-hourly-pds.s3.amazonaws.com/${y}/72219013874.csv`)).text()))
  const d = designConditions(all)
  const db = cToF(d.db1), w = cToF(wb(d.db1, rh(d.db1, d.tdCoincident1))), rg = (d.dailyRangeC * 9) / 5
  check(Math.abs(db - 91.5) <= 1.0, `Atlanta BS 1 % = ${db.toFixed(1)} °F (ASHRAE 91,5; tolerancia ±1,0)`)
  check(Math.abs(w - 74) <= 1.5, `Atlanta BH coincidente ≈ ${w.toFixed(1)} °F (ASHRAE 74; tolerancia ±1,5)`)
  check(Math.abs(rg - 16.7) <= 0.7, `Atlanta rango diario = ${rg.toFixed(1)} °F (ASHRAE 16,7; tolerancia ±0,7)`)

  // Método de nivel 2 (estaciones sin observaciones nocturnas): se borran de Atlanta las horas locales 0–5 y el resultado debe seguir cumpliendo.
  const sinNoche = all.filter((h) => ((Number(h.time.slice(11, 13)) + Math.round(-84.43 / 15)) % 24 + 24) % 24 >= 6)
  const g = designConditions(sinNoche, { expectedHours: YEARS.length * 8760, lonDeg: -84.43 })
  check(Math.abs(cToF(g.db1) - 91.5) <= 1.0, `Atlanta SIN horas nocturnas (ponderado): BS 1 % = ${cToF(g.db1).toFixed(1)} °F (ASHRAE 91,5; tolerancia ±1,0)`)
  check((((d.dailyRangeC - g.dailyRangeC) * 9) / 5) >= -0.5 && (((d.dailyRangeC - g.dailyRangeC) * 9) / 5) <= 3.5, `Atlanta sin noche: rango ${((g.dailyRangeC * 9) / 5).toFixed(1)} °F (completo ${rg.toFixed(1)}; puede subestimar hasta 3,5 °F: conservador)`)

  // Cobertura diurna del 40 % (umbral mínimo del nivel 2): se descartan de forma determinista 3 de cada 5 horas del día, además de la noche.
  const poca = sinNoche.filter((_, i) => i % 5 >= 3)
  const p40 = designConditions(poca, { expectedHours: YEARS.length * 8760, lonDeg: -84.43 })
  check(Math.abs(cToF(p40.db1) - 91.5) <= 1.5, `Atlanta con 40 % de cobertura diurna y sin noche: BS 1 % = ${cToF(p40.db1).toFixed(1)} °F (ASHRAE 91,5; tolerancia ±1,5)`)
  if (process.argv.includes('--solo-temperatura')) { if (fails.length) process.exit(1); console.log('\n(solo temperatura) PASA'); return }

  for (const lat of [30, 35, 40]) {
    for (const [name, key] of [['E', 'E'], ['W', 'W'], ['S', 'S'], ['N', 'N']] as Array<[keyof typeof TABLA_10_ET, SurfaceKey]>) {
      const p = peakIrradiance(await pvgisHours(lat, -90, key), 7, 5)
      const ratio = p.Et / TABLA_10_ET[name][lat]
      if (name === 'N') console.log(`INFO Norte ${lat}°N: PVGIS/ASHRAE = ${ratio.toFixed(2)} (no exigido)`)
      else check(ratio >= 0.9 && ratio <= 1.1, `${name} ${lat}°N: PVGIS/ASHRAE = ${ratio.toFixed(2)} (exigido 0,90–1,10)`)
    }
  }
  if (fails.length) { console.error(`\n${fails.length} validación(es) fallaron`); process.exit(1) }
  console.log('\nTODAS LAS VALIDACIONES PASAN')
}
main().catch((e) => { console.error(e); process.exit(1) })
