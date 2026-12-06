---
name: arcgis-core-maps
description: >
  Initialize 2D MapView and 3D SceneView with the ArcGIS Maps SDK for JavaScript
  5.2. Covers the Map object, basemap selection, view navigation (center, zoom,
  camera), the arcgis-map / arcgis-scene Map Components (popup on the component,
  focus region, attributionMode), and the decision between Map Components and the
  Core API. Use this skill whenever the user creates a map or scene, sets a
  basemap, or asks how to display geographic data on the web.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: core
tags:
  - map
  - scene
  - basemap
  - mapview
  - sceneview
requires:
  - arcgis-starter-app
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Core Maps

> **When to use:** Activate this skill whenever the user creates a 2D map or 3D scene, picks a
> basemap, controls the view (center/zoom/camera), or asks whether to use Map Components or the
> Core API.

## Overview

A map in the SDK has two parts: a **`Map`** (the data model — basemap, layers, ground) and a
**view** that renders it — `MapView` for 2D or `SceneView` for 3D.

- **Problem it solves:** getting a correct, performant map or scene on screen with the right API choice.
- **Who it serves:** any web developer starting an ArcGIS app.
- **Pattern it teaches:** model/view separation, and Map-Components-first with Core API as the escape hatch.
- **What it does NOT cover:** adding data layers (see `arcgis-layers`), widgets (see `arcgis-widgets-ui`).

## Quick Start

```typescript
import "@arcgis/map-components/components/arcgis-map";
// <arcgis-map basemap="arcgis/topographic" center="-74.08,4.6" zoom="11"></arcgis-map>
const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady(); // the event carries no detail: read the view from the element
console.log("ready", mapEl.view.zoom);
```

## Decision Tree

1. **Starting a new project or embedding a map quickly?**
   - Yes → **Map Components** (`<arcgis-map>` / `<arcgis-scene>`) — less boilerplate, declarative.
   - No → continue.

2. **Do you need fine-grained programmatic control of the view lifecycle, or a non-DOM context?**
   - Yes → **Core API** (`new MapView(...)` / `new SceneView(...)`).
   - No → Map Components.

3. **Popup, view UI or responsive layout?**
   - Use the component: `popup-component-enabled`, `popupElement`, `popupDisabled`, `openPopup()`.
     `view.popup`, `view.popupEnabled`, `view.openPopup()` and the view breakpoints are deprecated in
     5.2 and go away in 6.0 (Q1 2027), together with widgets and the view UI.

**Default:** Map Components, unless you have a concrete reason for the Core API.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
```

### Dynamic Imports (CDN)

```javascript
const Map = await $arcgis.import("@arcgis/core/Map.js");
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: Map vs View

The `Map` holds `basemap`, `ground`, and `layers`. The view (`MapView`/`SceneView`) binds that
model to a DOM container and handles rendering, navigation, and events. One `Map` can feed
multiple views.

### Concept 2: Basemap identifiers

Pass a basemap style string such as `"arcgis/topographic"`, `"arcgis/imagery"`, or
`"arcgis/navigation"`. These resolve through the basemap styles service and require an API key
set on `esriConfig.apiKey`.

### Concept 3: View readiness

Never use the view before it is ready. With the Core API, `await view.when()`. With Map Components,
`await el.viewOnReady()` or listen for `arcgisViewReadyChange` and read `el.view` (or
`event.target.view`): in 5.2.12 the event's `detail` is still `null`, so `event.detail.view` throws.
`el.view` already exists before that (an object with `ready === false`), so "is it defined?" is not a
readiness check. A view whose container has no height, or whose basemap cannot load, **never**
becomes ready (measured: `when()` still pending after 10–30 s).

### Concept 4: 5.2 moves the popup and the view UI to the component

5.2 is the last release with widgets and with the popup/UI of `MapView`/`SceneView`. On the element:

- `popup-component-enabled` makes the popup an `arcgis-popup` (beta), reachable as `el.popupElement`.
- `popup-disabled` stops it from opening on click.
- `el.openPopup({ title, content, location })` and `el.closePopup()` open and close it.

Measured with 5.2.12: `popupElement` was an `arcgis-popup` right after `viewOnReady()`, and
`el.openPopup()` opened it. The deprecated `view.popup`, `view.popupEnabled` and `view.openPopup()`
still work and log **no** warning; only the types mark them. The view breakpoints (`widthBreakpoint`,
`heightBreakpoint`, `orientation`, `breakpoints`) are deprecated too: use a `ResizeObserver` on the
element.

