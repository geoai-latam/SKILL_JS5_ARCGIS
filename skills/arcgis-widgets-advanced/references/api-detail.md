# API Reference: Advanced Widgets (Components)

## Table of Contents

- [Advanced components](#advanced-components)
- [Placement](#placement)
- [Elevation profile results](#elevation-profile-results)
- [Added in 5.2](#added-in-52)
- [Value pickers and range sliders](#value-pickers-and-range-sliders)
- [Deprecated widget equivalents](#deprecated-widget-equivalents)

---

## Advanced components

All import from `@arcgis/map-components/components/<tag>`.

| Component | Purpose | View | Useful attributes |
|---|---|---|---|
| `arcgis-print` | Export layouts (PDF, PNG…) | 2D/3D | `print-service-url` (ArcGIS Online by default), `allowed-formats`, `allowed-layouts` |
| `arcgis-bookmarks` | Saved viewpoints | 2D/3D | `show-add-bookmark-button`, `show-edit-bookmark-button`, `show-filter` |
| `arcgis-compass` | Orientation / reset rotation | 2D/3D | `visual-scale` |
| `arcgis-daylight` | Sun position and shadows | 3D | `hide-shadows-toggle`, `hide-play-buttons`, `play-speed-multiplier` |
| `arcgis-elevation-profile` | Terrain profile along a line | 2D/3D | `geometry`, `profiles`, `distance-unit`, `elevation-unit` |
| `arcgis-building-explorer` | Floors and phases of a building scene layer | 3D | `layers`, `hide-level-heading` (5.2) |
| `arcgis-slider-scale-range` | Min/max visible scale of a layer | 2D/3D | `layer`, `show-scale-range-indicator` (5.2, scene only) |

---

## Placement

- Nested in `arcgis-map` or `arcgis-scene`: `slot="top-left" | "top-right" | "bottom-left" | "bottom-right"` (also
  `-start`/`-end` variants).
- Elsewhere on the page: `reference-element="#map"`.
- There is no `position` property: the attribute is ignored and the component falls into the default slot.

---

## Elevation profile results

```typescript
const analysisView = await mapEl.whenAnalysisView(profileEl.analysis!);
// typed as a union: check analysisView.type === "elevation-profile-view-2d" (or "-3d" in a scene), then
// analysisView.progress (0..1), analysisView.results[i].available / .statistics, analysisView.statistics
```

The profile lines in `profileEl.profiles` hold configuration (type, color, title); they have no `statistics` in 5.x.

---

## Added in 5.2

| Component | Member | Description |
|---|---|---|
| `arcgis-elevation-profile` | `hide-chart-axis-labels`, `hide-chart-grid-lines` | Trim the chart |
| `arcgis-elevation-profile` | `ElevationProfileLineQuery` with an `ElevationLayer` `source` | Samples a layer that is not in the map's ground (measured: 3565 m in a map with no ground) |
| `arcgis-building-explorer` | `hide-level-heading` | Hides the "Level" heading but keeps the levels filter (`hide-levels` hides the whole filter) |
| `arcgis-slider-scale-range` | `show-scale-range-indicator` | The current scale as a highlighted range of the track; not supported in 2D |

---

## Value pickers and range sliders

5.2 moves these to `@arcgis/common-components`, a package of its own. In 5.1 `arcgis-value-picker` was in
`@arcgis/map-components`; in 5.2 that import no longer resolves.

| Component | Package | Key members |
|---|---|---|
| `arcgis-value-picker` | `@arcgis/common-components` | `layout`, `loop`, `playRate`, `hidePlayButton`, `hideNextButton`, `hidePreviousButton`; holds one subcomponent |
| `arcgis-value-picker-collection` / `-combobox` / `-label` / `-slider` | `@arcgis/common-components` | `items` or `labels`, `currentValue`; the slider has `min`, `max`, `steps`, `majorTicks` |
| `arcgis-slider-histogram-range` | `@arcgis/common-components` | `min`, `max`, `values`, `bins`, `average`, `standardDeviation`, `fieldType` |
| `arcgis-slider-scale-range` | `@arcgis/map-components` | see above |

```bash
# pnpm does not hoist it from map-components: install it yourself
npm install @arcgis/common-components@^5.2
```

```html
<script type="module">
  import "@arcgis/common-components/components/arcgis-value-picker";
  import "@arcgis/common-components/components/arcgis-value-picker-slider";
</script>
<arcgis-value-picker layout="horizontal" loop>
  <arcgis-value-picker-slider></arcgis-value-picker-slider>
</arcgis-value-picker>
```

`arcgis-histogram-range-slider` in map-components is `@internal`; `arcgis-value-picker-legacy` and
`arcgis-scale-range-slider` are deprecated since 5.1.

---

## Deprecated widget equivalents

| Widget | Deprecated since | Replacement component |
|---|---|---|
| `@arcgis/core/widgets/Compass.js` | 4.32 | `arcgis-compass` |
| `@arcgis/core/widgets/Print.js` | 4.33 | `arcgis-print` |
| `@arcgis/core/widgets/Bookmarks.js` | 4.34 | `arcgis-bookmarks` |
| `@arcgis/core/widgets/Daylight.js` | 4.34 | `arcgis-daylight` |
| `@arcgis/core/widgets/ElevationProfile.js` | 5.0 | `arcgis-elevation-profile` |
| `@arcgis/core/widgets/ValuePicker.js` | 5.0 | `arcgis-value-picker` (common-components) |
| `@arcgis/core/widgets/HistogramRangeSlider.js` | 5.0 | `arcgis-slider-histogram-range` (common-components) |
| `@arcgis/core/widgets/ScaleRangeSlider.js` | 5.0 | `arcgis-slider-scale-range` |
| The view models (`BookmarksViewModel`, `HistogramRangeSliderViewModel`, `ScaleRangeSliderViewModel`…) | 5.2 | the component |

6.0 (Q1 2027) removes all of them.
