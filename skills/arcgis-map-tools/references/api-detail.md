# API Reference: Map Tools

## Table of Contents

- [arcgis-sketch](#arcgis-sketch)
- [Measurement components](#measurement-components)
- [Measurement analyses](#measurement-analyses)
- [Snapping](#snapping)
- [View options (5.2, beta)](#view-options-52-beta)

---

## arcgis-sketch

`@arcgis/map-components/components/arcgis-sketch`

| Member | Description |
|---|---|
| nested in `arcgis-map` / `arcgis-scene`, or `reference-element` | Bind to the view |
| `layer` | Created ("Sketch Layer") and added to the map if not set |
| `creationMode` | `"continuous"` (default), `"single"`, `"update"` |
| `snappingOptions` | Its own `SnappingOptions`; share it with snapping controls |
| `useViewOptions` | 5.2, beta; use `view.options` snapping/tooltips/units instead of its own (default `false`) |
| `arcgisCreate` / `arcgisUpdate` / `arcgisDelete` | Geometry lifecycle; check `detail.state` |

---

## Measurement components

| Component | View | Notes |
|---|---|---|
| `arcgis-distance-measurement-2d` | 2D | `unit`, `unitOptions`, `start()`, `clear()`, `analysis` |
| `arcgis-area-measurement-2d` | 2D | same, area units |
| `arcgis-direct-line-measurement-3d` | 3D | `state: "unsupported"` in a 2D map |
| `arcgis-area-measurement-3d` | 3D | |
| `arcgis-volume-measurement` | 3D | volumes (5.x) |
| `arcgis-exploratory-analysis` | 2D/3D | 5.2, beta. Container for the components above plus `arcgis-elevation-profile`; one active at a time (`active-analysis`, `auto-start-disabled`, `preserve-analysis-on-change`, `require-active-analysis`) |

`arcgis-measurement` was **removed** in 5.2 (no `.d.ts`, the import does not resolve).

New on every measurement component in 5.2: `interactionDisabled` (no interactive creation or editing; measured,
`start()` stays `ready`) and `hideResetUnitsButton`. With no `unit` set, a component uses
`view.options.displayUnits` (measured: `"feet"` there turned `unit` from `"metric"` to `"feet"`).

`unit` defaults to the system `"metric"`; `unitOptions` lists metric, imperial and the explicit units (meters,
kilometers, feet, miles, nautical-miles, ...). `hideUnitSelect`, `hideStartButton`, `hideVisualization` trim the UI.

---

## Measurement analyses

| Class | Geometry | Result (`whenAnalysisView(a).result`) |
|---|---|---|
| `analysis/DistanceMeasurementAnalysis.js` | `Polyline` | `{ length, mode }` |
| `analysis/AreaMeasurementAnalysis.js` | `Polygon` | `{ area, perimeter, mode }` |

Add them to `view.analyses`; `mode` was `"geodesic"` for WGS84 input.

---

## Snapping

Type: `@arcgis/core/views/interactive/options/SnappingOptions.js` (5.2; the class under
`views/interactive/snapping/SnappingOptions.js` is deprecated). `FeatureSnappingLayerSource` stays in
`views/interactive/snapping/`.

| Property | Sketch default (measured) |
|---|---|
| `enabled` | `false` |
| `selfEnabled` | `true` |
| `featureEnabled` | `true` (needs `featureSources`) |
| `featureSources` | empty: add `FeatureSnappingLayerSource({ layer, enabled: true })` |
| `distance` | `5` (px) |
| `gridEnabled` | `false` |

`arcgis-snapping-controls` edits whatever `snappingOptions` you give it.

---

## View options (5.2, beta)

`view.options` (`arcgis-map`/`arcgis-scene` `.view.options`, or `MapView`/`SceneView` `options`) is a
`views/interactive/options/ViewOptions.js`:

| Property | Class | Default measured in 2D |
|---|---|---|
| `snapping` | `SnappingOptions` | `enabled: false` (enabled by default in 3D, per the docs), 0 `featureSources` |
| `tooltips` | `TooltipOptions` | `enabled: false` |
| `displayUnits` | `views/interactive/support/Units` (`length`, `area`, `verticalLength`, `volume`) | unset |
| `inputUnits` | same | unset |

Opt in per component with `useViewOptions` (`arcgis-sketch`, `arcgis-editor`, `SketchViewModel`); it applies from
the next create/update. Units on a component or analysis override the view's for that one only. Known limit: the
2D measurement components and analysis views do not use `view.options.snapping` yet (configure their own
`snappingOptions`). The deprecated `SketchTooltipOptions`, `SketchLabelOptions`, `SketchValueOptions` and sketch
`Units` map to `TooltipOptions`, `LabelOptions`, `ValueOptions` and `support/Units`.