### Concept 5: Accessibility and theming (new in 5.2)

- **Focus region:** a keyboard-driven area for exploring features. `Shift`+`Alt`/`Option`+`O` toggles
  it (by default only when a popup component is available), `Shift`+`Alt`+Up/Down resizes it, and
  `Enter`/`Space` opens the popup for what is inside. In code: `focusRegionVisible`,
  `focusRegionShortcutEnabled`, the read-only `focusRegion` (a `ScreenRect`, `null` while hidden) and the
  `arcgisViewFocusRegionSelect` event (`event.detail.preventDefault()` replaces the default popup).
  Measured: on a 400×300 map the region is a centered 236×236 rectangle.
- **Keyboard panning:** arrows pan; `Alt`+arrow pans less, `Shift`+arrow more, two arrows diagonally.
- **`attribution-mode="auto"`** follows the nearest Calcite mode; with none it is light (measured:
  `view.attributionMode === "light"`).
- **`timeZone` on `arcgis-scene`/`SceneView`** (it was 2D only): default `"system"` (measured).

## Common Pitfalls (Top 3)

### Pitfall 1: Reading the view from the event detail

```typescript
// ❌ Anti-pattern
el.addEventListener("arcgisViewReadyChange", (e) => {
  console.log((e as CustomEvent).detail.view.zoom);
});
```

```typescript
// ✅ Correct
el.addEventListener("arcgisViewReadyChange", () => {
  console.log(el.view.zoom);
});
// or: await el.viewOnReady(); console.log(el.view.zoom);
```

**Impact:** measured with 5.2.12: `detail` is `null`, the handler throws "Cannot read properties of
null (reading 'view')" and nothing after it runs. The cast to `CustomEvent` is what hides it from
TypeScript.

### Pitfall 2: Forgetting the API key for basemap styles

```typescript
// ❌ Anti-pattern
const map = new Map({ basemap: "arcgis/topographic" }); // no esriConfig.apiKey
```

```typescript
// ✅ Correct
import esriConfig from "@arcgis/core/config.js";
esriConfig.apiKey = import.meta.env.VITE_ARCGIS_API_KEY as string;
const map = new Map({ basemap: "arcgis/topographic" });
```

**Impact:** measured: the style request answers 401, the basemap stays in `loading` and
`view.when()` does not resolve: everything waiting on the view waits forever. For a keyless demo,
`basemap: "osm"` loads.

### Pitfall 3: Using SceneView options on a MapView

```typescript
// ❌ Anti-pattern
const view = new MapView({ container: "viewDiv", map, camera: { tilt: 65 } });
```

```typescript
// ✅ Correct
const view = new SceneView({ container: "viewDiv", map, camera: { tilt: 65 } });
```

**Impact:** `MapView` has no `camera` in its typings, so typed code fails to compile; untyped code
runs and the tilt is ignored (measured: the view is ready, flat, at the given zoom).

## When to Read references/

| If you need... | Read |
|---|---|
| Full Map/MapView/SceneView signatures | `references/api-detail.md` |
| End-to-end examples (2D, 3D, webmap) | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-starter-app` — scaffold the project first
- `arcgis-layers` — add data to the map
- `arcgis-widgets-ui` — add UI components

## Reference Samples

- [intro-mapview](https://developers.arcgis.com/javascript/latest/sample-code/intro-mapview/)
- [intro-sceneview](https://developers.arcgis.com/javascript/latest/sample-code/intro-sceneview/)
- [intro-map-components](https://developers.arcgis.com/javascript/latest/sample-code/intro-map-components/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12: `detail` still `null`, no key or no height still
  never ready. New: the popup on the component (`popup-component-enabled`, `popupElement`, `openPopup()`) with
  the view's popup and breakpoints deprecated (measured: they still work and log no warning); the focus region
  (236×236 on a 400×300 map), keyboard panning, `attributionMode="auto"` (falls back to light) and `timeZone`
  on `SceneView`. The `require()` pitfall now says it goes away in 6.0.
- **0.2.0** (2026-10-27): SDK 5.1. The Quick Start threw: `arcgisViewReadyChange` has a `null` detail, so
  `event.detail.view` fails (measured); now `viewOnReady()` / `el.view`. No API key → 401 and a view that never
  becomes ready (not just a grey canvas); a zero-height container also never becomes ready; swapped
  `center` lands in Antarctica, not off Africa. Run in `tests/runtime/casos/arcgis-core-maps.ts`.
- **0.1.0** (2026-05-31): Initial release.
