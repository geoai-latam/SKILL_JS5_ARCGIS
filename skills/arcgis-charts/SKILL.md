---
name: arcgis-charts
description: >
  Add data charts to a mapping app with the ArcGIS Maps SDK for JavaScript 5.2
  charts components: the arcgis-chart element driven by a model from createModel()
  (bar, line, pie, scatterplot, histogram, box plot, gauge, heat, radar), bound to a
  layer, a chart saved in a web map (reference-element + map-layer-id + chart-index),
  time series, map-chart selection sync, and the 5.2 renames (arcgisRenderingComplete,
  animationsEnabled, action-bar *Active/*Disabled, setDataSortOrder). Use this skill
  whenever the user visualizes feature attributes as a chart or links a chart to the map.
lang: en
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

> **When to use:** Activate this skill whenever the user visualizes feature attributes as a chart
> (bar/line/scatter/histogram/pie) or links a chart to the map.

## Overview

The charts components render a layer's attributes as interactive charts, optionally linked to the map.

- **Problem it solves:** turning attribute data into readable, interactive charts.
- **Who it serves:** developers building dashboards and analytical views.
- **Pattern it teaches:** bind `arcgis-chart` to a layer + a model from `createModel()`, or point it at a
  chart saved in the web map; sync selection with the map.
- **What it does NOT cover:** map symbology (see `arcgis-visualization`) or the layers themselves (`arcgis-layers`).

## Quick Start

```typescript
import "@arcgis/charts-components/components/arcgis-chart";
import { createModel } from "@arcgis/charts-components/model/shared/setup-utils"; // no ".js"

const model = await createModel({ layer, chartType: "barChart" });
model.xAxisField = "sub_region";
model.aggregationType = "count";

const chart = document.querySelector("arcgis-chart")!;
chart.addEventListener("arcgisRenderingComplete", () => console.log("drawn")); // 5.2 name
chart.layer = layer;
chart.model = model;
```

## Decision Tree

1. **What chart?**
   - Categories → bar/pie; trend → line; correlation → scatter; distribution → histogram.

2. **The chart is already saved in the web map (Map Viewer)?**
   - Yes → `<arcgis-chart reference-element="map" map-layer-id="…" chart-index="0">` (5.2, Concept 3).
     No model code.

3. **Time series?**
   - Yes → line chart over a date field.

4. **Link to the map?**
   - Yes → `sync-view-selection` (and `reference-element` or `chart.view`).

**Default:** bar chart bound to a FeatureLayer; line chart for time series.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import "@arcgis/charts-components/components/arcgis-chart";
```

### Dynamic Imports (CDN)

```html
<!-- One module script loads core and every component package, charts included (a classic
     <script> without type="module" fails: "Cannot use import statement outside a module") -->
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: The chart is driven by a model, not a `config` object

`arcgis-chart` has **no public `config` property** (the typings have none; an internal one exists at
runtime and setting it draws nothing). A chart is a `model` (or a saved `WebChart` from the
layer) plus a `layer`. Build the model with `createModel()`:

- `createModel({ layer, chartType })` — `chartType` is one of `"barChart"`, `"lineChart"`,
  `"comboBarLineChart"`, `"pieChart"`, `"scatterplot"`, `"histogram"`, `"boxPlot"`, `"gauge"`,
  `"radarChart"`, `"heatChart"`. A radar chart uses `circularAxisField` (5.2; `xAxisField` is its
  deprecated alias).
- Then set the model's fields: `xAxisField`, `numericFields`, `aggregationType` (`"count"`, `"sum"`,
  `"avg"`, …), `splitByField`, `binTemporalData`…
- Import it from `@arcgis/charts-components/model/shared/setup-utils` **without `.js`**: the export
  map of 5.2.12 still has no `.js` entry, so that path fails in Vite ("Missing specifier"). The
  import from the package index is deprecated (removed in 6.0).
- 5.2 adds `roundCorners` / `cornerRadius` on bar models (and the bar series of combo charts):
  measured, `true` writes `{ rounded: true, cornerRadius: 5 }` to the WebChart. Not drawn when
  interactions are disabled.

### Concept 2: Binding to a layer

Set `chart.layer` (typed `ChartLayerInput` in 5.2: a `FeatureLayer` or its layer view, imagery
layers for histograms and scatterplots, and since 5.2 more sources such as Parquet, GeoJSON and CSV
layers; the 5.1 type `SupportedLayer` is now `ChartLayer`). The chart queries the layer for the
values it plots. A layer with saved charts can be shown with `chart.layer = layer` +
`chart.chartIndex = 0`; a layer item with `layerItemId` + `chartIndex`, then `await
chart.loadModel()` before editing `chart.model`.

### Concept 3: Charts saved in the web map (5.2)

```html
<arcgis-map id="map" item-id="f2481ef191924872be8897179f73d55c"></arcgis-map>
<arcgis-chart reference-element="map" map-layer-id="194f7ed3447-layer-50" chart-index="1"
  sync-view-selection></arcgis-chart>
```

`reference-element` is the `id` of the `arcgis-map` (or the element itself), and it also gives the
chart its view. `map-layer-id` is the layer's `id` in the web map (`view.map.layers`, or
`operationalLayers[].id` in the item JSON), not the layer item id. Use only one of `layer`,
`mapLayerId` and `layerItemId`. Measured with 5.2.12 on Esri's tutorial web map: index 1 drew
"Average Tuition Cost by State and School Type" with `chart.view` set and no code. Two silent
failures (Pitfall 3): a wrong `map-layer-id` and an out-of-range `chart-index` draw nothing.

### Concept 4: Map-chart interactivity

Give the chart the view (`reference-element`, or `chart.view = view`) and turn on
`syncViewSelection` to keep chart and map selection in step. The `arcgisSelectionComplete` event
carries `{ selectionData, model }`.

### Concept 5: 5.2 renames, and keeping Calcite on the same minor

Deprecated in 5.2 (removed in 6.0): the event `arcgisUpdateComplete` → `arcgisRenderingComplete`
(measured with 5.2.12: the old one never fired in 30 s while the new one did), `animationEnabled`
→ `animationsEnabled`, `togglingLegendItemsDisabled` → `legendInteractionsDisabled`, the action
bar's `*Toggle`/`*State` → `*Active`/`*Disabled`, and model methods (`setSortOrder` →
`setDataSortOrder`, `updateSeriesFromLayerFilter` → `rebuildSeries`, `setMarkerVisible` →
`setMarkersVisible`…). Full table in `references/api-detail.md`.

In the 5.1 round, Calcite 5.2.0 stopped charts 5.1.27 from drawing ("Unknown color syntax:
light-dark(...)"). Measured with charts 5.2.12 + Calcite 5.2.2: the bar chart fires
`arcgisDataProcessComplete` and `arcgisRenderingComplete`, draws (560 SVG nodes) and logs no color
error. Keep `@esri/calcite-components` on the same minor as the SDK (`~5.2.2` with 5.2).

## Common Pitfalls (Top 3)

### Pitfall 1: Inventing a `config` object for the chart

```typescript
// ❌ Anti-pattern
chartEl.layer = featureLayer;
chartEl.config = { type: "bar", category: { field: "TYPE" }, aggregation: "count" };
```

```typescript
// ✅ Correct
const model = await createModel({ layer: featureLayer, chartType: "barChart" });
model.xAxisField = "TYPE";
model.aggregationType = "count";
chartEl.layer = featureLayer;
chartEl.model = model;
```

**Impact:** measured with 5.2.12: the made-up `config` is ignored, no model is created and
`arcgisDataProcessComplete` never fires — an empty chart with no error. It only "compiles" if the
element is cast to a loose type.

### Pitfall 2: Charting unaggregated huge datasets

```typescript
// ❌ Anti-pattern
// Plotting hundreds of thousands of raw rows
```

```typescript
// ✅ Correct
model.aggregationType = "count"; // group by xAxisField; histograms bin
```

**Impact:** slow charts and unreadable visuals.

### Pitfall 3: A saved chart that silently never draws

```html
<!-- ❌ Anti-pattern: the layer item id, or an index the layer does not have -->
<arcgis-chart reference-element="map" map-layer-id="8c7ef8e9f0f149a4972300187dfc70c0" chart-index="5"></arcgis-chart>
```

```typescript
// ✅ Correct: take the id from the loaded map and listen for the warning
const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady();
const chartEl = document.querySelector("arcgis-chart")!;
chartEl.addEventListener("arcgisChartNotFoundWarning", (e) => console.warn(e.detail));
chartEl.mapLayerId = mapEl.map!.layers.getItemAt(0)!.id;
chartEl.chartIndex = 0;
```

**Impact:** measured with 5.2.12: a `map-layer-id` that is not in the map draws nothing and emits
no event at all. A `chart-index` out of range (99) emits `arcgisChartNotFoundWarning` ("Chart not
found at index 99 for layer CollegeScorecard") and **draws nothing**, although the typings say it
falls back to the first chart.

## When to Read references/

| If you need... | Read |
|---|---|
| arcgis-chart / model signatures | `references/api-detail.md` |
| Bar / line / map-link examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-layers` — the data behind the chart
- `arcgis-interaction` — selection to link with the map
- `arcgis-visualization` — symbolize the same data on the map

## Reference Samples

- [Charts components](https://developers.arcgis.com/javascript/latest/references/charts-components/)
- [Chart + map](https://developers.arcgis.com/javascript/latest/components/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. New Concept 3: charts saved in the web map with `reference-element` +
  `map-layer-id` + `chart-index` (measured on Esri's tutorial web map), and Pitfall 3 on its two silent failures
  (wrong layer id: nothing; index out of range: a warning and no chart, despite the docs). New Concept 5 with the
  5.2 renames (`arcgisRenderingComplete`, `animationsEnabled`, action bar `*Active`/`*Disabled`,
  `setDataSortOrder`, `rebuildSeries`, `ChartLayer`…), radar (`circularAxisField`), `roundCorners`, `loadModel()`.
  Re-measured the Calcite clash: charts 5.2.12 + Calcite 5.2.2 draw with no color error, so the `~5.1.2` pin and
  its pitfall are gone (keep Calcite on the SDK minor). `arcgisUpdateComplete` no longer fires. CDN → 5.2.
- **0.2.0** (2026-10-27): SDK 5.1. Rewritten on the real API: `arcgis-chart` has no `config`; charts are
  `createModel()` + `model` (measured: the old code rendered nothing). `createModel` import without `.js`;
  Calcite 5.2 breaks charts 5.1 (measured, pin `~5.1.2`); `syncViewSelection` and the 5.1 renames;
  module CDN script (the 5.1 core script already brings charts). Run in `tests/runtime/casos/arcgis-charts.ts`.
- **0.1.0** (2026-05-31): Initial release.
