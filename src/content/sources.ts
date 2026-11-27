// Fuentes de la app. Cada una se leyó en su página/documento oficial el 27-nov-2026 (ver docs/FUENTES.md).
export interface Bilingual { es: string; en: string }
export interface Source { org: string; title: Bilingual; url: string; verified: '2026-11-27'; note: Bilingual }

export const SOURCES: Record<string, Source> = {
  es_room_ac: {
    org: 'ENERGY STAR',
    title: { es: 'Aires acondicionados de ventana/cuarto: tabla de capacidad y ajustes', en: 'Room air conditioners: capacity chart and adjustments' },
    url: 'https://www.energystar.gov/products/room_air_conditioners', verified: '2026-11-27',
    note: { es: 'Sin fecha de edición en la página; especificación vigente desde el 30-oct-2023.', en: 'No edit date on the page; specification effective since 30 Oct 2023.' },
  },
  es_ductless: {
    org: 'ENERGY STAR',
    title: { es: 'Calefacción y refrigeración sin ductos (minisplit): tamaño adecuado', en: 'Ductless heating & cooling (mini split): proper sizing' },
    url: 'https://www.energystar.gov/products/ductless_heating_cooling', verified: '2026-11-27',
    note: { es: 'Sin fecha de edición en la página.', en: 'No edit date on the page.' },
  },
  es_maint: {
    org: 'ENERGY STAR',
    title: { es: 'Lista de mantenimiento', en: 'Maintenance checklist' },
    url: 'https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist', verified: '2026-11-27',
    note: { es: 'Sin fecha de edición. Varios puntos hablan de equipos centrales.', en: 'No edit date. Several points refer to central systems.' },
  },
  doe_hc101: {
    org: 'U.S. Department of Energy',
    title: { es: 'Energy Saver 101: todo sobre el enfriamiento del hogar (PDF)', en: 'Energy Saver 101: everything you need to know about home cooling (PDF)' },
    url: 'https://www.energy.gov/sites/prod/files/HomeCooling101-final.pdf', verified: '2026-11-27',
    note: { es: 'Documento de 2014 (PDF creado el 13-jun-2014): las cifras son de esa fecha. Las páginas web del DOE sobre estos temas ya no existen en esas direcciones.', en: 'A 2014 document (PDF created 13 Jun 2014): figures date from then. The DOE web pages on these topics no longer exist at those addresses.' },
  },
  carrier_faq: {
    org: 'Carrier',
    title: { es: 'Preguntas frecuentes del propietario', en: 'Homeowner FAQs' },
    url: 'https://www.carrier.com/residential/en/us/homeowner-resources/faqs/', verified: '2026-11-27',
    note: { es: 'Fabricante; sin fecha en la página.', en: 'Manufacturer; no date on the page.' },
  },
  trane_coils: {
    org: 'Trane',
    title: { es: 'Mantenimiento de las bobinas del aire acondicionado', en: 'AC coil maintenance' },
    url: 'https://www.trane.com/residential/en/resources/maintenance-tips/coils/', verified: '2026-11-27',
    note: { es: 'Fabricante; sin fecha en la página.', en: 'Manufacturer; no date on the page.' },
  },
  lg_brochure: {
    org: 'LG',
    title: { es: 'Folleto de sistemas sin ductos: tamaños de las unidades de pared', en: 'Ductless systems brochure: wall-mounted unit sizes' },
    url: 'https://images.b2bmkt.lge.com/Web/LGElectronics/%7Bb763f0f0-3675-4aa4-a545-81aae2159efc%7D_PB_Homeowner_Comfort_Solutions_10_23.pdf', verified: '2026-11-27',
    note: { es: 'Fabricante; folleto de oct-2023 (9.000 a 36.000 BTU/h).', en: 'Manufacturer; Oct 2023 brochure (9,000 to 36,000 BTU/h).' },
  },
  fujitsu_altair700: {
    org: 'Fujitsu General / AIRSTAGE',
    title: { es: 'Altair 700: unidades de pared de 9 y 12 mil BTU/h', en: 'Altair 700: 9 and 12 kBTU/h wall units' },
    url: 'https://www.airstagehvac.com/products/split/wall/r32/kmas1/', verified: '2026-11-27',
    note: { es: 'Fabricante; sin fecha en la página.', en: 'Manufacturer; no date on the page.' },
  },
  fujitsu_altair300: {
    org: 'Fujitsu General / AIRSTAGE',
    title: { es: 'Altair 300: unidades de pared de 9 a 24 mil BTU/h (la lista de tamaños incluye 15)', en: 'Altair 300: 9 to 24 kBTU/h wall units (the size list includes 15)' },
    url: 'https://www.airstagehvac.com/products/split/wall/r32/knas1/', verified: '2026-11-27',
    note: { es: 'Fabricante; sin fecha en la página.', en: 'Manufacturer; no date on the page.' },
  },
}
