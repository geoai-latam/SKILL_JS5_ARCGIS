# API Reference: Advanced Layers

## Table of Contents

- [WMSLayer / WFSLayer / KMLLayer](#wmslayer--wfslayer--kmllayer)
- [MapImageLayer](#mapimagelayer)
- [CatalogLayer](#cataloglayer)
- [GeospatialPDFLayer (5.2, beta)](#geospatialpdflayer-52-beta)
- [DynamicWorkspaceLayer (5.2)](#dynamicworkspacelayer-52)

---

## WMSLayer / WFSLayer / KMLLayer

| Class | Module | Notes |
|---|---|---|
| `WMSLayer` | `layers/WMSLayer.js` | `sublayers: [{ name }]`; rendered images; `allSublayers` after load lists real names |
| `WMTSLayer` | `layers/WMTSLayer.js` | OGC tile matrix sets; `activeLayer` |
| `WFSLayer` | `layers/WFSLayer.js` | `url` + `name` (typename); WFS 2.0.0 + GeoJSON output required; `queryFeatures`/`queryFeatureCount` |
| `OGCFeatureLayer` | `layers/OGCFeatureLayer.js` | `url` (landing page) + `collectionId`; no `queryFeatures` on the layer |
| `KMLLayer` | `layers/KMLLayer.js` | KML/KMZ document URL |

---

## MapImageLayer

`@arcgis/core/layers/MapImageLayer.js`

| Member | Type | Description |
|---|---|---|
| `url` | `string` | MapServer URL |
| `sublayers` | `Collection<Sublayer>` | `{ id, visible, renderer?, definitionExpression? }` |
| `findSublayerById(id)` | `Sublayer` | Look up a sublayer to toggle/style |

---

## CatalogLayer

`@arcgis/core/layers/CatalogLayer.js` (since 4.30)

| Member | Description |
|---|---|
| `url` | FeatureServer (or its catalog sublayer) URL — not a MapServer |
| `load()` | Loads catalog metadata; required before browsing |
| `footprintLayer` | `CatalogFootprintLayer`: one polygon per dataset |
| `dynamicGroupLayer` | `CatalogDynamicGroupLayer`: datasets in view, read-only; `maximumVisibleSublayers` (default 10) |
| `createLayerFromFootprint(graphic)` | Promise of an editable layer for one dataset |
| `reload()` / `reloading` | 5.2 (`ReloadableLayer`): re-read schema and properties; `false` if not loaded or unchanged |

`SubtypeGroupLayer`, `AnnotationFeatureLayer` and `DimensionFeatureLayer` also gained `reload()` in 5.2; the last two
also `save()` / `saveAs()` to a portal item.

---

## GeospatialPDFLayer (5.2, beta)

`@arcgis/core/layers/GeospatialPDFLayer.js`, `type: "geospatial-pdf"`.

| Member | Description |
|---|---|
| `data` | PDF URL (`…/items/<id>/data` for a portal item), a browser `File`, or `new PortalItemData({ portalItem: { id } })` |
| `clippedToNeatline` | `true` hides the page outside the map frame (default `false`) |
| `fullExtent` / `spatialReference` / `tileInfo` | Read from the PDF's georeferencing after `load()` |

Only the first page is used. Not supported by the Legend. In a scene it is draped on the ground.

---

## DynamicWorkspaceLayer (5.2)

`@arcgis/core/rest/layerSources/DynamicWorkspaceLayer.js`, `type: "workspace-layer"`: `workspaceId`, `layerId` (the
`.lyrx` name), `definitionExpression`. Serializes as `{ "type": "workspaceLayer", "workspaceId", "layerId" }`
(checked with 5.2.12).

```typescript
import MapImageLayer from "@arcgis/core/layers/MapImageLayer.js";
import Sublayer from "@arcgis/core/layers/support/Sublayer.js";
import DynamicWorkspaceLayer from "@arcgis/core/rest/layerSources/DynamicWorkspaceLayer.js";

const layer = new MapImageLayer({
  url: "https://host/arcgis/rest/services/Base/MapServer", // supportsDynamicLayers must be true
  sublayers: [new Sublayer({ id: 10, source: new DynamicWorkspaceLayer({ workspaceId: "lyrx_folder", layerId: "WorldCities.lyrx" }) })],
});
```
