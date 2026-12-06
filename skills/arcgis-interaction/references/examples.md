# Examples: Interaction

## Example 1: Identify a clicked feature from a service layer

**Use case:** show a name from the feature under the cursor.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const states = new FeatureLayer({ url: "https://.../USA/MapServer/2", outFields: ["state_name"] });
view.map?.add(states);
view.on("click", async (event) => {
  const { results } = await view.hitTest(event, { include: [states] });
  const hit = results.find((r) => r.type === "graphic");
  if (hit?.type === "graphic") console.log(hit.graphic.attributes.state_name);
});
```

**Notes:**

- Without `outFields`, the hit only carries `objectid` (measured).
- `include` keeps other layers out; results come top layer first.

---

## Example 2: Draw a polygon

**Use case:** capture an area of interest.

```typescript
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";

const layer = new GraphicsLayer();
view.map?.add(layer);
const sketch = new SketchViewModel({ view, layer });
sketch.on("create", (e) => { if (e.state === "complete") console.log(e.graphic?.geometry); });
void sketch.create("polygon");
```

**Notes:**

- Only handle `complete`; `active` fires once per vertex and cursor move.
- Starting another `create()` cancels this one (`state: "cancel"`).

---

## Example 3: Hover highlight without flooding hitTest

**Use case:** highlight the feature under the pointer.

```typescript
import * as promiseUtils from "@arcgis/core/core/promiseUtils.js";

const layerView = await view.whenLayerView(myLayer);
let current: { remove(): void } | undefined;
const hover = promiseUtils.debounce(async (e: { x: number; y: number }) => {
  const hit = (await view.hitTest(e, { include: [myLayer] })).results.find((r) => r.type === "graphic");
  current?.remove();
  current = hit?.type === "graphic" ? layerView.highlight(hit.graphic) : undefined;
});
const handle = view.on("pointer-move", (e) => {
  hover(e).catch((err) => { if (!promiseUtils.isAbortError(err)) throw err; });
});
// handle.remove() on cleanup
```

**Notes:**

- The SDK delivers every move; `debounce` keeps one hitTest in flight.
- Swallow `AbortError`: it is the expected result for the skipped calls.

---

## Example 4: SceneView click on terrain

**Use case:** get the clicked ground location in 3D.

```typescript
sceneView.on("click", async (event) => {
  const response = await sceneView.hitTest(event);
  if (response.results.length === 0) console.log("terrain at", response.ground.mapPoint);
});
```

---

## Example 5: Box selection with the 5.2 components

**Use case:** let the user drag a rectangle or lasso to select, and list what was selected.

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11">
  <arcgis-selection-toolbar slot="top-right"></arcgis-selection-toolbar>
  <arcgis-selection-list slot="bottom-left"></arcgis-selection-list>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-selection-toolbar";
import "@arcgis/map-components/components/arcgis-selection-list";

const toolbar = document.querySelector("arcgis-selection-toolbar")!;
toolbar.addEventListener("arcgisComplete", (event) => {
  if (!event.detail.aborted) console.log(event.detail.toolName, event.detail.selection);
});
await toolbar.componentOnReady();
await toolbar.activateTool("rectangle"); // or "lasso", "polygon", "point"
```

**Notes:**

- Both components use the view's `selectionManager` (measured: same object), so a selection made in code with
  `view.selectionManager.replace(layer, ids)` shows up in the list too.
- `sources` defaults to the map's selectable layers; set it to limit what can be selected.

---

## Example 6: Everything inside a screen rectangle, without a UI

**Use case:** a custom "select in box" from two screen corners.

```typescript
const rect = { x: 100, y: 80, width: 200, height: 120 }; // ScreenRect (5.1)
const { results } = await view.hitTest(rect, { include: [myLayer], excludeLabels: true });
const graphics = results.flatMap((r) => (r.type === "graphic" ? [r.graphic] : []));

const lasso = [{ x: 100, y: 80 }, { x: 300, y: 90 }, { x: 200, y: 220 }]; // ScreenPolygon (5.2)
const inLasso = (await view.hitTest(lasso, { include: [myLayer] })).results.length;
```

**Notes:**

- Measured: a rect or polygon over two features returned 2 hits; a triangle over one, 1.
- Same attribute caveat as Example 1: only what `outFields` loaded.
