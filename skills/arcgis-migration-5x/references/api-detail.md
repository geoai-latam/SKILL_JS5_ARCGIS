# API Reference: Migration to 5.x

> Every name below was checked against the installed `.d.ts` of `@arcgis/*` 5.2.12 and
> `@esri/calcite-components` 5.2.2. "Warns" = measured in `tests/runtime/casos/arcgis-migration-5x.ts`.

## Table of Contents

- [The codemod CLI](#the-codemod-cli)
- [Views, popup and UI](#views-popup-and-ui)
- [Widgets and view models](#widgets-and-view-models)
- [Geometry operators](#geometry-operators)
- [Loading: require, workers, intl](#loading-require-workers-intl)
- [Layers](#layers)
- [Map components](#map-components)
- [Charts components](#charts-components)
- [AI components (beta)](#ai-components-beta)
- [Calcite](#calcite)
- [What 6.0 removes](#what-60-removes)

---

## The codemod CLI

`npx @arcgis/codemod <command>` — package 5.2.12, requires Node 24 (it ran on 24.22; the README says Node 24).

| Command | What it does |
|---|---|
| `run geometry-operator-renames [dir]` | `import * as xOperator` + `xOperator.execute()` → named `xExecute`, `xLoad`, `xIsLoaded`, `xExecuteMany`; `ExecuteOptions` → `XExecuteOptions` |
| `run refactor-out-esri-namespace [dir]` | `__esri.X` → `import type X from "@arcgis/core/…"` (no `.js` extension) |
| `run normalize-calcite-icon-names [dir]` | camelCase/legacy icon names in JSX attributes → kebab-case (`i3dGlasses` → `3d-glasses`) |
| `deprecations audit-usages [dir]` | Lists every deprecated API used, by category, with `file:line:col`. Flags: `--esri-only`, `--category`, `--package`, `--json`, `--md` |
| `deprecations audit-definitions [dir]` | Lists exported APIs marked deprecated (for library authors) |

Audit categories: `coreWidgets`, `coreGeometryEngine`, `codemod`, `calcite`, `arcgisCoreComponents`, `otherEsri`,
`coreIntl`, `nonEsri`. Measured: `--md` crashed with `git remote get-url origin` in a repo without an `origin`
remote; plain text and `--json` do not need it.

## Views, popup and UI

| Deprecated in 5.2 | Replacement | Warns |
|---|---|---|
| `view.popup` (MapView, SceneView, LinkChartView) | `el.popupElement` (beta) with `popup-component-enabled` | no |
| `view.popupEnabled` | `el.popupDisabled` | no |
| `view.openPopup(options)` / `view.closePopup()` | `el.openPopup(options)` / `el.closePopup()` (both `Promise<void>`) | no |
| `el.popup` on `arcgis-map` / `arcgis-scene` / `arcgis-link-chart` | `el.popupElement` | no |
| `view.ui` | slots on the component (`slot="top-left"`…) | no |
| `breakpoints`, `widthBreakpoint`, `heightBreakpoint`, `orientation` | `ResizeObserver` on the element | no |
| `arcgis-popup.fetchFeatures()`, `promises` | **removed**: `el.fetchPopupFeatures()` on the map/scene | — |
| `popup/Feature`, `popup/Features` (core) | **removed**: `popup/FeatureModel`, `popup/FeaturesModel` | — |

`popupElement` stays `null` unless `popupComponentEnabled` is `true`; set it as an attribute in the markup (see
pitfalls). In 6.0 the popup component becomes the default and the attribute is no longer needed.

## Widgets and view models

Every class in `@arcgis/core/widgets/*` is `@deprecated` since 5.2 (`This widget is deprecated. Use the X component
instead.`). Constructing one logs that once per class (measured with `Legend`).

| Old | New |
|---|---|
| `new Legend({ view })` | `<arcgis-legend>` |
| `new LayerList({ view })` | `<arcgis-layer-list>` (or `-next`, beta) |
| `new TimeSlider({ view })` | `<arcgis-time-bar>` |
| `BasemapGalleryViewModel` | `@arcgis/core/basemapGallery/BasemapGalleryModel.js` |
| `LayerListViewModel` | `@arcgis/core/layerList/LayerListModel.js` |
| `LegendViewModel` | `@arcgis/core/legend/LegendModel.js` |
| `FeatureViewModel` / `FeaturesViewModel` | `@arcgis/core/popup/FeatureModel.js` / `FeaturesModel.js` |
| `HistogramRangeSlider` | `<arcgis-slider-histogram-range>` |
| `ValuePicker` | `<arcgis-value-picker>` (now in common components) |
| `promises` on feature widgets | `featureStream` |

## Geometry operators

All `xOperator.execute`, `executeMany`, `isLoaded`, `load`, `supportsCurves`, `accelerateGeometry` and the generic
`ExecuteOptions` / `ExecuteManyOptions` types are deprecated. New names are named exports of the same module:
`bufferExecute`, `bufferExecuteMany`, `BufferExecuteOptions`, `projectExecute`, `projectLoad`, `projectIsLoaded`,
`geodesicBufferLoad`, `unionExecuteMany`, `simplifyIsSimple`, … `xOperator.execute()` warns once per operator.
`geometryEngine` / `geometryEngineAsync` are deprecated since 5.0 (audit category `coreGeometryEngine`).

## Loading: require, workers, intl

| Old | New | Warns |
|---|---|---|
| `require(["esri/Map"], cb)` (CDN) | `await $arcgis.import("@arcgis/core/Map.js")` | no (measured: still works in 5.2) |
| `esriConfig.workers.loaderUrl` / `workerPath` / `loaderConfig` | ESM worker module + `workers.open(url, { isESM: true })` | no |
| `workers.open(path)` without `isESM` | `isESM: true` (the option itself is tagged deprecated: temporary until 6.0) | yes, on `open()` (read in the source, not measured) |
| `workers.open(path, { strategy: "local" })` | `"distributed"` or `"dedicated"` | yes (source, not measured) |
| `intl.createJSONLoader`, `registerMessageBundleLoader`, `fetchMessageBundle`, `normalizeMessageBundleLocale` | `fetch()` your JSON or an i18n library | no |
| `__esri.X`, `HashMap<T>`, `nullish`, `IHandle` globals | explicit type imports (deprecated since 5.0) | compile-time |

Workers import: `import { open } from "@arcgis/core/core/workers.js"`.

## Layers

| Old | New |
|---|---|
| `MapNotesLayer` (warns) | `SketchLayer` (beta). Loading one from a web map is behind `esriConfig.has["sketch-layer-enabled"]` (default `false`, read from `layersCreator`); `new SketchLayer()` works without it (measured) |
| `MapNotesGraphicOrigin` | `SketchGraphicOrigin` |
| `ParquetPortalItemData` | `PortalItemData` |
| `WebScene.heightModelInfo` | `InitialViewProperties.spatialReference` |
| `LayerSearchSource.exactMatch` | `searchMode` |
| `popup/content.js`, `form/elements.js`, `form/elements/inputs.js` aggregators | import each class from its own module; `Input` → `InputUnion` |
| `SketchLabelOptions`, `SketchTooltipOptions`, `SketchValueOptions`, sketch `Units`, `snapping/SnappingOptions` | `views/interactive/options/*` (`LabelOptions`, `TooltipOptions`, `ValueOptions`, `SnappingOptions`) and `views/interactive/support/Units` |

## Map components

| Old | New |
|---|---|
| `<arcgis-time-slider>` (warns: `[arcgis-time-slider]: Deprecated since 5.2…`) | `<arcgis-time-bar>` + `<arcgis-time-bar-slider slot="time-extent">` |
| `<arcgis-measurement>` (**removed**, never deprecated) | `<arcgis-distance-measurement-2d>`, `<arcgis-area-measurement-2d>`, `<arcgis-direct-line-measurement-3d>`, `<arcgis-area-measurement-3d>`, `<arcgis-volume-measurement>`, or `<arcgis-exploratory-analysis>` (beta) |
| `arcgis-oriented-imagery-viewer-image-viewer` (removed) | `-non-panoramic-viewer`, `-panoramic-viewer` |
| `arcgis-utility-network-trace-analysis.aggregatedGeometryGraphicsColor` | `aggregatedGeometryResultsGraphicsColor` |
| `@arcgisHideGraphicsChange` | `@arcgisPropertyChange` |
| `useLegacyCreateTools` (editor, sketch) | the default create tools |

**`-next` components** (beta): `arcgis-layer-list-next`, `arcgis-feature-next`, `arcgis-features-next`,
`arcgis-coordinate-conversion-next` (5.1), `arcgis-basemap-layer-list-next`, `arcgis-catalog-layer-list-next`,
`arcgis-table-list-next` (5.2). In 6.0 they drop the suffix and replace the current ones: adopting them now means one
rename later; keeping the current ones means a behavior change later.

## Charts components

| Old | New |
|---|---|
| `animationEnabled` | `animationsEnabled` |
| `togglingLegendItemsDisabled` | `legendInteractionsDisabled` |
| `@arcgisUpdateComplete` | `@arcgisRenderingComplete` |
| action bar `*Toggle` / `*State` | `*Active` / `*Disabled` (irregular: `editChartState` → `editChartEnabled`, `filterByExtentState` → `filterByViewExtentDisabled`) |
| `SupportedLayer` | `ChartLayer` / `ChartLayerInput` |
| `setSortOrder` / `getSortOrder` | `setDataSortOrder` / `getDataSortOrder` |
| `updateSeriesFromLayerFilter` | `rebuildSeries` |
| `setMarkerVisible` | `setMarkersVisible` |
| `PieChartLegendModel` | `PieChartModel` |
| radar `xAxis*` / `minXBound` | `circularAxis*` / `minCircularBound` |

A model method called without `seriesIndex` now applies to every series (behavior change).

## AI components (beta)

Factories were **removed**, not deprecated: `createFunctionAgent`, `createLLMAgent`, `createWorkflowAgent`,
`createFunctionTool`, `create*Workflow` → classes `new FunctionAgent(...)`, `LLMAgent`, `WorkflowAgent`, `SkillAgent`
in `@arcgis/ai-components/agent-utils/<Class>.js`; `createSchema` → `agent-utils/createSchema.js` (JSON Schema).
Details: `arcgis-ai-components`.

## Calcite

Calcite 5.2: mode classes (`calcite-mode-dark`…) → `color-scheme` + `light-dark()`; Accordion, Block Section and
Inline Editable deprecated; Block `collapsible` → `expandable`; Dropdown `type="hover"` deprecated; camelCase icon
names to be normalized. Details and measurements: `arcgis-calcite`.

## What 6.0 removes

Widgets and their translations, the view popup/UI, `require()`, `__esri`, AMD worker config, the old operator names,
the `-next` suffix (renamed), and `arcgis-expand` gets `modalDisabled` by default. Codemods stay available until the
feature they migrate is removed; for an old jump use `npx @arcgis/codemod@5.2 run …`.
