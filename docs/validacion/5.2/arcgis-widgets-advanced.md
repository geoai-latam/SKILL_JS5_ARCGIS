# `arcgis-widgets-advanced` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Lo que enseñaba sigue valiendo en 5.2 (los 7 valores de 5.1 se repiten), pero la
5.2 mueve `arcgis-value-picker` a otro paquete, depreca los view models y trae opciones nuevas en el perfil de
elevación y el explorador de edificios. 10/10 comprobaciones en verde.

## Lo que estaba mal para 5.2

- Frontmatter, descripción y "Measured with 5.1.27" pasaron a 5.2.
- No había nada sobre el value picker ni los sliders de rango: en 5.1 `arcgis-value-picker` estaba en
  `@arcgis/map-components` (`@since 5.1`); en 5.2.12 esa carpeta ya no existe y el componente vive en
  `@arcgis/common-components`. Con pnpm ese paquete no se resuelve desde la app si no se instala (comprobado con
  `require.resolve` desde la raíz del repo: `MODULE_NOT_FOUND`).
- El pitfall del perfil decía que sin `ground` no hay perfil; en 5.2 también sirve un perfil `query` sobre una
  `ElevationLayer`.

## Lo que se añadió (5.2)

- Perfil `query` con `ElevationProfileLineQuery` sobre una `ElevationLayer` fuera del ground (pitfall 2 y snippet).
- `hide-chart-axis-labels`, `hide-chart-grid-lines`, `hide-level-heading` de `arcgis-building-explorer` (ejemplo 5),
  `show-scale-range-indicator` de `arcgis-slider-scale-range` (solo escenas).
- Tabla de reemplazos: `ValuePicker` → `arcgis-value-picker`, `HistogramRangeSlider` → `arcgis-slider-histogram-range`
  (ambos en common-components), `ScaleRangeSlider` → `arcgis-slider-scale-range`; view models deprecados en 5.2.
- Pitfall 4 extendido: importar el value picker desde map-components. Evals: 7 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-widgets-advanced.ts`, 10/10 en verde)

- Brújula con `position` 600×32 px (slot por defecto) frente a `slot` 32×32; siguió una rotación de 45°.
- `arcgis-print` listo en ~3 s sin URL ni key. Bookmarks en un mapa sin web map: 0.
- Daylight: 127 px en 2D, 335 px en 3D.
- Perfil sin ground: `progress` 0. Con `ground="world-elevation"`: máximo 3565 m. Perfil `query` sin ground: 3565 m.
  `statistics` en la línea: `undefined`.
- `hideChartAxisLabels` y `hideChartGridLines` quedan en `true`; `hide-level-heading` en `true` con 70 px de alto.

## No medido

- El efecto visual de las opciones `hide-*` sobre la gráfica y el filtro de niveles con una capa de edificios real.
- `arcgis-value-picker` y `arcgis-slider-histogram-range` en ejecución: common-components no se resuelve en el repo,
  y no se pueden instalar paquetes.
- `show-scale-range-indicator` (necesita una escena con una capa con rango de escala).

## Hallazgos para el inventario

- `arcgis-value-picker` y sus subcomponentes salieron de map-components en 5.2 (estaban en 5.1.27): un import de 5.1
  deja de resolver.
- Un perfil `query` sobre la misma `ElevationLayer` da el mismo máximo que el ground (3565 m).

## Verificación

`check-code-blocks`: 19 bloques · 0 con errores · 0 con API deprecada (3 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
