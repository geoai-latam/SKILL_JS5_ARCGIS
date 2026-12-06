# API Reference: Interaction

## Table of Contents

- [view.hitTest](#viewhittest)
- [view events](#view-events)
- [promiseUtils.debounce](#promiseutilsdebounce)
- [SketchViewModel](#sketchviewmodel)
- [arcgis-sketch](#arcgis-sketch)
- [Selection (5.2)](#selection-52)

---

## view.hitTest

`hitTest(ScreenPoint | ScreenRect | ScreenPolygon | MouseEvent, options?) => Promise<HitTestResult>`

| Target | Shape | Since |
|---|---|---|
| `ScreenPoint` / click event | `{ x, y }` | 4.x |
| `ScreenRect` | `{ x, y, width, height }` | 5.1 (3D in 5.2) |
| `ScreenPolygon` | `ScreenPoint[]` | 5.2 (2D and 3D) |

| Option | Type | Description |
|---|---|---|
| `include` | layer, graphic, or iterables of them | Only test these (5.0+) |
| `exclude` | same | Skip these (5.0+) |
| `excludeLabels` | `boolean` | Ignore hits on label text (5.2; measured: a label click then returns nothing) |

`results` is ordered top layer first. Each item has a `type`:

| `type` | Extra fields | Comes from |
|---|---|---|
| `"graphic"` | `graphic`, `layer`, `mapPoint` | Feature, Graphics, GeoJSON, CSV, Scene layers; also label hits |
| `"media"` | `element`, `sourcePoint` | MediaLayer |
| `"route"` | `networkFeature` | RouteLayer |
| `"raster"` | `pixelValue`, `bandIds`, `mapPoint` | ImageryLayer / ImageryTileLayer (2D) |
| `"layer"` | `layer` | GaussianSplatLayer (3D, 5.1) |

`graphic.attributes` holds only what the client loaded. For a service FeatureLayer that is the object id plus
renderer, label and popup fields: set `outFields` to read more.

In a SceneView the result also has `ground: { mapPoint, distance }`, always present even when the ground is
excluded; terrain is never an item of `results`.

---

## view events

| Event | Handler arg | Notes |
|---|---|---|
| `click` | `{ x, y, mapPoint, native, ... }` | Single click/tap; `mapPoint` is filled |
| `double-click` | `{ x, y, mapPoint }` | Also zooms; `event.stopPropagation()` to prevent it |
| `pointer-move` | `{ x, y, native }` | Not throttled by the SDK; no `mapPoint` (use `view.toMap(e)`) |

`ClickEvent.pointerType` (5.2): `"mouse" | "touch" | "pen"`. Pass it to `fetchPopupFeatures` so touch gets a larger
tolerance.

`layerView.highlight(target, { name? })`: target is graphics, object ids or, in 2D since 5.2, a `FeatureFilter`
(`where`, `geometry` + `distance`); features that match are highlighted as they load. Not supported in 3D.

`view.on(name, handler)` returns a handle with `.remove()`.

---

## promiseUtils.debounce

`@arcgis/core/core/promiseUtils.js`

`debounce(fn)` returns a function that runs `fn` at most once at a time; calls made while one is pending reject
with an `AbortError` except the last. Check it with `promiseUtils.isAbortError(err)`.

---

## SketchViewModel

`@arcgis/core/widgets/Sketch/SketchViewModel.js`

| Member | Description |
|---|---|
| `new SketchViewModel({ view, layer })` | Draw into a GraphicsLayer (or `SketchLayer`, beta in 5.2; `MapNotesLayer` is deprecated) |
| `create(tool, options?)` | `Promise<void>` that resolves when the tool is ready, not when the shape is done; tool: point, multipoint, polyline, polygon, rectangle, circle, freehandPolyline/Polygon, text, mesh |
| `update(graphics, options?)` | Edit existing graphics |
| `complete()` / `cancel()` | Finish keeping the geometry / abort |
| `on("create" \| "update" \| "delete" \| "undo" \| "redo", cb)` | Events; check `event.state` |
| `destroy()` | Removes listeners; leaves the drawn graphics in the layer |

Create event states: `start`, `active`, `complete`, `cancel`. A second `create()` mid-operation fires `cancel` for
the first.

---

## arcgis-sketch

`@arcgis/map-components/components/arcgis-sketch`, placed inside `arcgis-map` / `arcgis-scene`.

| Property / event | Default / note |
|---|---|
| `layer` | Created and added to the map if you don't pass one |
| `creationMode` | `"continuous"` (also `"single"`, `"update"`) |
| `availableCreateTools` | point, polyline, freehandPolyline, polygon, freehandPolygon, rectangle, circle |
| `arcgisCreate` / `arcgisUpdate` | Same payload as the view model's `create` / `update` |
| `addGraphic(s)`, `removeGraphic(s)`, `hasGraphic`, `removeAllGraphics` | 5.2; add/remove in the sketch layer without touching the active operation (no undo step, measured) |
| `canUndo()` / `canRedo()` | 5.2; `Promise<boolean>` |
| `place(mesh)` | 5.2; place a `Mesh` interactively (3D) |
| `activeFillSymbol`, `activeLineSymbol`, `activeVertexSymbol` | 5.2; symbols while drawing (default `null`) |
| `activeCreateToolDrawMode` | 5.2; `"click" \| "freehand" \| "hybrid"` while creating |
| `useViewOptions` | 5.2, beta; take snapping/tooltips/units from `view.options` (see `arcgis-map-tools`) |
| `useLegacyCreateTools` | Deprecated in 5.2 (component default `false`; the view model reported legacy tools `true`) |

---

## Selection (5.2)

| Member | Description |
|---|---|
| `view.selectionManager` | Default `SelectionManager` (beta): `add/remove/replace/toggle(layer, ids \| graphics)`, `clear()`, `count`, `getSelectedFeatures()` |
| `arcgis-selection-toolbar` | Tools `rectangle`, `lasso`, `polygon`, `point` (`hide-*-tool`); `default-operation-type` `add` \| `remove` \| `replace`; `activateTool(name)` returns a `SelectionOperation`; `sources` (default: the map's selectable layers) |
| toolbar events | `arcgisComplete` (`{ aborted, selection, operationType, toolName }`), `arcgisSelectionChange` (only with `sync-while-drawing`), `arcgisClear` |
| `arcgis-selection-list` | Lists the selection by group/layer/feature (`display-mode`); `count`, `clear()`, `goToItem()`, `layer` to show one layer |
| `selectionManager` on either | Pass your own manager to both; otherwise both use the view's |
