// Fuentes de la app. Cada una se leyó en su página/documento oficial el 27 o el 28-nov-2026 (ver docs/FUENTES.md).
export interface Bilingual { es: string; en: string }
export interface Source { org: string; title: Bilingual; url: string; verified: '2026-11-27' | '2026-11-28'; note: Bilingual }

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
  ashrae_f17: {
    org: 'ASHRAE',
    title: { es: 'Handbook—Fundamentals, cap. 17: cálculo de cargas residenciales de refrigeración y calefacción (método RLF)', en: 'Handbook—Fundamentals, ch. 17: residential cooling and heating load calculations (RLF method)' },
    url: 'https://handbook.ashrae.org/Handbooks/F17/IP/f17_ch17/f17_ch17_ip.aspx', verified: '2026-11-28',
    note: { es: 'Método y ejemplo resuelto (casa de Atlanta) con los que se validó el cálculo: 14.476 frente a 14.453 Btu/h (+0,16 %). La página no imprime la edición.', en: 'Method and worked example (Atlanta house) used to validate the calculation: 14,476 vs 14,453 Btu/h (+0.16 %). The page does not print the edition.' },
  },
  ashrae_f26: {
    org: 'ASHRAE',
    title: { es: 'Handbook—Fundamentals, cap. 26: control de calor, aire y humedad en ensambles (propiedades de materiales)', en: 'Handbook—Fundamentals, ch. 26: heat, air and moisture control in building assemblies (material properties)' },
    url: 'https://handbook.ashrae.org/Handbooks/F21/IP/f21_ch26/f21_ch26_ip.aspx', verified: '2026-11-28',
    note: { es: 'Resistencias térmicas de bloque, ladrillo, concreto, madera, fibrocemento, yeso y aislantes. Donde hay un rango se usó el extremo que da más carga.', en: 'Thermal resistances of block, brick, concrete, wood, fiber cement, gypsum and insulation. Where a range is given, the end that gives more load was used.' },
  },
  noaa_isd: {
    org: 'NOAA NCEI',
    title: { es: 'Integrated Surface Database (ISD): observaciones horarias de estaciones meteorológicas', en: 'Integrated Surface Database (ISD): hourly weather-station observations' },
    url: 'https://www.ncei.noaa.gov/products/land-based-station/integrated-surface-database', verified: '2026-11-28',
    note: { es: 'Temperaturas de diseño (superadas el 1 % de las horas) de 2016–2020. El registro abierto de AWS permite el uso con atribución; el readme de NCEI restringe la redistribución de datos fuera de EE. UU. (OMM, Res. 40): la app incluye solo cifras derivadas.', en: 'Design temperatures (exceeded 1 % of hours) from 2016–2020. The AWS open-data listing allows use with attribution; the NCEI readme restricts redistribution of non-U.S. data (WMO Res. 40): the app ships derived figures only.' },
  },
  pvgis: {
    org: 'PVGIS · Centro Común de Investigación, Comisión Europea',
    title: { es: 'PVGIS: radiación solar horaria sobre cualquier orientación', en: 'PVGIS: hourly solar radiation on any orientation' },
    url: 'https://re.jrc.ec.europa.eu/pvg_tools/en/', verified: '2026-11-28',
    note: { es: 'PVGIS © Comunidades Europeas, 2001–2026. Frente a la Tabla 10 de ASHRAE: este, oeste y sur entre +2 % y +9 %; norte +22 % a +36 % (se declara en el cálculo).', en: 'PVGIS © European Communities, 2001–2026. Versus ASHRAE Table 10: east, west and south +2 % to +9 %; north +22 % to +36 % (stated in the calculation).' },
  },
  geonames: {
    org: 'GeoNames',
    title: { es: 'Base geográfica de ciudades (cities15000)', en: 'Geographic city database (cities15000)' },
    url: 'https://www.geonames.org/', verified: '2026-11-28',
    note: { es: 'Licencia Creative Commons Atribución 4.0. Nombres, coordenadas y población de las ciudades de la lista.', en: 'Creative Commons Attribution 4.0 license. Names, coordinates and population of the listed cities.' },
  },
  nyc_hpd: {
    org: 'NYC HPD (gobierno de la ciudad de Nueva York)',
    title: { es: 'Equipment Right-Sizing Guidelines (guía para dimensionar equipos)', en: 'Equipment Right-Sizing Guidelines' },
    url: 'https://www.nyc.gov/assets/hpd/downloads/pdfs/services/equipment-right-sizing-guidelines.pdf', verified: '2026-11-28',
    note: { es: 'Fuente de la regla de espacios conectados: sin tabique completo se calculan como un solo espacio; y de no usar factores de seguridad sin fuente.', en: 'Source of the connected-spaces rule: without a full-height partition they are calculated as one space; and of using no safety factors without a source.' },
  },
  icc_manualj: {
    org: 'ICC (International Code Council)',
    title: { es: 'CodeNotes de Manual J: lista de verificación de cargas residenciales', en: 'Manual J CodeNotes: residential load verification checklist' },
    url: 'https://www.iccsafe.org/wp-content/uploads/17-14144_PMG_CodeNotes_Manual_J_FINAL_HIRES_noCrops.pdf', verified: '2026-11-28',
    note: { es: 'De aquí salen 230 BTU/h sensibles y 200 latentes por persona y 1.200 BTU/h por aparatos de cocina. Es una lista de comprobación del ICC, no el texto de Manual J.', en: 'Source of 230 Btu/h sensible and 200 latent per person and 1,200 Btu/h for kitchen appliances. It is an ICC checklist, not the Manual J text.' },
  },
  vt_watts: {
    org: 'Virginia Cooperative Extension (Virginia Tech)',
    title: { es: 'Estimating Appliance and Home Electronic Energy Use (BSE-301, 2020)', en: 'Estimating Appliance and Home Electronic Energy Use (BSE-301, 2020)' },
    url: 'https://pubs.ext.vt.edu/2901/2901-9014.html', verified: '2026-11-28',
    note: { es: 'Vatios de placa de portátil (50), TV de pantalla plana (120), CPU (120) y monitor (150). Son vatios de placa, no consumo típico.', en: 'Nameplate watts of laptop (50), flat-screen TV (120), CPU (120) and monitor (150). These are nameplate watts, not typical use.' },
  },
  merck_rer: {
    org: 'Merck Veterinary Manual',
    title: { es: 'Requerimientos nutricionales de animales pequeños (energía en reposo, RER)', en: 'Nutritional requirements of small animals (resting energy requirement, RER)' },
    url: 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-small-animals/nutritional-requirements-of-small-animals', verified: '2026-11-28',
    note: { es: 'RER = 70 × peso(kg)^0,75 kcal/día. Que el calor emitido sea igual a la energía metabolizada es una inferencia de ingeniería; la fracción latente de perros y gatos no está documentada.', en: 'RER = 70 × weight(kg)^0.75 kcal/day. That heat output equals metabolized energy is an engineering inference; the latent fraction of dogs and cats is not documented.' },
  },
  berger_plants: {
    org: 'Berger, Essah y Blanusa (2024), Universidad de Reading',
    title: { es: 'El impacto de las plantas en la humedad de oficinas con ventilación natural', en: 'The impact of plants on the humidity of naturally-ventilated office indoor environments' },
    url: 'https://centaur.reading.ac.uk/115288/', verified: '2026-11-28',
    note: { es: 'Entre 35 g (invierno) y 58 g (verano) de agua por planta y día; sin efecto de enfriamiento medible. La conversión a BTU/h es cálculo propio.', en: 'Between 35 g (winter) and 58 g (summer) of water per plant per day; no measurable cooling effect. The conversion to Btu/h is our own calculation.' },
  },
  nist_btu: {
    org: 'NIST',
    title: { es: 'Guía del SI, Apéndice B: factores de conversión (Btu por hora a vatios)', en: 'SI guide, Appendix B: conversion factors (Btu per hour to watts)' },
    url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors', verified: '2026-11-28',
    note: { es: '1 W = 3,41214 BTU/h: toda la potencia eléctrica que se consume dentro del cuarto termina como calor en él.', en: '1 W = 3.41214 Btu/h: all electrical power consumed inside the room ends up as heat in it.' },
  },
  bard_altitude: {
    org: 'Bard Manufacturing',
    title: { es: 'F1993: ajuste del rendimiento de la unidad según la altitud', en: 'F1993: altitude unit performance adjustment' },
    url: 'https://docs.bardwallmount.com/digcat/S3364_TechDoc_CD/TechDoc-PDF/F1993.pdf', verified: '2026-11-28',
    note: { es: 'Fabricante (2017). Factor de capacidad total de 1 al nivel del mar a 0,93 a 8.000 ft; el propio fabricante lo presenta como una guía.', en: 'Manufacturer (2017). Total capacity factor from 1 at sea level to 0.93 at 8,000 ft; the maker itself presents it as a guide.' },
  },
}
