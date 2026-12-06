# API Reference: Layers

## Table of Contents

- [FeatureLayer](#featurelayer)
- [Query](#query)
- [OutDistance (5.2)](#outdistance-52)
- [SketchLayer (5.2, beta)](#sketchlayer-52-beta)
- [Other layer types](#other-layer-types)

---

## FeatureLayer

`@arcgis/core/layers/FeatureLayer.js`

| Property | Type | Description |
|---|---|---|
| `url` | `string` | Feature service layer URL |
| `outFields` | `string[]` | Attributes the view loads (not a query limit) |
| `definitionExpression` | `string` | Server-side filter for drawing; reaches queries only via `createQuery()` |
| `popupTemplate` | `PopupTemplate` | Popup configuration |
| `renderer` | `Renderer` | Symbology |
| `timeInfo` | `TimeInfo` | 5.2: settable after `load()`; `fullTimeExtent` is not recomputed |
| `capabilities.query.supportsOutDistance` | `boolean` | 5.2: the server honors `Query.outDistance` |

| Method | Returns | Description |
|---|---|---|
| `createQuery()` | `Query` | `where` = definitionExpression or `1=1`, `returnGeometry: true`, `outFields: ["*"]` |
| `queryFeatures(query?)` | `Promise<FeatureSet>` | Capped at `maxRecordCount`; check `exceededTransferLimit` |
| `queryFeatureCount(query?)` | `Promise<number>` | Count matches |
| `queryRelatedFeatures(query)` | `Promise<Record<number, FeatureSet>>` | Related records |
| `load()` | `Promise<Layer>` | Load metadata |

---

## Query

`layer.createQuery()` returns a `Query` (`@arcgis/core/rest/support/Query.js`). A `new Query()` starts with
`returnGeometry: false` and `outFields: null`, and ignores the layer's `definitionExpression`.

| Property | Type | Description |
|---|---|---|
| `where` | `string` | SQL filter |
| `outFields` | `string[]` | Attributes to return |
| `returnGeometry` | `boolean` | Include geometry |
| `orderByFields` | `string[]` | Sort, e.g. `["POP DESC"]` |
| `start` / `num` | `number` | Pagination offset / page size |
| `geometry` + `spatialRelationship` | `Geometry` | Spatial filter |
| `outDistance` | `OutDistance` | 5.2: sort by distance and return `Graphic.distance` |

---

## OutDistance (5.2)

`@arcgis/core/rest/support/OutDistance.js`. Service-backed `FeatureLayer` only, where `supportsOutDistance` is `true`.

| Property | Type | Description |
|---|---|---|
| `returnDistance` | `boolean` | Fill `Graphic.distance` (measured: a distance came back even without it) |
| `order` | `"ascending" \| "descending" \| null` | Nearest or farthest first |
| `outDistanceUnit` | `"meters" \| "kilometers" \| "feet" \| "miles" \| "nautical-miles" \| "us-nautical-miles"` | Rejected on a WGS84 service; default: unit of `outSpatialReference`, else of the service |
| `referenceGeometry` | `Geometry` | Measure from here instead of `query.geometry` |

`Graphic.distance` (`number | null`) holds the value. It is planar in the service's spatial reference (measured).

---

## SketchLayer (5.2, beta)

`@arcgis/core/layers/SketchLayer.js`, `type: "sketch"`. A `GraphicsLayer`-like layer whose `graphics` (points,
lines, polygons, multipoints, text in one collection) are saved in a WebMap. Replaces the deprecated
`MapNotesLayer`. Not supported in a SceneView or by the Legend. Existing sketches in web maps and Map Notes items load
as `MapNotesLayer` unless `globalThis.esriConfig = { has: { "sketch-layer-enabled": true } }` runs **before** the SDK
modules load.

---

## Other layer types

| Class | Module | Source |
|---|---|---|
| `GeoJSONLayer` | `layers/GeoJSONLayer.js` | GeoJSON URL or Blob URL (WGS84); adds an `__OBJECTID` field |
| `CSVLayer` | `layers/CSVLayer.js` | CSV; detects `lat`/`lon`-style names, else `latitudeField`/`longitudeField` |
| `GraphicsLayer` | `layers/GraphicsLayer.js` | Client-side graphics |
| `TileLayer` | `layers/TileLayer.js` | Cached tile service |
