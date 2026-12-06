---
name: arcgis-widgets-ui
description: >
  Add core UI to a map with the ArcGIS Maps SDK for JavaScript 5.2 using Map
  Components: arcgis-legend, arcgis-layer-list (and the beta -next lists),
  arcgis-search, arcgis-basemap-gallery and arcgis-expand, nested in the map with
  slot="top-right" (a position attribute is ignored) or bound from outside with
  reference-element (an unbound one renders empty, silently). 5.2 is the last
  release with widgets: the Core widgets and their view models (LegendViewModel,
  LayerListViewModel, BasemapGalleryViewModel) are deprecated and go away in 6.0.
  Use this skill whenever the user adds a legend, layer list, search box, or
  basemap picker to a map.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: widgets
tags:
  - legend
  - layerlist
  - search
  - basemap-gallery
  - components
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Widgets & UI

> **When to use:** Activate this skill whenever the user adds a legend, layer list, search box, or
> basemap gallery. Use Map Components — 5.2 is the last release with the Core widgets.

## Overview

Legends, layer lists, and search are Map Components placed in the map's slots.

- **Problem it solves:** standard map UI without hand-built panels.
- **Who it serves:** developers assembling a map app shell.
- **Pattern it teaches:** nest `<arcgis-*>` components in the map with a `slot`, or bind them from elsewhere with
  `reference-element`.
- **What it does NOT cover:** advanced widgets (see `arcgis-widgets-advanced`) or editing UI (`arcgis-editing`).

> ⚠️ 5.2 is the last release with widgets: 6.0 (Q1 2027) removes them. The widget classes were already deprecated
> (BasemapGallery 4.32, Search 4.33, Legend and Expand 4.34, LayerList 5.0); 5.2 also deprecates their view models.
> For a custom UI use `LegendModel`, `LayerListModel` or `BasemapGalleryModel` (new in 5.2), not the `*ViewModel`.

## Quick Start

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11">
  <arcgis-search slot="top-right"></arcgis-search>
  <arcgis-legend slot="bottom-left"></arcgis-legend>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-search";
import "@arcgis/map-components/components/arcgis-legend";
```

Measured with 5.2.12 without an API key: `arcgis-search` uses the World Geocoding Service by default, returned 6
results for "Villa de Leyva" and moved the map there; `arcgis-basemap-gallery` listed 35 basemaps.

## Decision Tree

1. **New project?**
   - Yes → Map Components (`<arcgis-legend>`, `<arcgis-search>`, ...).

2. **Maintaining a 4.x app mid-migration?**
   - Yes → move to components now: widgets and their view models are removed in 6.0.

3. **Which UI?**
   - Symbology key → `arcgis-legend`; toggle layers → `arcgis-layer-list`; find places → `arcgis-search`; switch
     basemap → `arcgis-basemap-gallery`; collapse any of them → `arcgis-expand`.
   - Trying what 6.0 ships → the beta `arcgis-layer-list-next`, `arcgis-basemap-layer-list-next`,
     `arcgis-catalog-layer-list-next`, `arcgis-table-list-next` (in 6.0 the `-next` suffix is dropped).

4. **Where does it go?**
   - Inside the map → `slot="top-right"` (or another corner); it binds by itself.
   - Elsewhere on the page → `reference-element="#mapId"` with the map's exact id.

**Default:** components nested in the map with a `slot`.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import "@arcgis/map-components/components/arcgis-layer-list";
import LegendModel from "@arcgis/core/legend/LegendModel.js"; // only for a hand-built legend
```

### Dynamic Imports (CDN)

```javascript
await $arcgis.import("@arcgis/map-components/components/arcgis-layer-list");
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-search";
```

## Key Concepts

### Concept 1: Binding

A component nested in `<arcgis-map>` finds the view by itself, including inside an `arcgis-expand` (measured: the
layer list had the 2D view before the expand was opened). Outside the map it needs `reference-element`. Without a
view the component renders but shows nothing, and no error is raised.

### Concept 2: Placement is a slot

Corners are slots: `top-left`, `top-right`, `bottom-left`, `bottom-right`, and the `-start`/`-end` variants. Two
components in the same slot stack: measured, a search and a legend in `top-right` sat one above the other without
overlapping. There is no `position` property.

### Concept 3: What 5.2 adds

- `arcgis-search`: `hide-sources-menu` hides the source picker even with several sources; `await onSourcesReady()`
  waits for the default sources. On a `LayerSearchSource`, `searchMode` (`"simple"`, `"starts-with"`,
  `"full-text-simple"`, `"full-text-starts-with"`) replaces the deprecated `exactMatch`.
- `arcgis-expand`: `modal-disabled` (beta) keeps the map usable while a `mode="drawer"` expand is open; it becomes
  the default in 6.0.
