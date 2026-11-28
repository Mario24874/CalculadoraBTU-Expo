import type { Bilingual } from './sources'

// Guía de mantenimiento y uso. REGLA: toda recomendación (kind 'tip') cita al menos una fuente de sources.ts y dice solo lo que esa fuente dice.
// Lo que NO tiene fuente verificada va como 'limit' (sin consejo, sin fuentes). Nada sobre inversor ni cifras de altitud.
export interface GuideItem { id: string; kind: 'tip' | 'limit'; text: Bilingual; sources: string[] }
export interface GuideSection { id: 'maintenance' | 'use' | 'climate' | 'season'; title: Bilingual; items: GuideItem[] }

export const GUIDE: GuideSection[] = [
  {
    id: 'maintenance',
    title: { es: 'Mantenimiento', en: 'Maintenance' },
    items: [
      { id: 'filters', kind: 'tip', sources: ['es_maint', 'doe_hc101'], text: {
        es: 'Limpia o cambia los filtros con regularidad. ENERGY STAR indica revisar, limpiar o cambiar el filtro una vez al mes (su lista habla de equipos centrales; en un equipo de pared, sigue el manual del fabricante). El DOE señala que puede reducir el consumo de energía entre 5 y 15 %.',
        en: 'Clean or replace the filters regularly. ENERGY STAR says to inspect, clean or change the filter once a month (its list refers to central systems; for a wall unit, follow the manufacturer’s manual). The DOE says it can lower energy use by 5–15 %.' } },
      { id: 'coils', kind: 'tip', sources: ['doe_hc101', 'es_maint'], text: {
        es: 'Revisa la bobina del evaporador cada año y límpiala si hace falta. ENERGY STAR advierte que las bobinas sucias reducen la capacidad de enfriar, hacen que el equipo trabaje más tiempo, suben el gasto y acortan su vida. Si las aletas están dobladas, el DOE sugiere enderezarlas con un «peine de aletas».',
        en: 'Check the evaporator coil every year and clean it if needed. ENERGY STAR warns that dirty coils reduce cooling ability, make the unit run longer, raise energy costs and shorten its life. If the fins are bent, the DOE suggests straightening them with a “fin comb”.' } },
      { id: 'outdoor', kind: 'tip', sources: ['doe_hc101', 'trane_coils'], text: {
        es: 'En un equipo dividido (split), limpia hojas y suciedad del ventilador, el compresor y el condensador, y mantén limpia la parte exterior para que no se sobrecaliente (DOE). Trane advierte que la presión alta, como la de una hidrolavadora, daña las bobinas.',
        en: 'On a split system, clear leaves and debris from the fan, compressor and condenser, and keep the outdoor part clean so it does not overheat (DOE). Trane warns that high pressure, such as a power washer, damages the coils.' } },
      { id: 'drain', kind: 'tip', sources: ['doe_hc101', 'es_maint'], text: {
        es: 'De vez en cuando pasa un alambre rígido por los canales de drenaje para evitar obstrucciones (DOE). ENERGY STAR avisa de que un drenaje tapado puede causar daños por agua y afectar la humedad interior.',
        en: 'Occasionally pass a stiff wire through the drain channels to prevent clogs (DOE). ENERGY STAR notes that a plugged drain can cause water damage and affect indoor humidity.' } },
      { id: 'window', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'En un equipo de ventana, revisa los sellos para que no se escape el aire frío. El DOE señala que una instalación incorrecta puede aumentar las fugas de aire hasta un 10 % y sugiere paneles rígidos de espuma, sujetos con cinta, en lugar de los paneles de acordeón.',
        en: 'On a window unit, check the seals so cool air does not escape. The DOE notes that improper installation can increase air leakage by as much as 10 % and suggests rigid foam panels, secured with tape, instead of the accordion panels.' } },
      { id: 'pro', kind: 'tip', sources: ['es_maint', 'doe_hc101'], text: {
        es: 'Pide una revisión profesional anual antes de la temporada. ENERGY STAR recomienda revisar el sistema de enfriamiento en primavera, porque los técnicos se llenan cuando llegan el verano y el invierno. Si el equipo necesita más que el mantenimiento básico, contrata a un profesional certificado (DOE).',
        en: 'Get an annual professional check-up before the season. ENERGY STAR recommends checking the cooling system in spring, because technicians get busy once summer and winter arrive. If the unit needs more than basic maintenance, hire a certified professional (DOE).' } },
    ],
  },
  {
    id: 'use',
    title: { es: 'Uso eficiente', en: 'Efficient use' },
    items: [
      { id: 'fans', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'Usa ventiladores: el DOE indica que los de techo permiten subir el ajuste del termostato sin perder confort. Apágalos al salir del cuarto: enfrían a las personas, no a los cuartos.',
        en: 'Use fans: the DOE says ceiling fans let you raise the thermostat setting without losing comfort. Turn them off when you leave the room: fans cool people, not rooms.' } },
      { id: 'sun', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'Frena el calor del sol: el DOE recomienda coberturas de ventana que dejen pasar la luz natural y eviten la ganancia de calor solar.',
        en: 'Keep the sun’s heat out: the DOE recommends window coverings that let natural light in and prevent solar heat gain.' } },
      { id: 'heat', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'No generes calor de más: en días calurosos, el DOE sugiere cocinar en una parrilla exterior en lugar del horno, y usar el extractor del baño y la campana de la cocina, que ayudan a sacar calor y humedad.',
        en: 'Do not add extra heat: on hot days the DOE suggests an outdoor grill instead of the oven, and using the bathroom fan and the range hood, which help remove heat and humidity.' } },
      { id: 'envelope', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'Aísla el ático y las paredes, y sella grietas y aberturas para que no entre aire caliente (DOE).',
        en: 'Insulate the attic and walls, and seal cracks and openings so warm air does not leak in (DOE).' } },
      { id: 'size', kind: 'tip', sources: ['es_room_ac', 'es_ductless'], text: {
        es: 'No sobredimensiones el equipo. ENERGY STAR advierte que uno demasiado grande cuesta más, gasta energía y no enfría mejor; y que uno demasiado grande o demasiado pequeño tendrá dificultades para dar confort. Un técnico puede confirmar el tamaño con un cálculo de carga (Manual J).',
        en: 'Do not oversize the unit. ENERGY STAR warns that one that is too big costs more, wastes energy and does not cool better; and that one that is too large or too small will struggle to keep you comfortable. A technician can confirm the size with a load calculation (Manual J).' } },
    ],
  },
  {
    id: 'climate',
    title: { es: 'Según tu zona', en: 'By your area' },
    items: [
      { id: 'arid', kind: 'tip', sources: ['doe_hc101'], text: {
        es: 'Clima seco o árido: el DOE indica que un enfriador evaporativo («de pantano») puede ser una opción económica, con un costo de instalación cercano a la mitad y cerca de una cuarta parte de la energía de un aire central. Solo sirve en zonas de baja humedad y pide limpiarlo y drenarlo con regularidad.',
        en: 'Dry or arid climate: the DOE says an evaporative (“swamp”) cooler can be a cost-effective option, costing about half as much to install and using about a quarter of the energy of a central air conditioner. It only suits low-humidity areas and needs regular cleaning and draining.' } },
      { id: 'humid', kind: 'tip', sources: ['doe_hc101', 'es_room_ac'], text: {
        es: 'Clima húmedo o costero: con humedad excesiva al cuerpo le cuesta enfriarse por la transpiración, y parte de lo que hace sentir fresco a un aire acondicionado es quitar humedad del aire (DOE). Un equipo demasiado grande enfría el cuarto antes de quitar la humedad y puede dejarlo «húmedo y pegajoso» (ENERGY STAR).',
        en: 'Humid or coastal climate: with excess humidity the body struggles to cool itself by sweating, and part of what makes an air conditioner feel cooler is removing moisture from the air (DOE). An oversized unit cools the room before it removes the humidity and can leave it “damp and clammy” (ENERGY STAR).' } },
      { id: 'salt', kind: 'tip', sources: ['carrier_faq', 'doe_hc101'], text: {
        es: 'Costa y aire salino: Carrier cita el aire marino salado entre lo que afecta la vida del equipo y aclara que la herrumbre y la corrosión se consideran desgaste natural que su garantía no cubre. Revisa las condiciones de tu garantía y mantén limpia la parte exterior (DOE).',
        en: 'Coast and salty air: Carrier lists salty sea air among the things that affect the unit’s life and states that rust and corrosion are considered natural wear and tear not covered by its warranty. Check your warranty terms and keep the outdoor part clean (DOE).' } },
      { id: 'cool', kind: 'tip', sources: ['doe_hc101', 'es_ductless'], text: {
        es: 'Montaña o clima fresco: el DOE dice que la ventilación es la forma más económica y eficiente de enfriar una casa, y que en climas más frescos conviene aprovechar el viento; abrir ventanas para crear una corriente cruzada es la estrategia más simple. ENERGY STAR indica que muchos minisplit certificados calefaccionan bien incluso en climas muy fríos.',
        en: 'Mountain or cool climate: the DOE says ventilation is the least expensive and most energy-efficient way to cool a home, and that in cooler climates you can take advantage of the wind; opening windows to create a cross breeze is the simplest strategy. ENERGY STAR says many certified mini splits heat well even in the coldest climates.' } },
      { id: 'altitude', kind: 'limit', sources: [], text: {
        es: 'Altitud (y nivel del mar): no hay una fuente verificada sobre cuánto cambia la capacidad de un aire acondicionado con la altura, así que el cálculo básico no aplica ningún ajuste. El cálculo específico sí aplica el factor de capacidad por altitud de un fabricante (Bard), que él mismo presenta como una guía. Consulta la ficha técnica de tu equipo o a un técnico.',
        en: 'Altitude (and sea level): there is no verified source on how much an air conditioner’s capacity changes with elevation, so the basic calculation applies no adjustment. The specific calculation does apply one manufacturer’s altitude capacity factor (Bard), which the maker itself presents as a guide. Check your unit’s data sheet or ask a technician.' } },
    ],
  },
  {
    id: 'season',
    title: { es: 'Según la estación', en: 'By season' },
    items: [
      { id: 'spring', kind: 'tip', sources: ['es_maint', 'doe_hc101'], text: {
        es: 'Antes del calor (primavera): programa la revisión del sistema de enfriamiento (ENERGY STAR) y deja listos el filtro, la bobina, el drenaje y la parte exterior (DOE).',
        en: 'Before the heat (spring): schedule the cooling-system check-up (ENERGY STAR) and get the filter, coil, drain and outdoor part ready (DOE).' } },
      { id: 'hot', kind: 'tip', sources: ['es_maint', 'doe_hc101'], text: {
        es: 'En temporada de calor: revisa el filtro cada mes (ENERGY STAR), usa ventiladores y coberturas de ventana (DOE) y ventila de forma natural cuando el clima lo permita (DOE).',
        en: 'During the hot season: check the filter every month (ENERGY STAR), use fans and window coverings (DOE) and ventilate naturally when the weather allows (DOE).' } },
      { id: 'offseason', kind: 'limit', sources: [], text: {
        es: 'Fuera de temporada: no hay una fuente verificada aquí sobre cómo guardar o proteger el equipo; sigue el manual del fabricante.',
        en: 'Off season: there is no verified source here on how to store or protect the unit; follow the manufacturer’s manual.' } },
    ],
  },
]

