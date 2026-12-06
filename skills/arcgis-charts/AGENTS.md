# Agent Guide: arcgis-charts

Quick-reference for charts. Read before adding a chart.

## Quick Decision Tree

1. **Chart type?** categories → `barChart`/`pieChart`; trend → `lineChart`; correlation →
   `scatterplot`; distribution → `histogram`/`boxPlot`.
2. **Chart saved in the web map?** → `reference-element="map" map-layer-id="<layer id in the map>"
   chart-index="0"` (5.2). Saved on a layer? → `chart.layer = layer; chart.chartIndex = 0`.
3. **New chart?** → `createModel({ layer, chartType })`, set the model's fields, `chart.model = model`.
4. **Link to map?** → `reference-element` (or `chart.view = view`) + `syncViewSelection = true`.

## Setup Checklist

- [ ] `@esri/calcite-components` on the SDK's minor (`~5.2.2` with 5.2; charts 5.1 + Calcite 5.2 did not draw).
- [ ] `createModel` from `@arcgis/charts-components/model/shared/setup-utils` (no `.js`).
- [ ] Set `chart.layer` AND `chart.model`; there is no `config` property on the element.
- [ ] Check the model fields exist on the layer (`layer.getField`).
- [ ] Give the element a size in CSS.
- [ ] Wait for `arcgisRenderingComplete` (5.2; not the deprecated `arcgisUpdateComplete`, which no longer fires).
- [ ] With `map-layer-id`, listen for `arcgisChartNotFoundWarning`: a bad index draws nothing.

## Anti-patterns (one-liner reminders)

- ❌ `chart.config = {...}`: invented, silently ignored, empty chart.
- ❌ Calcite on another minor than the SDK.
- ❌ `map-layer-id` with the layer *item* id: nothing draws, no event.
- ❌ Names deprecated in 5.1/5.2: `filterByExtent`, `syncSelectionsBetweenChartAndLayerViewPolicy`,
  `arcgisUpdateComplete`, `animationEnabled`, action bar `*Toggle`/`*State`, `setSortOrder`, radar `xAxisField`.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — arcgis-chart, createModel, models, 5.1 and 5.2 renames
- `references/examples.md` — bar / line / map-link
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-chart.ts`
