# API Reference: Charts

## Table of Contents

- [arcgis-chart](#arcgis-chart)
- [createModel](#createmodel)
- [Chart models](#chart-models)
- [Renamed in 5.1](#renamed-in-51)
- [Renamed in 5.2](#renamed-in-52)

---

## arcgis-chart

`@arcgis/charts-components/components/arcgis-chart`

CDN: `<script type="module" src="https://js.arcgis.com/5.2/">` already registers it.

| Property | Type | Description |
|---|---|---|
| `layer` | `ChartLayerInput` | Data source: feature layers and views, imagery (`ImageryLayer`, `ImageryTileLayer`, `WCSLayer`, since 5.1), and in 5.2 more sources (Parquet, GeoJSON, CSV) |
| `model` | chart model \| `WebChart` | What to draw. There is **no public `config` property** (only an internal one; setting it draws nothing) |
| `referenceElement` | `HTMLElement` \| `string` | 5.2. The `arcgis-map` (or its `id`); gives the chart its view |
| `mapLayerId` | `string` | 5.2. Layer `id` in the map whose saved chart to show (with `chartIndex`) |
| `layerItemId` | `string` | Layer item whose saved chart to show (with `chartIndex`); then `await loadModel()` to edit it |
| `chartIndex` | `number` | Which saved chart (layer, `mapLayerId` or `layerItemId`). Measured: out of range → `arcgisChartNotFoundWarning` and no chart |
| `view` | `MapView` \| `SceneView` | Needed to sync selection, extent or time with the map |
| `animationsEnabled` | `boolean` | 5.2 (was `animationEnabled`) |
| `legendInteractionsDisabled` | `boolean` | 5.2 (was `togglingLegendItemsDisabled`) |
| `zeroCountAsValid`, `truncateLongTitles` | `boolean` | 5.2 |
| `syncViewSelection` | `boolean` | Chart and map selection in step (5.1) |
| `filterByViewExtent` | `boolean` | Only features in the view extent (5.1; was `filterByExtent`) |
| `selectionData` | object | Current chart selection |

| Event | Detail |
|---|---|
| `arcgisDataProcessComplete` | Data fetched and processed: the chart will draw |
| `arcgisRenderingComplete` | 5.2. Drawn (also after each update). Replaces `arcgisUpdateComplete`, which did not fire in 5.2.12 (measured) |
| `arcgisChartNotFoundWarning` | The saved chart at `chartIndex` does not exist |
| `arcgisSelectionComplete` | `{ selectionData, model }` |
| `arcgisRuntimeError` | Runtime error in the chart |

---

## createModel

```typescript
import { createModel } from "@arcgis/charts-components/model/shared/setup-utils"; // no ".js"
const model = await createModel({ layer, chartType: "barChart" });
```

Accepted props: `{ layer, chartType }`, `{ layer, config }` (a `WebChart` spec without its source),
or `{ config }` (a spec with its source). `chartType`: `"barChart"`, `"lineChart"`,
`"comboBarLineChart"`, `"pieChart"`, `"scatterplot"`, `"histogram"`, `"boxPlot"`, `"gauge"`,
`"radarChart"`, `"heatChart"`.

The `.js` path is not in the package's export map (5.1.27 and 5.2.12) and fails in Vite; importing
from the package index is deprecated and removed in 6.0.

---

## Chart models

| Member (bar/line/combo) | Description |
|---|---|
| `xAxisField` | Category or date field |
| `numericFields` | Value field(s) for `sum`/`avg`/… |
| `aggregationType` | `"count"`, `"sum"`, `"avg"`, `"min"`, `"max"`, … |
| `splitByField` | One series per value |
| `binTemporalData` | Bin a date `xAxisField` into periods |
| `config` | The resulting `WebChart` spec (read it to save or inspect) |

Scatterplots use `xAxisField` + `yAxisField`; pie and box plot use `numericFields`; radar uses
`circularAxisField` + `numericFields` (5.2). Bar models (and the bar series of combo charts) have
`roundCorners` + `cornerRadius` (5.2; written to the WebChart as `roundCorners: { rounded,
cornerRadius }`, not drawn when interactions are disabled). Model methods called without
`seriesIndex` now apply to every series (5.2).

---

## Renamed in 5.1

The old names still exist but are deprecated: `filterByExtent` → `filterByViewExtent`,
`syncSelectionsBetweenChartAndLayerViewPolicy` → `syncViewSelection`, plus the boolean renames in the
5.1 release notes (`disableInteractions` → `interactionsDisabled`, `useAnimatedCharts` →
`animationEnabled`…). The checker in `scripts/check-code-blocks.mjs` flags them from the `.d.ts`.

---

## Renamed in 5.2

Deprecated in 5.2, removed in 6.0 (from the 5.2.12 `.d.ts`):

| Where | 5.1 | 5.2 |
|---|---|---|
| `arcgis-chart` event | `arcgisUpdateComplete` | `arcgisRenderingComplete` |
| `arcgis-chart` | `animationEnabled` | `animationsEnabled` |
| `arcgis-chart` | `togglingLegendItemsDisabled` | `legendInteractionsDisabled` |
| `arcgis-charts-action-bar` | `legendToggle` / `legendState` (same for `zoom`, `selection`, `rotateChart`, `fullExtent`, `clearSelection`, `switchSelection`, `filterBySelection`) | `legendActive` / `legendDisabled` |
| `arcgis-charts-action-bar` | `filterByExtentToggle` / `filterByExtentState` / `filterByExtentTitle` | `filterByViewExtentActive` / `filterByViewExtentDisabled` / `filterByViewExtentTitle` |
| `arcgis-charts-action-bar` | `editChartToggle` / `editChartState` | `editChartActive` / `editChartEnabled` |
| `arcgis-charts-action-bar` | `exportActionState`, `exportAsCSVState`, `exportAsImageState` | `exportActionDisabled`, `exportAsCSVDisabled`, `exportAsImageDisabled` |
| models | `getSortOrder` / `setSortOrder` | `getDataSortOrder` / `setDataSortOrder` |
| serial / box plot models | `updateSeriesFromLayerFilter()` | `rebuildSeries()` |
| line / combo models | `setMarkerVisible(visible, i)` | `setMarkersVisible(visible, i?)` |
| serial / heat models | `get/setAssignToSecondValueAxis` | `get/setSeriesToSecondaryYAxis` |
| guides | `get/setTooltipReverseColor` | `get/setGuideTooltipReverseColor` |
| pie model | `innerRadiusSize`, `displayCategory`, `get/setDisplayPercentage`, `get/setLabelMaxWidth` | `innerRadius`, `displayCategoryOnLegendItems`, `displayPercentageOnLegendItems`, `labelMaxWidth`; `mode` is inferred |
| pie | `PieChartLegendModel`, `isPieChartLegendModel` | `PieChartModel`, `isPieChartModel` |
| radar model | `xAxisField`, `xAxisTitleText`, `addXAxisGuide`, `addYAxisGuide`, `minXBound`… | `circularAxisField`, `circularAxisTitleText`, `addCircularAxisGuide`, `addRadialAxisGuide`, `minCircularBound`… |
| heat model | `emptyCell` | `emptyCellText` |
| types | `SupportedLayer`, `SupportedRasterLayer` | `ChartLayer`, `ChartLayerInput` |
| element limits | `maxCategoryCount`, `maxBarChartSeriesCount`, `maxPieChartSliceCountTotal`… | `serialChart.categories`, `serialChart.series`, `pieChart.slices`… |

Measured with 5.2.12: `setSortOrder("xAxisAsc")` still works (read back with `getDataSortOrder`) and
logs nothing.
