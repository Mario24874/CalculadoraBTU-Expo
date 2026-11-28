/**
 * Paso 2 de D12: elige las ciudades de la lista sin conexión y les asigna estaciones candidatas de NOAA ISD.
 * Uso: npx tsx scripts/climate/select-cities.ts   (necesita .cache/climate/, ver fetch-inputs.sh)
 * Ciudades: GeoNames cities15000 (CC BY 4.0), las más pobladas de cada país según CUOTAS. Estaciones: ISD con datos 2016–2020 completos de rango.
 */
import { readFileSync, writeFileSync } from 'node:fs'

/** Cuota de ciudades por país (Latinoamérica + España). */
const CUOTAS: Record<string, number> = {
  MX: 20, ES: 20, CO: 10, VE: 14, AR: 10, PE: 8, BR: 8, CL: 7, EC: 6, GT: 4, CU: 4, BO: 4, DO: 4,
  HN: 3, PY: 3, NI: 3, CR: 3, PA: 3, SV: 2, UY: 2, PR: 2,
}
const MAX_KM = 60
const MAX_DELTA_ELEV_M = 200

export interface City { id: number; name: string; country: string; lat: number; lon: number; elevM: number; /** Altitud declarada en GeoNames (puede faltar); la estación vale si CUALQUIERA de las dos altitudes está a ≤ 200 m. */ elevDeclared: number | null; pop: number }
export interface Station { id: string; icao: string; name: string; lat: number; lon: number; elevM: number }

function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371, rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

export function readCities(path: string): City[] {
  const out: City[] = []
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const f = line.split('\t')
    if (f.length < 18) continue
    // GeoNames usa -9999 como «sin dato» en la altitud: se prefiere el modelo digital de elevación (columna dem) y luego la altitud declarada.
    const valid = (x: number) => Number.isFinite(x) && x > -500
    const dem = Number(f[16]), declared = Number(f[15])
    // 0 es el valor por defecto de GeoNames cuando falta la altitud declarada: se trata como dato ausente.
    const elev = valid(dem) ? dem : valid(declared) && declared !== 0 ? declared : 0
    out.push({ id: Number(f[0]), name: f[1], country: f[8], lat: Number(f[4]), lon: Number(f[5]), elevM: elev, elevDeclared: valid(declared) && declared !== 0 ? declared : null, pop: Number(f[14]) })
  }
  return out
}

export function readStations(path: string): Station[] {
  const out: Station[] = []
  const lines = readFileSync(path, 'utf8').split('\n').slice(1)
  for (const line of lines) {
    const f = line.match(/"([^"]*)"/g)?.map((s) => s.slice(1, -1))
    if (!f || f.length < 11) continue
    const [usaf, wban, name, , , icao, lat, lon, elev, begin, end] = f
    if (begin > '20160101' || end < '20201231') continue
    const la = Number(lat), lo = Number(lon), el = Number(elev)
    if (!Number.isFinite(la) || !Number.isFinite(lo) || !Number.isFinite(el) || (la === 0 && lo === 0)) continue
    out.push({ id: `${usaf}${wban}`, icao, name, lat: la, lon: lo, elevM: el })
  }
  return out
}

export function candidates(city: City, stations: Station[], n = 3): Array<Station & { km: number; dElev: number }> {
  return stations
    .map((s) => ({ ...s, km: haversineKm(city, s), dElev: Math.min(Math.abs(s.elevM - city.elevM), city.elevDeclared === null ? Infinity : Math.abs(s.elevM - city.elevDeclared)) }))
    .filter((s) => s.km <= MAX_KM && s.dElev <= MAX_DELTA_ELEV_M)
    .sort((a, b) => a.km - b.km)
    .slice(0, n)
}

if (process.argv[1]?.endsWith('select-cities.ts')) {
  const cities = readCities('.cache/climate/cities15000.txt')
  const stations = readStations('.cache/climate/isd-history.csv')
  const chosen: City[] = []
  for (const [cc, n] of Object.entries(CUOTAS))
    chosen.push(...cities.filter((c) => c.country === cc).sort((a, b) => b.pop - a.pop).slice(0, n))
  const result = chosen.map((c) => ({ ...c, candidates: candidates(c, stations) }))
  const con = result.filter((r) => r.candidates.length > 0)
  writeFileSync('.cache/climate/selected.json', JSON.stringify(result, null, 1))
  console.log(`ciudades elegidas: ${result.length} · con estación candidata (≤${MAX_KM} km, ≤${MAX_DELTA_ELEV_M} m de diferencia de altitud): ${con.length}`)
  const porPais: Record<string, [number, number]> = {}
  for (const r of result) { const p = (porPais[r.country] ??= [0, 0]); p[0]++; if (r.candidates.length) p[1]++ }
  console.log(Object.entries(porPais).map(([k, [a, b]]) => `${k} ${b}/${a}`).join(' · '))
  console.log('sin estación:', result.filter((r) => !r.candidates.length).map((r) => `${r.name} (${r.country})`).join(', '))
}