- The legend is redesigned (more compact); a bound legend still follows layers and renderers with no wiring.

## Common Pitfalls (Top 3)

### Pitfall 1: Using a deprecated widget or view model

```typescript
// ❌ Anti-pattern
import Legend from "@arcgis/core/widgets/Legend.js"; // deprecated since 4.34, removed in 6.0
import LegendViewModel from "@arcgis/core/widgets/Legend/LegendViewModel.js"; // deprecated since 5.2
```

```typescript
// ✅ Correct
import "@arcgis/map-components/components/arcgis-legend";
// for a hand-built legend:
import LegendModel from "@arcgis/core/legend/LegendModel.js";
```

**Impact:** both are removed in 6.0. Measured with 5.2.12: `new LegendModel({ view })` reached `state: "ready"` with
1 `activeLayerInfo` and its `legendElements` for a FeatureLayer.

### Pitfall 2: A component with no map, or the wrong selector

```html
<!-- ❌ Anti-pattern: outside the map with no binding, or a selector that does not match -->
<arcgis-map id="myMap" basemap="osm"></arcgis-map>
<arcgis-legend reference-element="#map"></arcgis-legend>
```

```html
<!-- ✅ Correct -->
<arcgis-map id="myMap" basemap="osm"></arcgis-map>
<arcgis-legend reference-element="#myMap"></arcgis-legend>
```

**Impact:** measured with 5.2.12: unbound and mistyped legends both had `view: null` and 0 layers, while the nested
one had the 2D view and 1 layer. The mistyped selector now logs a console error ("Expected property
`referenceElement` to resolve to an <arcgis-map>… but no element matched `#map`"); the unbound legend logs nothing.

### Pitfall 3: Placing components with position

```html
<!-- ❌ Anti-pattern -->
<arcgis-map basemap="osm"><arcgis-legend position="bottom-left"></arcgis-legend></arcgis-map>
```

```html
<!-- ✅ Correct -->
<arcgis-map basemap="osm"><arcgis-legend slot="bottom-left"></arcgis-legend></arcgis-map>
```

**Impact:** measured in `arcgis-widgets-advanced` (5.2.12): with `position`, the component falls into the default
slot, a strip across the top of the map, instead of the corner. No error.

## When to Read references/

| If you need... | Read |
|---|---|
| Component attributes, 5.2 additions, widget → component table | `references/api-detail.md` |
| Placement + binding examples | `references/examples.md` |
| More pitfalls (search sources, expand modal, imports) | `references/pitfalls.md` |

## Related Skills

- `arcgis-core-maps` — the map components bind to
- `arcgis-widgets-advanced` — print, bookmarks, daylight, etc.
- `arcgis-layers` — the layers a legend/layer-list shows

## Reference Samples

- [Components overview](https://developers.arcgis.com/javascript/latest/components/)
- [Widget-to-component transition](https://developers.arcgis.com/javascript/latest/components-transition-plan/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-ran `tests/runtime/casos/arcgis-widgets-ui.ts` on 5.2.12 (11/11). 5.2 is the
  last release with widgets: the view models are now deprecated too, so the skill teaches `LegendModel` (measured:
  ready, 1 layer, its legend elements) instead of `LegendViewModel`. Added the beta `-next` lists (measured: all three
  bind to the map nested in it), `arcgis-search` `hide-sources-menu` and `onSourcesReady()`, `searchMode` instead of
  the deprecated `exactMatch` (measured: `exactMatch: true` reads back as `searchMode: "simple"`, and `searchMode`
  wins when both are set), and `arcgis-expand` `modal-disabled` (measured: without it the drawer covers the map, with
  it the map stays on top). Re-measured: a mistyped `reference-element` now logs a console error (5.1 logged
  nothing); the gallery lists 35 basemaps (31 in 5.1).
- **0.2.0** (2026-10-27): SDK 5.1. Runtime checks in `tests/runtime/casos/arcgis-widgets-ui.ts`. Every example placed
  components with `position`, which they do not have (they land in the default slot); now `slot`. The binding pitfall
  is now measured (unbound and mistyped legends: `view: null`, 0 layers, no error). Removed the false "overlapping
  positions" pitfall (two components in one slot stack, measured), the comment-only ones (widget-only APIs, styles),
  and the generic "import every component" one. Measured that search and the basemap gallery work without an API key
  and that a component inside `arcgis-expand` binds by itself. Corrected the deprecation versions (4.32 to 5.0), the
  `dist/components` import paths, the CDN import that pointed at the deprecated widget, and an `arcgis/topographic`
  basemap in an example that needs a key.
- **0.1.0** (2026-05-31): Initial release.
