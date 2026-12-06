---
name: arcgis-charts
description: >
  Agrega charts de datos a una app de mapas con los charts components del ArcGIS
  Maps SDK for JavaScript 5.2: el elemento arcgis-chart manejado por un modelo de
  createModel() (bar, line, pie, scatterplot, histogram, box plot, gauge, heat, radar),
  enlazado a una capa o a un chart guardado en el web map (reference-element +
  map-layer-id + chart-index), series de tiempo, selección sincronizada con el mapa y
  los renombres de 5.2 (arcgisRenderingComplete, animationsEnabled, *Active/*Disabled
  de la barra de acciones, setDataSortOrder). Usa esta skill cuando el usuario visualice
  atributos de features como un chart o enlace un chart con el mapa.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: new-in-5.0
tags:
  - charts
  - chart
  - visualization
  - time-series
  - components
requires:
  - arcgis-layers
packages:
  - "@arcgis/charts-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Charts

> **Cuándo usar:** Activa esta skill cuando el usuario visualice atributos de features como un chart
> (bar/line/scatter/histogram/pie) o enlace un chart con el mapa.

## Resumen

Los charts components renderizan los atributos de una capa como charts interactivos, opcionalmente enlazados al mapa.

- **Problema que resuelve:** convertir datos de atributos en charts legibles e interactivos.
- **A quién sirve:** desarrolladores que construyen dashboards y vistas analíticas.
- **Patrón que enseña:** enlaza `arcgis-chart` a una capa + un modelo de `createModel()`, o apúntalo
  a un chart guardado en el web map; sincroniza la selección con el mapa.
- **Qué NO cubre:** simbología del mapa (ver `arcgis-visualization`) ni las capas en sí (`arcgis-layers`).

## Inicio Rápido

```typescript
import "@arcgis/charts-components/components/arcgis-chart";
import { createModel } from "@arcgis/charts-components/model/shared/setup-utils"; // no ".js"

const model = await createModel({ layer, chartType: "barChart" });
model.xAxisField = "sub_region";
model.aggregationType = "count";

const chart = document.querySelector("arcgis-chart")!;
chart.addEventListener("arcgisRenderingComplete", () => console.log("dibujado")); // nombre de 5.2
chart.layer = layer;
chart.model = model;
```

## Árbol de Decisión

1. **¿Qué chart?**
   - Categorías → bar/pie; tendencia → line; correlación → scatter; distribución → histogram.

2. **¿El chart ya está guardado en el web map (Map Viewer)?**
   - Sí → `<arcgis-chart reference-element="map" map-layer-id="…" chart-index="0">` (5.2, Concepto 3).
     Sin código de modelo.

3. **¿Serie de tiempo?**
   - Sí → line chart sobre un campo de fecha.

4. **¿Enlazar al mapa?**
   - Sí → `sync-view-selection` (y `reference-element` o `chart.view`).

**Default:** bar chart enlazado a un FeatureLayer; line chart para series de tiempo.

## Patrones de Import

### ESM Directo (recomendado para npm/Vite/Webpack)

```typescript
import "@arcgis/charts-components/components/arcgis-chart";
```

### Imports Dinámicos (CDN)

```html
<!-- Un solo script de módulo carga el core y todos los paquetes de componentes, charts incluido
     (un <script> clásico sin type="module" falla: "Cannot use import statement outside a module") -->
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-map";
```

## Conceptos Clave

### Concepto 1: El chart lo maneja un modelo, no un objeto `config`

`arcgis-chart` **no tiene propiedad `config` pública** (los tipos no la traen; en ejecución existe
una interna y asignarla no dibuja nada). Un chart es un `model` (o un `WebChart` guardado en
la capa) más un `layer`. El modelo se arma con `createModel()`:

- `createModel({ layer, chartType })` — `chartType` es uno de `"barChart"`, `"lineChart"`,
  `"comboBarLineChart"`, `"pieChart"`, `"scatterplot"`, `"histogram"`, `"boxPlot"`, `"gauge"`,
  `"radarChart"`, `"heatChart"`. El radar usa `circularAxisField` (5.2; `xAxisField` es su alias
  deprecado).
- Después se definen los campos del modelo: `xAxisField`, `numericFields`, `aggregationType`
  (`"count"`, `"sum"`, `"avg"`, …), `splitByField`, `binTemporalData`…
- Se importa de `@arcgis/charts-components/model/shared/setup-utils` **sin `.js`**: el mapa de
  exports de 5.2.12 sigue sin la entrada con `.js`, así que esa ruta falla en Vite ("Missing
  specifier"). Importarlo desde el índice del paquete está deprecado (se quita en 6.0).
- 5.2 agrega `roundCorners` / `cornerRadius` en los modelos de barras (y en la serie de barras de
  los combinados): medido, `true` escribe `{ rounded: true, cornerRadius: 5 }` en el WebChart. No
  se dibuja si las interacciones están desactivadas.

### Concepto 2: Enlazar a una capa

Define `chart.layer` (tipo `ChartLayerInput` en 5.2: un `FeatureLayer` o su layer view, capas de
imágenes para histogramas y diagramas de dispersión, y desde 5.2 más fuentes como capas Parquet,
GeoJSON y CSV; el tipo `SupportedLayer` de 5.1 ahora es `ChartLayer`). El chart consulta la capa
por los valores que grafica. Una capa con charts guardados se muestra con `chart.layer = layer` y
`chart.chartIndex = 0`; un ítem de capa con `layerItemId` + `chartIndex`, y luego `await
chart.loadModel()` antes de editar `chart.model`.

### Concepto 3: Charts guardados en el web map (5.2)

```html
<arcgis-map id="map" item-id="f2481ef191924872be8897179f73d55c"></arcgis-map>
<arcgis-chart reference-element="map" map-layer-id="194f7ed3447-layer-50" chart-index="1"
  sync-view-selection></arcgis-chart>
```

`reference-element` es el `id` del `arcgis-map` (o el elemento mismo), y además le da la vista al
chart. `map-layer-id` es el `id` de la capa en el web map (`view.map.layers`, u
`operationalLayers[].id` en el JSON del ítem), no el id del ítem de la capa. Usa solo uno de
`layer`, `mapLayerId` y `layerItemId`. Medido con 5.2.12 en el web map del tutorial de Esri: el
índice 1 dibujó "Average Tuition Cost by State and School Type" con `chart.view` puesto y sin
código. Dos fallas silenciosas (Pitfall 3): un `map-layer-id` equivocado y un `chart-index` fuera
de rango no dibujan nada.

### Concepto 4: Interactividad mapa-chart

Dale la vista al chart (`reference-element`, o `chart.view = view`) y activa `syncViewSelection`
para mantener sincronizada la selección del chart y la del mapa. El evento
`arcgisSelectionComplete` trae `{ selectionData, model }`.

### Concepto 5: Renombres de 5.2, y Calcite en la misma versión menor

Deprecado en 5.2 (se quita en 6.0): el evento `arcgisUpdateComplete` → `arcgisRenderingComplete`
(medido con 5.2.12: el viejo no se disparó en 30 s y el nuevo sí), `animationEnabled` →
`animationsEnabled`, `togglingLegendItemsDisabled` → `legendInteractionsDisabled`, los
`*Toggle`/`*State` de la barra de acciones → `*Active`/`*Disabled`, y métodos del modelo
(`setSortOrder` → `setDataSortOrder`, `updateSeriesFromLayerFilter` → `rebuildSeries`,
`setMarkerVisible` → `setMarkersVisible`…). Tabla completa en `references/api-detail.md`.

En la ronda de 5.1, Calcite 5.2.0 impedía dibujar a los charts 5.1.27 ("Unknown color syntax:
light-dark(...)"). Medido con charts 5.2.12 + Calcite 5.2.2: el bar chart dispara
`arcgisDataProcessComplete` y `arcgisRenderingComplete`, dibuja (560 nodos SVG) y no escribe
ningún error de color. Mantén `@esri/calcite-components` en la misma versión menor del SDK
(`~5.2.2` con 5.2).

## Pitfalls Comunes (Top 3)

### Pitfall 1: Inventar un objeto `config` para el chart

```typescript
// ❌ Anti-patrón
chartEl.layer = featureLayer;
chartEl.config = { type: "bar", category: { field: "TYPE" }, aggregation: "count" };
```

```typescript
// ✅ Correcto
const model = await createModel({ layer: featureLayer, chartType: "barChart" });
model.xAxisField = "TYPE";
model.aggregationType = "count";
chartEl.layer = featureLayer;
chartEl.model = model;
```

**Impacto:** medido con 5.2.12: el `config` inventado se ignora, no se crea ningún modelo y
`arcgisDataProcessComplete` nunca se dispara — un chart vacío sin error. Solo "compila" si se hace
cast del elemento a un tipo laxo.

### Pitfall 2: Graficar datasets enormes sin agregar

```typescript
// ❌ Anti-patrón
// Graficar cientos de miles de filas crudas
```

```typescript
// ✅ Correcto
model.aggregationType = "count"; // agrupa por xAxisField; los histogramas agrupan en bins
```

**Impacto:** charts lentos y visuales ilegibles.

### Pitfall 3: Un chart guardado que nunca dibuja, en silencio

```html
<!-- ❌ Anti-patrón: el id del ítem de la capa, o un índice que la capa no tiene -->
<arcgis-chart reference-element="map" map-layer-id="8c7ef8e9f0f149a4972300187dfc70c0" chart-index="5"></arcgis-chart>
```

```typescript
// ✅ Correcto: toma el id del mapa cargado y escucha el aviso
const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady();
const chartEl = document.querySelector("arcgis-chart")!;
chartEl.addEventListener("arcgisChartNotFoundWarning", (e) => console.warn(e.detail));
chartEl.mapLayerId = mapEl.map!.layers.getItemAt(0)!.id;
chartEl.chartIndex = 0;
```

**Impacto:** medido con 5.2.12: un `map-layer-id` que no está en el mapa no dibuja nada y no emite
ningún evento. Un `chart-index` fuera de rango (99) emite `arcgisChartNotFoundWarning` ("Chart not
found at index 99 for layer CollegeScorecard") y **no dibuja nada**, aunque los tipos dicen que
vuelve al primer chart.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de arcgis-chart / modelo | `references/api-detail.md` |
| Ejemplos de bar / line / map-link | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-layers` — los datos detrás del chart
- `arcgis-interaction` — selección para enlazar con el mapa
- `arcgis-visualization` — simboliza los mismos datos en el mapa

## Samples de Referencia

- [Charts components](https://developers.arcgis.com/javascript/latest/references/charts-components/)
- [Chart + map](https://developers.arcgis.com/javascript/latest/components/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Nuevo Concepto 3: charts guardados en el web map con `reference-element` +
  `map-layer-id` + `chart-index` (medido en el web map del tutorial de Esri), y Pitfall 3 con sus dos fallas
  silenciosas (id de capa equivocado: nada; índice fuera de rango: un aviso y ningún chart, contra lo que dice la
  documentación). Nuevo Concepto 5 con los renombres de 5.2 (`arcgisRenderingComplete`, `animationsEnabled`,
  `*Active`/`*Disabled` de la barra de acciones, `setDataSortOrder`, `rebuildSeries`, `ChartLayer`…), radar
  (`circularAxisField`), `roundCorners`, `loadModel()`. Choque con Calcite medido de nuevo: charts 5.2.12 + Calcite
  5.2.2 dibujan sin error de color, así que se quitan el pin `~5.1.2` y su pitfall (Calcite en la misma versión
  menor del SDK). `arcgisUpdateComplete` ya no se dispara. CDN → 5.2.
- **0.2.0** (2026-10-27): SDK 5.1. Reescrita sobre la API real: `arcgis-chart` no tiene `config`; los charts
  son `createModel()` + `model` (medido: el código anterior no dibujaba nada). `createModel` se importa sin
  `.js`; Calcite 5.2 rompe los charts 5.1 (medido, fijar `~5.1.2`); `syncViewSelection` y los renombres de 5.1;
  script de módulo de la CDN (5.1 trae charts en el script del core). En `tests/runtime/casos/arcgis-charts.ts`.
- **0.1.0** (2026-05-31): Versión inicial.
