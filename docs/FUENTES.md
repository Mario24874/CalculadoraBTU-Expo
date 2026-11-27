# Fuentes verificadas (27-nov-2026)

Toda cifra de la app sale de una de estas fuentes, leída en su página oficial el 27-nov-2026. Lo que no tiene fuente no se afirma.

## Cálculo de capacidad
- **ENERGY STAR, Room Air Conditioners** — tabla «Area To Be Cooled (square feet)» → «Capacity Needed (BTUs per hour)», calculada con techo de 8 pies, y la sección «Adjust as necessary»: muy sombreado −10 %, muy soleado +10 %, más de 2 personas +600 BTU/h por cada adicional, cocina +4 000 BTU/h. Sobredimensionar «cuesta más, gasta energía y no enfría mejor». https://www.energystar.gov/products/room_air_conditioners (sin fecha de edición; «Current Specification Effective Date: October 30, 2023»).
- **ENERGY STAR, Ductless Heating & Cooling** — «A system that is either too large or too small for its intended space will struggle…»; el contratista debe verificar el tamaño con «Manual J». https://www.energystar.gov/products/ductless_heating_cooling

## Tamaños comerciales de split de pared (BTU/h)
- **LG**, folleto oficial de ductless (oct-2023): «Available in capacities from 9,000 to 36,000 Btu/h, LG's standard wall-mounted units…». https://images.b2bmkt.lge.com/Web/LGElectronics/%7Bb763f0f0-3675-4aa4-a545-81aae2159efc%7D_PB_Homeowner_Comfort_Solutions_10_23.pdf
- **Fujitsu General / AIRSTAGE**, Altair 700 («Size (kBTU/h): 9, 12») y Altair 300 («208-230V Size (kBTU/h): 9, 12, 15, 18, 24», con modelos de 9, 12, 18 y 24). https://www.airstagehvac.com/products/split/wall/r32/kmas1/ · https://www.airstagehvac.com/products/split/wall/r32/knas1/
- **ENERGY STAR, tabla de aires de cuarto**: capacidades de 5.000 y 30.000 BTU/h (y 6.000, 7.000, 8.000, 9.000, 10.000, 12.000, 14.000, 18.000, 21.000, 23.000, 24.000, 34.000).
- Lista final (27-nov, **por indicación de Mario**): 5.000, 9.000, 12.000, 15.000, 18.000, 24.000, 30.000 y 36.000 BTU/h; se recomienda siempre el inmediato SUPERIOR al cálculo. 15.000 solo está respaldado por la lista de tamaños de Fujitsu General/AIRSTAGE (sin fila de modelo en las páginas leídas).

## Mantenimiento, uso y zona (guía de la app)
Leídos como TEXTO LITERAL el 27-nov-2026 (PDF descargado y extraído con `pdftotext`; páginas HTML descargadas y limpiadas). CORRECCIÓN: la versión anterior de este archivo citaba páginas `energy.gov/energysaver/...` que hoy dan **404** y un resumen de búsqueda que no era texto literal; se reemplazó por lo siguiente.
- **DOE, «Energy Saver 101: Everything You Need to Know About Home Cooling» (PDF de 1 página, creado el 13-jun-2014)** — filtros: «it can lower your air conditioner's energy consumption by 5-15 percent»; evaporador cada año; «fin comb» para aletas dobladas; limpiar hojas y suciedad del ventilador, compresor y condensador; alambre rígido en el drenaje; sellos de ventana; paneles de espuma (fuga de aire hasta 10 %); ventiladores («fans cool people, not rooms»); coberturas de ventana; extractor del baño y campana; aislar el ático; enfriador evaporativo para clima árido («only suitable for areas with low humidity», ~½ del costo de instalación y ~¼ de la energía de un central); ventilación natural en climas frescos; el A/C reduce la humedad. https://www.energy.gov/sites/prod/files/HomeCooling101-final.pdf — **documento de 2014: las cifras son de esa fecha.**
- **ENERGY STAR, Maintenance Checklist** (sin fecha): revisión anual por un contratista antes de la temporada («best to check the cooling system in the spring»); filtro «once a month» (habla de equipos centrales); bobinas sucias reducen la capacidad y acortan la vida; drenaje tapado → daños por agua y humedad; «airflow problems can reduce your system's efficiency by up to 15 percent». https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist
- **ENERGY STAR, Ductless Heating & Cooling**: tamaño demasiado grande o pequeño «will struggle»; «Manual J»; muchos minisplit certificados calefaccionan bien en climas fríos. https://www.energystar.gov/products/ductless_heating_cooling
- **Carrier, FAQ del propietario** (fabricante): el aire marino salado afecta la vida del equipo; herrumbre y corrosión = desgaste natural no cubierto por la garantía. https://www.carrier.com/residential/en/us/homeowner-resources/faqs/
- **Trane, mantenimiento de bobinas** (fabricante): la presión alta (hidrolavadora) daña las bobinas. https://www.trane.com/residential/en/resources/maintenance-tips/coils/

## Clima local opcional
- **Open-Meteo**: API gratuita solo para uso no comercial, límites por IP (600/min, 5 000/h, 10 000/día), datos CC BY 4.0 con el enlace «Weather data by Open-Meteo.com». https://open-meteo.com/en/terms · /pricing · /licence. **Apagado por defecto.**

## SIN fuente verificada (no se afirma nada)
- Altitud / nivel del mar, protección contra corrosión costera (recubrimientos, frecuencia de enjuague) y guardado fuera de temporada: no se encontró fuente oficial (Carrier, Trane, Lennox y Daikin leídos).
- Factores numéricos por clima, altitud o techo alto (ENERGY STAR no los da; el techo alto solo avisa).
- Inversor vs. no inversor: ni el DOE (la página `…/ductless-mini-split-heat-pumps` da 404) ni ENERGY STAR (la página no menciona inversor ni velocidad variable) lo respaldan.
- Páginas que no dieron capacidades: Daikin y Carrier (modelos sin BTU/h), LG US (404), LG Colombia (por categorías), Midea (no abrió).
