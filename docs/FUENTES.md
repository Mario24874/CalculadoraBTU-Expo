# Fuentes verificadas (27-nov-2026)

Toda cifra de la app sale de una de estas fuentes, leída en su página oficial el 27-nov-2026. Lo que no tiene fuente no se afirma.

## Cálculo de capacidad
- **ENERGY STAR, Room Air Conditioners** — tabla «Area To Be Cooled (square feet)» → «Capacity Needed (BTUs per hour)», calculada con techo de 8 pies, y la sección «Adjust as necessary»: muy sombreado −10 %, muy soleado +10 %, más de 2 personas +600 BTU/h por cada adicional, cocina +4 000 BTU/h. Sobredimensionar «cuesta más, gasta energía y no enfría mejor». https://www.energystar.gov/products/room_air_conditioners (sin fecha de edición; «Current Specification Effective Date: October 30, 2023»).
- **ENERGY STAR, Ductless Heating & Cooling** — «A system that is either too large or too small for its intended space will struggle…»; el contratista debe verificar el tamaño con «Manual J». https://www.energystar.gov/products/ductless_heating_cooling

## Tamaños comerciales de split de pared (BTU/h)
- **LG**, folleto oficial de ductless (oct-2023): «Available in capacities from 9,000 to 36,000 Btu/h, LG's standard wall-mounted units…». https://images.b2bmkt.lge.com/Web/LGElectronics/%7Bb763f0f0-3675-4aa4-a545-81aae2159efc%7D_PB_Homeowner_Comfort_Solutions_10_23.pdf
- **Fujitsu General / AIRSTAGE**, Altair 700 («Size (kBTU/h): 9, 12») y Altair 300 («208-230V Size (kBTU/h): 9, 12, 15, 18, 24», con modelos de 9, 12, 18 y 24). https://www.airstagehvac.com/products/split/wall/r32/kmas1/ · https://www.airstagehvac.com/products/split/wall/r32/knas1/
- Resultado: 9 000, 12 000, 18 000, 24 000 y 36 000. **15 000 no se incluye** (solo aparece en la lista de un fabricante, sin modelo).

## Mantenimiento
- **DOE Energy Saver**: filtros cada 1–2 meses en temporada (más seguido con polvo, mascotas o uso continuo), revisar la bobina del evaporador cada año, limpiar drenajes; filtros limpios pueden bajar el consumo 5–15 % (Home Cooling 101). https://www.energy.gov/energysaver/air-conditioner-maintenance · https://www.energy.gov/sites/prod/files/HomeCooling101-final.pdf
- **ENERGY STAR**, lista de mantenimiento: bobinas sucias → el equipo trabaja más y dura menos. https://www.energystar.gov/saveathome/heating-cooling/maintenance-checklist
- **Carrier** (fabricante, no DOE): filtro cada 30–90 días, limpieza profunda anual, servicio profesional en primavera.

## Clima local opcional
- **Open-Meteo**: API gratuita solo para uso no comercial, límites por IP (600/min, 5 000/h, 10 000/día), datos CC BY 4.0 con el enlace «Weather data by Open-Meteo.com». https://open-meteo.com/en/terms · /pricing · /licence. **Apagado por defecto.**

## SIN fuente verificada (no se afirma nada)
- Factores numéricos por clima, altitud o techo alto (ENERGY STAR no los da; el techo alto solo avisa).
- Inversor vs. no inversor: ni el DOE (la página `…/ductless-mini-split-heat-pumps` da 404) ni ENERGY STAR (la página no menciona inversor ni velocidad variable) lo respaldan.
- Páginas que no dieron capacidades: Daikin y Carrier (modelos sin BTU/h), LG US (404), LG Colombia (por categorías), Midea (no abrió).
