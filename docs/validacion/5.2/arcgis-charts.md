# `arcgis-charts` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. El código de 5.1 (`createModel` + `model`) sigue siendo el correcto y compila.
Lo que cambió: el pin de Calcite que la skill imponía ya no hace falta (medido), 5.2 deprecó muchos nombres de
charts que van en HTML y prosa (el verificador de tipos no los ve), y 5.2 trae la carga del chart guardado en el web
map, que tiene dos fallas silenciosas.

## Lo que estaba mal para 5.2

- Concepto 4 y Pitfall 3 obligaban a fijar Calcite en `~5.1.2`. Con 5.2 ese pin es el error: charts 5.2.12 con
  Calcite 5.1 sería mezclar menores. Re-medido con Calcite 5.2.2: dibuja sin error de color. Se reemplazó por "Calcite
  en la misma menor del SDK" y el Pitfall 3 pasó a ser el de `map-layer-id`/`chart-index`.
- `AGENTS.md` mandaba esperar `arcgisDataProcessComplete` y no nombraba `arcgisRenderingComplete`; el viejo
  `arcgisUpdateComplete` está deprecado y en 5.2.12 no se dispara.
- CDN 5.1 → 5.2; "Measured with 5.1.27" → 5.2.12; `chartIndex` solo se explicaba para `layer`.

## Lo que se añadió (5.2)

- Concepto 3: `reference-element` + `map-layer-id` + `chart-index` (y `layerItemId` + `loadModel()`).
- Concepto 5 y la tabla "Renamed in 5.2" de `api-detail.md` (evento, `animationsEnabled`,
  `legendInteractionsDisabled`, barra de acciones `*Active`/`*Disabled`, `setDataSortOrder`, `rebuildSeries`,
  `setMarkersVisible`, `setSeriesToSecondaryYAxis`, pie, radar, `ChartLayer`, límites de elementos).
- Radar (`circularAxisField`, ejemplo 4), `roundCorners`/`cornerRadius`, `zeroCountAsValid`, `truncateLongTitles`.
- Evals: 5 consultas nuevas (EN y ES).

## Medido (caso `tests/runtime/casos/arcgis-charts.ts`, 7/7 en verde, Chromium, charts 5.2.12 + Calcite 5.2.2)

- `config` inventado: el elemento no tiene `config`, sin `arcgisDataProcessComplete` en 15 s, sin modelo (igual que 5.1).
- Bar chart con `createModel`: `arcgisDataProcessComplete` y `arcgisRenderingComplete` disparados; 560 nodos SVG
  dibujados; `.chart-wrapper` de 159 px de alto en un elemento de 400; **0 errores "Unknown color syntax"**.
  `arcgisUpdateComplete`: **no se disparó en 30 s**.
- `roundCorners`: `false` por defecto; en `true`, `cornerRadius=5` y el WebChart trae `{"rounded":true,"cornerRadius":5}`.
- Radar: `createModel({ chartType: "radarChart" })` + `circularAxisField` da una `radarSeries`, dispara
  `arcgisRenderingComplete`; `xAxisField` refleja el mismo campo. Pero sus 3 canvas quedaron de 600×0 y el
  `.chart-wrapper` en 0 px (también después de cambiar el alto del elemento), sin errores en consola: no se pudo
  confirmar que dibuje en la página de prueba. La skill lo dice así.
- `setSortOrder("xAxisAsc")` (deprecado) funciona, se lee con `getDataSortOrder()`, y no escribe aviso.
- **Chart guardado en el web map** (`f2481ef191924872be8897179f73d55c`, capa `194f7ed3447-layer-50`, el del tutorial de
  Esri): con `reference-element` + `map-layer-id` + `chart-index="1"` dibujó "Average Tuition Cost by State and School
  Type" (2019 nodos SVG), con `chart.view` puesto y sin avisos.
- `map-layer-id="no-existe"`: sin `arcgisRenderingComplete` en 15 s, sin modelo, **sin ningún evento de aviso**.
- `chart-index=99`: `arcgisChartNotFoundWarning` ("Chart not found at index 99 for layer CollegeScorecard") y **ningún
  chart** en 15 s. Los tipos dicen que "se dibuja el primer chart".

## No medido

- Charts sobre capas Parquet/GeoJSON/CSV (la skill solo cita las notas de versión).
- La barra de acciones con los nombres nuevos en ejecución (solo tipos).

## Hallazgos para el inventario

- Charts 5.2.12 + Calcite 5.2.2: el choque "Unknown color syntax: light-dark(...)" de 5.1 ya no ocurre.
- `arcgisUpdateComplete` (deprecado en 5.2) no se dispara en 5.2.12; quien lo escuche espera para siempre.
- `chartIndex` fuera de rango no cae al primer chart como dice la documentación: emite
  `arcgisChartNotFoundWarning` y no dibuja. Un `mapLayerId` inexistente no emite nada.
- Un `arcgis-chart` con `layer` + `model` escribe en consola "Chart not found at index 0 for layer …" aunque dibuje.
