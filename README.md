# Calculadora BTU

Calcula la capacidad de aire acondicionado (BTU/h) que necesita **un cuarto**, con la tabla oficial de ENERGY STAR y sus ajustes, y explica cómo mantener y usar el equipo, citando la fuente de cada recomendación. Android (APK) y web. ES/EN, metros/pies. Hecha por Mario Moreno.

- Web: https://calculator-btu-expo.netlify.app
- Fuentes de cada cifra y consejo: `docs/FUENTES.md` (y la pantalla «Fuentes» de la app). Lo que no tiene fuente verificada no se afirma.

## Cómo calcula (`src/lib/btu.ts`)
1. Área = largo × ancho (m² → pies²). La tabla de ENERGY STAR da la capacidad base (5.000 a 34.000 BTU/h; el límite superior de cada fila es exclusivo). Fuera de tabla: <100 pies² usa 5.000 con aviso; ≥2.500 pies² no da cifra.
2. Ajustes (primero el porcentaje, luego se suma): muy soleado +10 %, muy sombreado −10 %, +600 por cada persona a partir de la 3.ª, cocina +4.000.
3. Techo de más de 2,44 m (8 pies): solo avisa (ENERGY STAR no da ajuste numérico). Sin factores por clima ni altitud: no hay fuente.
4. Equipo común cercano (`src/lib/equipment.ts`): 9.000, 12.000, 18.000, 24.000, 36.000 BTU/h (LG y Fujitsu General/AIRSTAGE).

La fórmula anterior (`volumen × ΔT × 0,04`) daba ~32.000 BTU/h para un cuarto de 22 m² (~6.000 según la tabla) y se reemplazó.

## Desarrollo
```bash
npx --yes yarn@1.22.22 install --frozen-lockfile      # no hay yarn global en el VPS
npx vitest run                                         # 74 pruebas (cálculo, formularios, formato, i18n, guía/fuentes)
npx tsc --noEmit
npx --yes yarn@1.22.22 build:web && node scripts/ui-check.mjs      # recorrido en Chromium real (39 comprobaciones)
UI_URL=https://calculator-btu-expo.netlify.app node scripts/ui-check.mjs   # contra el sitio publicado
```
APK: ver `docs/BUILD-ANDROID.md`. Web: Netlify se reconstruye solo al subir a `main` (`netlify.toml`).

## Estructura
`app/` pantallas (expo-router: portada, calculadora de 3 pasos, guía, fuentes) · `src/lib/` lógica pura y probada · `src/content/` guía y fuentes (cada recomendación exige fuente; lo sin fuente va marcado) · `src/components/` · `assets/src/logo.svg` y `scripts/make-assets.mjs` (marca) · `scripts/ui-check.mjs`.

## Límites conocidos
Es una estimación para un cuarto, no un cálculo de carga (Manual J). Altitud, corrosión costera y guardado fuera de temporada: sin fuente verificada. La guía cita un documento del DOE de 2014 y lo avisa.
