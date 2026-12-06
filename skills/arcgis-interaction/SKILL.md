---
name: arcgis-interaction
description: >
  Handle user-to-map interaction in the ArcGIS Maps SDK for JavaScript 5.2:
  view.hitTest to identify clicked features (typed results, include/exclude,
  excludeLabels, ScreenRect/ScreenPolygon targets, outFields for service layers,
  the SceneView ground), click and pointer-move events with promiseUtils.debounce,
  highlight by FeatureFilter, drawing with SketchViewModel or arcgis-sketch, and
  box/lasso selection with arcgis-selection-toolbar and arcgis-selection-list.
  Use this skill whenever the user clicks/taps the map to select features, draws
  geometries, or builds custom map interactions.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: interaction
tags:
  - hittest
  - pointer-events
  - sketch
  - selection
  - drawing
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Interaction

> **When to use:** Activate this skill whenever the user clicks/taps the map to identify features,
> draws geometries, or wires custom pointer interactions.

## Overview

Interaction turns pointer events into spatial actions: identify what is under the cursor, or draw new shapes.

- **Problem it solves:** connecting user gestures to features and geometries.
- **Who it serves:** developers building selection, identify, and drawing tools.
- **Pattern it teaches:** `view.hitTest` with typed results for identify; `SketchViewModel` / `arcgis-sketch` for drawing.
- **What it does NOT cover:** popups (see `arcgis-popup-templates`) or editing persistence (see `arcgis-editing`).

## Quick Start

```typescript
view.on("click", async (event) => {
  const { results } = await view.hitTest(event, { include: [myLayer] });
  const hit = results.find((r) => r.type === "graphic"); // narrow before reading .graphic
  if (hit?.type === "graphic") console.log(hit.graphic.attributes);
});
```

On a **service** `FeatureLayer`, `hit.graphic.attributes` only carries what the client loaded: measured with 5.2.12,
just `objectid`. Set `outFields` on the layer to the fields you read (or `["*"]`).

## Decision Tree

1. **Identify what the user clicked?**
   - Yes → `view.hitTest(event, { include: [layer] })`, then narrow `r.type === "graphic"`.
   - Need fields from a service layer → `outFields` on the layer, or `layer.queryFeatures` with the object id.

2. **Let the user draw a shape?**
   - Quick UI → `arcgis-sketch` component (it creates and adds its own `GraphicsLayer`).
   - Custom control → `SketchViewModel({ view, layer })`.

3. **Hover or continuous tracking?**
   - Yes → `view.on("pointer-move", ...)` wrapped in `promiseUtils.debounce`.

4. **Select many features at once (box, lasso, list)?**
   - UI → `arcgis-selection-toolbar` + `arcgis-selection-list` (5.2); both use `view.selectionManager`.
   - Code → `view.hitTest(screenRect | screenPolygon)` or `view.selectionManager.replace(layer, ids)`.

