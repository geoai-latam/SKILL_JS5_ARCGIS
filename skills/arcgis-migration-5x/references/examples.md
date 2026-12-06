# Examples: Migration to 5.x

## Example 1: The three codemods on a fixture (measured)

**Use case:** see exactly what `@arcgis/codemod` 5.2.12 rewrites before running it on a real repo.

Input `src/ops.ts`:

```typescript
// ❌ Anti-pattern: 5.1 style, deprecated in 5.2
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
import * as projectOperator from "@arcgis/core/geometry/operators/projectOperator.js";
import type Polyline from "@arcgis/core/geometry/Polyline.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";

export async function run(line: Polyline) {
  const options: bufferOperator.ExecuteOptions = { unit: "meters" };
  if (!projectOperator.isLoaded()) await projectOperator.load();
  const p = projectOperator.execute(line, new SpatialReference({ wkid: 3857 }));
  return [bufferOperator.execute(line, 250, options), p];
}
```

After `npx @arcgis/codemod run geometry-operator-renames src`:

```typescript
import { type BufferExecuteOptions, bufferExecute } from "@arcgis/core/geometry/operators/bufferOperator.js";
import { projectIsLoaded, projectLoad, projectExecute } from "@arcgis/core/geometry/operators/projectOperator.js";
import type Polyline from "@arcgis/core/geometry/Polyline.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";

export async function run(line: Polyline) {
  const options: BufferExecuteOptions = { unit: "meters" };
  if (!projectIsLoaded()) await projectLoad();
  const p = projectExecute(line, new SpatialReference({ wkid: 3857 }));
  return [bufferExecute(line, 250, options), p];
}
```

After `refactor-out-esri-namespace` on `function describe(g: __esri.Geometry, fs: __esri.FeatureSet, p: __esri.MapViewProperties)`:

```typescript
import type { MapViewProperties } from "@arcgis/core/views/MapView";
import type FeatureSet from "@arcgis/core/rest/support/FeatureSet";
import type Geometry from "@arcgis/core/geometry/Geometry";

export function describe(g: Geometry, fs: FeatureSet, p: MapViewProperties): string {
  return `${g.type} ${fs.features.length} ${p.zoom}`;
}
```

After `normalize-calcite-icon-names` on a `.tsx` file:

```html
<!-- before --> <calcite-button iconStart="i3dGlasses" iconEnd="arrowLeft10">Go</calcite-button>
<!-- after  --> <calcite-button iconStart="3d-glasses" iconEnd="arrow-left-10">Go</calcite-button>
```

**Notes:**

- Timings on the fixture (5 files): 8.5 s, 3.1 s and 11.5 s, plus ~35 s for the first `npx` download.
- The `__esri` codemod writes specifiers without `.js`; Vite and TypeScript (bundler resolution) accept them.
- The icon codemod left `button.iconStart = "layerZoomTo"`, `setAttribute("icon-end", "arrowLeft10")` and an
  `innerHTML` template untouched, even with Calcite's types loaded.

---

## Example 2: Audit what is left

**Use case:** a to-do list with `file:line` of every deprecated API, including in plain `.js` files.

```sh
npx @arcgis/codemod deprecations audit-usages src --esri-only
npx @arcgis/codemod deprecations audit-usages src --esri-only --json > deprecations.json
```

Measured output on a fixture with widgets, view popup, workers, intl and `MapNotesLayer` (excerpt):

```text
@arcgis/core widgets - high priority (2)
    Legend (1)        src/legacy.ts:16:17
    TimeSlider (1)    src/legacy.ts:17:5
Maps SDK for JavaScript (8)
    loaderUrl, MapNotesLayer, openPopup, popup, popupEnabled, ui, widthBreakpoint, workers
@arcgis/core translation utils (1)
    fetchMessageBundle (1)   src/legacy.ts:19:22
Deprecations: 12 usages across 1 file from 1 package.
```

---

## Example 3: Widget app → components

**Use case:** a 4.x/5.x `MapView` with widgets added through `view.ui`.

```typescript
// ❌ Anti-pattern: deprecated in 5.2, removed in 6.0
import MapView from "@arcgis/core/views/MapView.js";
import Map from "@arcgis/core/Map.js";
import Legend from "@arcgis/core/widgets/Legend.js";

const view = new MapView({ container: "viewDiv", map: new Map({ basemap: "topo-vector" }) });
view.ui.add(new Legend({ view }), "bottom-left");
view.popupEnabled = false;
```

```html
<arcgis-map basemap="topo-vector" center="-74.08,4.6" zoom="11" popup-disabled>
  <arcgis-legend slot="bottom-left"></arcgis-legend>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend";

const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
console.log(el.view.zoom, el.popupDisabled); // the MapView is still there for Core API work
```

**Notes:** `el.view` is still a `MapView`; layers, queries and `goTo` stay the same. Only the UI moves to components.

---

## Example 4: View popup → popup component

```typescript
import "@arcgis/map-components/components/arcgis-map";

// Markup: <arcgis-map popup-component-enabled basemap="osm"></arcgis-map>
const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
await el.openPopup({ title: "Lote 7", content: "Área: 420 m²", location: el.view.center });
console.log(el.popupElement?.tagName, el.popupElement?.open); // "ARCGIS-POPUP" true (measured)
```

---

## Example 5: AMD on the CDN → `$arcgis.import`

```html
<script type="module" src="https://js.arcgis.com/5.2/"></script>
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11"></arcgis-map>
<script type="module">
  const [FeatureLayer] = await $arcgis.import(["@arcgis/core/layers/FeatureLayer.js"]);
  const el = document.querySelector("arcgis-map");
  await el.viewOnReady();
  el.map.add(new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" }));
</script>
```

**Notes:** measured in Chromium with `https://js.arcgis.com/5.2/`: `require(["esri/Map"])` still resolves and logs
nothing; `$arcgis.import("@arcgis/core/Map.js")` resolves too. `<arcgis-measurement>` stays undefined.

---

## Example 6: intl message bundles → `fetch()`

```typescript
// Your own app strings; the SDK's widget translations go away with the widgets.
const locale = document.documentElement.lang || navigator.language;
async function messages(base: string): Promise<Record<string, string>> {
  for (const l of [locale, locale.split("-")[0], "en"]) {
    const r = await fetch(`${base}/main_${l}.json`);
    if (r.ok) return (await r.json()) as Record<string, string>;
  }
  return {};
}
const t = await messages("/t9n");
document.title = t.title ?? document.title;
```

**Notes:** measured: `createJSONLoader` + `fetchMessageBundle` still load the bundle in 5.2.12 without a warning;
the replacement is a plain request you control.