/** Lo que la app NO afirma por falta de fuente verificada (se muestra al pie de la pantalla de fuentes). */
export const LIMITS: Bilingual[] = [
  { es: 'Inversor frente a no inversor: ni el DOE ni ENERGY STAR (en las páginas leídas) lo respaldan, así que no se afirma nada.', en: 'Inverter vs. non-inverter: neither the DOE nor ENERGY STAR (in the pages read) supports it, so nothing is claimed.' },
  { es: 'Factores numéricos por clima, altitud o techo alto: ENERGY STAR no los da. El techo alto solo avisa; el cálculo básico no ajusta la altitud.', en: 'Numeric factors for climate, altitude or tall ceilings: ENERGY STAR gives none. A tall ceiling only warns; altitude is not adjusted.' },
  { es: 'Tamaño de 15.000 BTU/h: sale de la lista de tamaños de un solo fabricante (Fujitsu General/AIRSTAGE), sin fila de modelo en las páginas leídas; 5.000 y 30.000 salen de la tabla de ENERGY STAR. Se incluyen por indicación del propietario de la app.', en: '15,000 BTU/h size: it comes from a single manufacturer’s size list (Fujitsu General/AIRSTAGE), with no model row on the pages read; 5,000 and 30,000 come from the ENERGY STAR chart. They are included at the app owner’s direction.' },
  { es: 'Qué hacer con el equipo fuera de temporada y protección contra corrosión costera: sin fuente verificada.', en: 'What to do with the unit off season and coastal-corrosion protection: no verified source.' },
]