**Default:** `hitTest` + `include` + type narrowing for identify; `SketchViewModel` for programmatic drawing.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel.js";
import * as promiseUtils from "@arcgis/core/core/promiseUtils.js";
```

### Dynamic Imports (CDN)

```javascript
const SketchViewModel = await $arcgis.import("@arcgis/core/widgets/Sketch/SketchViewModel.js");
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-sketch";
import "@arcgis/map-components/components/arcgis-selection-toolbar"; // 5.2
import "@arcgis/map-components/components/arcgis-selection-list"; // 5.2
```

## Key Concepts

### Concept 1: hitTest results are typed

`view.hitTest(target, { include?, exclude?, excludeLabels? })` resolves to `{ results }`. The target is a screen
point, a click event, a `ScreenRect` `{ x, y, width, height }` (5.1) or, new in 5.2, a `ScreenPolygon` (an array of
screen points). Measured with 5.2.12: a rect or polygon over two features returned 2 results, a triangle over one
returned 1. In 5.x each item is a
union (`graphic`, `media`, `route`, `raster`, `layer`) with a `type` field, so TypeScript rejects
`results[0].graphic` until you check `type === "graphic"`. Measured with two layers on the same spot: results come
top layer first (`graphic:dibujos, graphic:cuadros`); `include` and `exclude` both filter as documented. Clicking a
**label** returns the labeled feature's graphic, not a separate label object; with `excludeLabels: true` (5.2) the
same click on the label returned nothing, while a click on the symbol still hit. `event.pointerType` (5.2) tells
`"mouse"`, `"touch"` or `"pen"` apart (measured: `"mouse"`).

### Concept 2: SceneView adds the ground

In a `SceneView` the ground is **not** in `results`: measured, a click on empty terrain gives `results: []` and the
hit point in `response.ground.mapPoint`. So filtering 3D results with `include` is about other layers, not terrain.

### Concept 3: SketchViewModel

`SketchViewModel({ view, layer })` draws into a `GraphicsLayer`. `create(tool)` returns a **Promise** in 5.x;
await it before input arrives: measured in 5.2.12, a click sent right after an un-awaited `create("point")` was
lost (no events, 0 graphics), and after `await` it drew 1 point.
Measured event states: a point gives `start, complete`; a polygon `start, active` (once per vertex and cursor
move), then `complete`. Calling `create()` again mid-drawing **cancels** the first (`polygon:cancel`) and starts the
new tool; nothing stacks. `arcgis-sketch` defaults to `creationMode: "continuous"`, so after one shape the tool
stays armed for the next.

In 5.2 `arcgis-sketch` gained `addGraphic(s)`, `removeGraphic(s)`, `hasGraphic`, `canUndo()`/`canRedo()`,
`place(mesh)` (3D) and the `activeFillSymbol`/`activeLineSymbol`/`activeVertexSymbol` overrides. Measured:
`addGraphic` put 1 graphic in the sketch layer and `removeGraphic` took it out; `canUndo()` stayed `false`, so
programmatic adds are not undo steps. `useLegacyCreateTools` is deprecated; `useViewOptions` (beta) is in
`arcgis-map-tools`.

### Concept 4: Selection (5.2 components)

`arcgis-selection-toolbar` (rectangle, lasso, polygon, point tools; add/remove/replace) and `arcgis-selection-list`
(the selected features, grouped by layer) both work on the view's `selectionManager` unless you pass another one.
Measured: both reported the same manager as `view.selectionManager`, the toolbar picked up the map's layer as its
only source, `view.selectionManager.replace(layer, [1])` showed up in the list (`count: 1`), and a rectangle dragged
after `activateTool("rectangle")` selected the feature and fired `arcgisComplete`. To highlight features by a
condition instead of by id, 2D layer views accept a `FeatureFilter` in `highlight()` (5.2; measured: the filter
that matched 2 features changed twice the pixels of the one that matched 1, and `remove()` restored the image).

## Common Pitfalls (Top 3)

### Pitfall 1: Reading attributes a service layer never loaded

```typescript
// ❌ Anti-pattern
const states = new FeatureLayer({ url }); // default outFields
view.on("click", async (e) => {
  const hit = (await view.hitTest(e, { include: [states] })).results[0];
  if (hit?.type === "graphic") console.log(hit.graphic.attributes.state_name); // undefined
});
```

```typescript
// ✅ Correct
const states = new FeatureLayer({ url, outFields: ["state_name", "pop2000"] });
```

**Impact:** measured on the public US states service: the default hit carried 1 field (`objectid`);
with `outFields: ["*"]`, 9 fields and `state_name = "Kansas"`. No error, just `undefined`.

### Pitfall 2: Acting on every sketch event state

```typescript
// ❌ Anti-pattern
sketch.on("create", (e) => save(e.graphic)); // also fires on start/active
```

```typescript
// ✅ Correct
sketch.on("create", (e) => { if (e.state === "complete") save(e.graphic); });
```

**Impact:** measured: a three-vertex polygon fired 4 `active` events before `complete`; even a point fires
`start` first. Each one would save a half-finished geometry.

### Pitfall 3: Running a hitTest on every pointer-move

```typescript
// ❌ Anti-pattern
view.on("pointer-move", async (e) => highlight(await view.hitTest(e)));
```

```typescript
// ✅ Correct
const hover = promiseUtils.debounce(async (e: { x: number; y: number }) => highlight(await view.hitTest(e)));
const handle = view.on("pointer-move", (e) => {
  hover(e).catch((err) => { if (!promiseUtils.isAbortError(err)) throw err; });
});
// later: handle.remove();
```

**Impact:** the SDK does not throttle `pointer-move` (measured: 30 of 30 moves delivered). With 30 quick calls,
plain code ran 30 hitTests; the debounced one resolved 2 and aborted 28 with `AbortError`, which you must swallow.

## When to Read references/

| If you need... | Read |
|---|---|
| hitTest / SketchViewModel signatures | `references/api-detail.md` |
| Identify / draw / select examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-popup-templates` — show info for clicked features
- `arcgis-editing` — persist drawn/edited geometries
- `arcgis-feature-effects` — emphasize the selection

## Reference Samples

- [hitTest](https://developers.arcgis.com/javascript/latest/sample-code/view-hittest/)
- [SketchViewModel](https://developers.arcgis.com/javascript/latest/sample-code/sketch-geometries/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12 (18 checks in `tests/runtime/casos/arcgis-interaction.ts`):
  every 5.1 claim still holds. Added hitTest with `ScreenRect`/`ScreenPolygon` (2 hits over two features) and
  `excludeLabels` (a label click returns nothing), `ClickEvent.pointerType`, `highlight(FeatureFilter)` in 2D, the
  `arcgis-sketch` 5.2 methods (`addGraphic` does not create an undo step) and the new `arcgis-selection-toolbar` /
  `arcgis-selection-list`, measured sharing `view.selectionManager`.

- **0.2.0** (2026-10-27): SDK 5.1. Measured in `tests/runtime/casos/arcgis-interaction.ts`. hitTest results are a
  typed union: narrow `type === "graphic"` (the old `results[0].graphic` fails to compile). New top pitfall: service
  layers return only `objectid` in hits unless `outFields` is set. Two extended pitfalls were false: a SceneView puts
  the ground in `response.ground`, not in `results`, and a second `create()` cancels the first instead of stacking.
  The "do it off-thread" pitfall was filler; replaced by `promiseUtils.debounce` (measured: 2 of 30 hitTests ran).
- **0.1.0** (2026-05-31): Initial release.
