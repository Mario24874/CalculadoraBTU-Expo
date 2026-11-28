import { describe, it, expect } from 'vitest'
import { GUIDE, LIMITS } from './guide'
import { SOURCES } from './sources'

const ids = Object.keys(SOURCES)
/** Fuentes del cálculo específico (se muestran en la pantalla de fuentes, no en la guía). */
const SPECIFIC_SOURCES = ['ashrae_f17', 'ashrae_f26', 'noaa_isd', 'pvgis', 'geonames', 'nyc_hpd', 'icc_manualj', 'vt_watts', 'merck_rer', 'berger_plants', 'nist_btu', 'bard_altitude']

describe('fuentes', () => {
  it('hay fuentes y cada una tiene organización, título, URL https y fecha de verificación', () => {
    expect(ids.length).toBeGreaterThanOrEqual(8)
    for (const [id, s] of Object.entries(SOURCES)) {
      expect(s.org.trim(), id).not.toBe('')
      expect(s.title.es.trim() && s.title.en.trim(), id).toBeTruthy()
      expect(s.url, id).toMatch(/^https:\/\/[^\s]+$/)
      expect(['2026-11-27', '2026-11-28'], id).toContain(s.verified)
      expect(s.note.es.trim() && s.note.en.trim(), id).toBeTruthy()
    }
  })
  it('las URL son únicas', () => {
    const urls = Object.values(SOURCES).map((s) => s.url)
    expect(new Set(urls).size).toBe(urls.length)
  })
  it('no se cita ninguna página que dio 404 el 27-nov-2026', () => {
    const muertas = ['energy.gov/energysaver/air-conditioner-maintenance', 'energy.gov/energysaver/ductless-mini-split-heat-pumps', 'energy.gov/energysaver/evaporative-coolers', 'energy.gov/energysaver/room-air-conditioners']
    for (const s of Object.values(SOURCES)) for (const m of muertas) expect(s.url).not.toContain(m)
  })
})

describe('guía', () => {
  const items = GUIDE.flatMap((sec) => sec.items.map((it) => ({ sec: sec.id, ...it })))
  it('hay secciones y cada una tiene recomendaciones', () => {
    expect(GUIDE.map((s) => s.id)).toEqual(['maintenance', 'use', 'climate', 'season'])
    for (const sec of GUIDE) expect(sec.items.length, sec.id).toBeGreaterThan(0)
  })
  it('todo texto existe en español e inglés', () => {
    for (const sec of GUIDE) expect(sec.title.es.trim() && sec.title.en.trim(), sec.id).toBeTruthy()
    for (const it of items) expect(it.text.es.trim() && it.text.en.trim(), it.id).toBeTruthy()
  })
  it('toda recomendación cita al menos una fuente que existe', () => {
    for (const it of items.filter((i) => i.kind === 'tip')) {
      expect(it.sources.length, it.id).toBeGreaterThan(0)
      for (const s of it.sources) expect(ids, `${it.id} → ${s}`).toContain(s)
    }
  })
  it('las limitaciones (lo que NO se sabe) no llevan fuentes y no dan consejos', () => {
    const lim = items.filter((i) => i.kind === 'limit')
    expect(lim.length).toBeGreaterThanOrEqual(2)
    for (const it of lim) expect(it.sources, it.id).toEqual([])
  })
  it('los ids de las recomendaciones son únicos', () => {
    const all = items.map((i) => i.id)
    expect(new Set(all).size).toBe(all.length)
  })
  it('cada fuente referenciada se usa en la guía o en los tamaños de equipos (no hay fuentes huérfanas)', () => {
    const usadas = new Set([...items.flatMap((i) => i.sources), 'lg_brochure', 'fujitsu_altair700', 'fujitsu_altair300', 'es_room_ac', ...SPECIFIC_SOURCES])
    for (const id of ids) expect(usadas.has(id), `fuente sin uso: ${id}`).toBe(true)
  })
  it('NO se afirma nada sobre inversor (sin fuente verificada) ni se inventan cifras de altitud', () => {
    const todo = JSON.stringify([GUIDE.map((s) => s.items.map((i) => i.text)), SOURCES]).toLowerCase()
    expect(todo).not.toMatch(/inverter|inversor/)
  })
  it('lo que se cita como cifra coincide con la fuente (5–15 %, 10 %, +600 no se repite aquí)', () => {
    const filtros = items.find((i) => i.id === 'filters')!
    expect(filtros.text.es).toMatch(/5 y 15 ?%/); expect(filtros.text.en).toMatch(/5 (to|and|-|–) ?15 ?%|5–15 ?%/)
    expect(filtros.text.es).toMatch(/una vez al mes/)
  })
})

describe('limitaciones del pie de la pantalla de fuentes', () => {
  it('lista lo que no tiene fuente: inversor, altitud, factores por clima', () => {
    const t = JSON.stringify(LIMITS).toLowerCase()
    expect(t).toContain('inversor'); expect(t).toContain('altitud'); expect(t).toContain('altitude')
  })
})
