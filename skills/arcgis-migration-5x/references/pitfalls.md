# Extended Pitfalls: Migration to 5.x

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact.
> Measured with SDK 5.2.12 in `tests/runtime/casos/arcgis-migration-5x.ts` (Chromium) and with
> `@arcgis/codemod` 5.2.12 (Node 24.22) on a TypeScript fixture.

## Pitfall 1: Waiting for console warnings to find deprecations

### Anti-pattern

```typescript
// ❌ Anti-pattern: "the console is clean, the upgrade is done"
view.popupEnabled = false;
const w = view.widthBreakpoint;
```

### Correct

```sh
npx tsc --noEmit
npx @arcgis/codemod deprecations audit-usages src --esri-only
```

### Impact

Measured: 13 deprecated APIs exercised, 4 warned (`new Legend()`, `new MapNotesLayer()`, `bufferOperator.execute`,
`<arcgis-time-slider>`). Silent: `view.popupEnabled`, `view.popup`, `view.openPopup()`, `el.popup`, `view.ui`,
`widthBreakpoint`, `esriConfig.workers.loaderUrl`, `intl.createJSONLoader`/`fetchMessageBundle` and CDN `require()`.
The warnings that do appear are once per class (`warnOnce`), so a second widget of the same type adds nothing.

---

## Pitfall 2: `popupComponentEnabled` set after the view exists

### Anti-pattern

```typescript
// ❌ Anti-pattern
const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
el.popupComponentEnabled = true;
await el.openPopup({ title: "x", location: el.view.center });
```

### Correct

```html
<arcgis-map popup-component-enabled basemap="osm"></arcgis-map>
```

### Impact

Measured: with the property set after `viewOnReady()`, `popupElement` was an `arcgis-popup` but `open` stayed
`false` after `openPopup()`. With the attribute in the markup, `open` was `true`.

---

## Pitfall 3: Copying the README's operator example

### Anti-pattern

```typescript
// ❌ Anti-pattern
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: bufferOperator.Options = { unit: "meters" };
```

### Correct

```typescript
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: BufferExecuteOptions = { unit: "meters" };
```

### Impact

`bufferOperator` never exported `Options` (it was `ExecuteOptions`). From that input the codemod produced
`import { type Options, bufferExecute }` → TS2305. From `ExecuteOptions` it produced `BufferExecuteOptions` correctly.

---

## Pitfall 4: Running the codemod on Node 22 or on JavaScript

### Anti-pattern

```sh
# ❌ Node 22, a .js codebase
npx @arcgis/codemod run geometry-operator-renames
```

### Correct

```sh
# Node 24 (the README requirement), TypeScript sources; for .js use the audit and fix by hand
npx @arcgis/codemod deprecations audit-usages src --esri-only
```

### Impact

The codemods read and write `.ts`/`.tsx` only ("This codemod operates exclusively on TypeScript files"). The audit
is the tool for JS projects.

---

## Pitfall 5: Expecting the icon codemod to fix icons set from code

### Anti-pattern

```typescript
// ❌ Anti-pattern: not rewritten by normalize-calcite-icon-names
const action = document.createElement("calcite-action");
action.icon = "zoomInFixed";
```

### Correct

```typescript
const action = document.createElement("calcite-action");
action.icon = "zoom-in-fixed";
```

### Impact

Measured: the codemod rewrote JSX attributes only; DOM property assignments, `setAttribute` and HTML in template
strings were left as they were. They still render in Calcite 5.2.2 (camelCase is accepted), but the normalization
targets their removal.

---

## Pitfall 6: Treating `arcgis-measurement` as deprecated

### Anti-pattern

```html
<!-- ❌ Anti-pattern: removed in 5.2 without a deprecation period -->
<arcgis-measurement slot="top-right"></arcgis-measurement>
```

### Correct

```html
<arcgis-distance-measurement-2d slot="top-right"></arcgis-distance-measurement-2d>
<arcgis-area-measurement-2d slot="top-right"></arcgis-area-measurement-2d>
```

### Impact

On npm the import path no longer resolves (build error). On the 5.2 CDN the tag is never defined
(`customElements.get("arcgis-measurement")` → `undefined`, measured) and renders nothing, with no error.

---

## Pitfall 7: Replacing `MapNotesLayer` in a web map without the flag

### Anti-pattern

```typescript
// ❌ Anti-pattern: deprecated, warns
import MapNotesLayer from "@arcgis/core/layers/MapNotesLayer.js";
const notes = new MapNotesLayer();
```

### Correct

```typescript
import SketchLayer from "@arcgis/core/layers/SketchLayer.js"; // beta
const notes = new SketchLayer();
```

### Impact

Measured: `new SketchLayer()` builds (`type: "sketch"`) with no warning. Reading SketchLayers from a saved web map
goes through `layersCreator`, which checks `esriConfig.has["sketch-layer-enabled"]` (default `false`): set it in
`window.esriConfig = { has: { "sketch-layer-enabled": true } }` before the SDK loads if your maps contain them
(read in the source; not measured with a real item).

---

## Pitfall 8: `__esri` in JSDoc or computed types

### Anti-pattern

```typescript
// ❌ Anti-pattern: the codemod warns and skips these
/** @param g {__esri.Geometry} */
type Props = __esri.MapViewProperties["center"];
```

### Correct

```typescript
import type { MapViewProperties } from "@arcgis/core/views/MapView.js";
type Props = MapViewProperties["center"];
```

### Impact

The README lists JSDoc, complex computed types and unresolvable symbols as manual cases. `__esri` is deprecated since
5.0 and removed in 6.0.

---

## Pitfall 9: The `isESM` strike-through

### Anti-pattern

Leaving `esriConfig.workers.loaderUrl` because "`isESM` is deprecated too".

### Correct

Author the worker as an ES module and open it with `open(url, { isESM: true })` from
`@arcgis/core/core/workers.js`. `isESM` is tagged `@deprecated` only because it is temporary: in 6.0 ESM is the only
mode and the option goes away.

### Impact

The AMD settings are silent in 5.2 (measured) and gone in 6.0; the editor strike-through on `isESM` is expected.

---

## Pitfall 10: Mixing Calcite versions

### Anti-pattern

```sh
# ❌ Anti-pattern: Calcite pinned from a 5.1 project
npm install @arcgis/map-components@5.2 @esri/calcite-components@5.1.2
```

### Correct

```sh
npm install @arcgis/map-components@5.2 @esri/calcite-components@^5.2.2
```

### Impact

`@arcgis/map-components` 5.2.12 declares `@esri/calcite-components: ^5.2.2` as a **peer dependency**: 5.1.2 does not
satisfy it, and the components inside the map (popup, layer list…) are built against 5.2. Calcite's release notes
recommend `^5.2.0` with SDK 5.2.
