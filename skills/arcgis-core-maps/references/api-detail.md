# API Reference: Core Maps

## Table of Contents

- [Map](#map)
- [MapView](#mapview)
- [SceneView](#sceneview)
- [arcgis-map / arcgis-scene (components)](#arcgis-map--arcgis-scene-components)

---

## Map

`@arcgis/core/Map.js`

### Constructor

| Signature | Description |
|---|---|
| `new Map(properties?)` | Creates the map data model |

### Properties

| Property | Type | Default | Description |
|---|---|---|---|
| `basemap` | `string \| Basemap` | `null` | Basemap style id (e.g. `"arcgis/topographic"`) |
| `ground` | `string \| Ground` | `null` | Elevation; `"world-elevation"` for 3D terrain |
| `layers` | `Collection<Layer>` | `[]` | Operational layers |

---

## MapView

`@arcgis/core/views/MapView.js` — 2D rendering.

### Properties

| Property | Type | Default | Description |
|---|---|---|---|
| `container` | `string \| HTMLElement` | — | DOM id or element |
| `map` | `Map` | — | The map model |
| `center` | `number[] \| Point` | — | `[lon, lat]` |
| `zoom` | `number` | — | Zoom level |
| `extent` | `Extent` | — | Initial extent (alternative to center/zoom) |

### Methods

| Method | Returns | Description |
|---|---|---|
| `when(cb?)` | `Promise<MapView>` | Resolves when the view is ready |
| `goTo(target, options?)` | `Promise<void>` | Animate to a geometry/extent/camera |
| `hitTest(target)` | `Promise<HitTestResult>` | What is under a screen point, `ScreenRect` or (5.2) `ScreenPolygon` |

### Deprecated in 5.2 (removed in 6.0)

| Member | Use instead |
|---|---|
| `popup`, `popupEnabled`, `openPopup()`, `closePopup()` | `popupElement`, `popupDisabled`, `openPopup()`, `closePopup()` on `arcgis-map`/`arcgis-scene` (`popup-component-enabled`) |
| `breakpoints`, `widthBreakpoint`, `heightBreakpoint`, `orientation` | A `ResizeObserver` on the container/element |

Measured with 5.2.12: none of these logs a deprecation warning at runtime; only the types flag them.

---

## SceneView

`@arcgis/core/views/SceneView.js` — 3D rendering. Shares most of `MapView` plus:

### Properties

| Property | Type | Description |
|---|---|---|
| `camera` | `Camera` | `{ position: {longitude, latitude, z}, tilt, heading }` |
| `qualityProfile` | `"low" \| "medium" \| "high"` | Rendering quality |
| `environment` | `SceneViewEnvironment` | Lighting, atmosphere, stars |
| `timeZone` | `string` | 5.2: `"system"` (default), `"unknown"` (each layer's) or an IANA zone |

---

## arcgis-map / arcgis-scene (components)

`@arcgis/map-components/components/arcgis-map` (and `arcgis-scene`).

### Attributes / Properties

| Attribute | Type | Description |
|---|---|---|
| `basemap` | `string` | Basemap style id |
| `center` | `string` | `"lon,lat"` |
| `zoom` | `string` | Zoom level |
| `item-id` | `string` | Webmap/Webscene portal item id |
| `popup-component-enabled` | `boolean` | Use the `arcgis-popup` component (beta) as the default popup |
| `popup-disabled` | `boolean` | Do not open the popup on click |
| `attribution-mode` | `"light" \| "dark" \| "auto"` | `"auto"` (5.2) follows the nearest Calcite mode |
| `focus-region-visible` | `boolean` | 5.2: show the keyboard focus region |
| `focus-region-shortcut-enabled` | `boolean` | 5.2: force the `Shift`+`Alt`+`O` shortcut on or off |
| `time-zone` | `string` | On `arcgis-scene` since 5.2 (on `arcgis-map` before) |

### Events

| Event | Detail | Description |
|---|---|---|
| `arcgisViewReadyChange` | `null` | The view became ready: read `el.view` |
| `arcgisViewReadyError` | `null` | The view could not be created |
| `arcgisViewChange` | `null` | Viewpoint changed (pan/zoom) |
| `arcgisViewClick` | click event | Same as `view.on("click")` |
| `arcgisViewFocusRegionSelect` | `FocusRegionSelectEvent` | 5.2: `Enter`/`Space` in the focus region; `detail.preventDefault()` skips the default popup |

| Member | Description |
|---|---|
| `view` | The `MapView`; exists before it is ready |
| `ready` | `true` once the view is ready |
| `viewOnReady()` | Promise that resolves when the view is ready |
| `popupElement` | The `arcgis-popup` (beta) when `popup-component-enabled` |
| `openPopup(options)` / `closePopup()` | Open/close the popup (`title`, `content`, `location`, `features`) |
| `focusRegion` | 5.2: the focus region as a `ScreenRect`, `null` while hidden |
| `fetchPopupFeatures(target, options?)` | Features for a point or `ScreenRect` (e.g. the focus region) |

Keyboard (5.2): arrows pan, `Alt`+arrow pans less, `Shift`+arrow more; `Shift`+`Alt`/`Option`+`O` toggles the
focus region and `Shift`+`Alt`+Up/Down resizes it.
