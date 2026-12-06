---
name: arcgis-advanced-layers
description: >
  Add OGC and dynamic map service layers with the ArcGIS Maps SDK for JavaScript
  5.2: WMSLayer, WMTSLayer, WFSLayer (WFS 2.0.0 + GeoJSON only), OGCFeatureLayer
  (OGC API Features), KMLLayer, MapImageLayer (with sublayers), and CatalogLayer
  (a catalog layer in a FeatureServer), plus GeospatialPDFLayer (5.2, beta) and
  .lyrx sources through DynamicWorkspaceLayer (5.2). Use this skill when the user
  integrates OGC/third-party services, a national spatial-data portal, dynamic
  MapServer sublayers, KML, a geospatial PDF, or a catalog service.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: layers
tags:
  - wms
  - wfs
  - mapimagelayer
  - cataloglayer
  - ogc
requires:
  - arcgis-layers
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Advanced Layers

> **When to use:** Activate this skill whenever the user integrates OGC services (WMS/WFS/KML),
> dynamic MapImageLayer sublayers, or the new CatalogLayer.

## Overview

Beyond feature data, the SDK consumes OGC standards, dynamic map services, and catalog services.

- **Problem it solves:** bringing third-party and server-rendered data into a map.
- **Who it serves:** developers integrating external/enterprise GIS services.
- **Pattern it teaches:** match the layer class to the protocol; control sublayer visibility.
- **What it does NOT cover:** hosted feature data (see `arcgis-layers`) or 3D (see `arcgis-3d-layers`).

## Quick Start

```typescript
import WMSLayer from "@arcgis/core/layers/WMSLayer.js";
const layer = new WMSLayer({ url: "https://demo.mapserver.org/cgi-bin/wms", sublayers: [{ name: "cities" }] });
map.add(layer);
```

## Decision Tree

1. **What protocol/service?**
   - WMS (server-rendered images) → `WMSLayer`.
   - WMTS (pre-cached OGC tiles) → `WMTSLayer`.
   - WFS (vector features) → `WFSLayer`, **only** if the server speaks WFS 2.0.0 and offers GeoJSON
     output. A WFS 1.x-only server will not load.
   - OGC API – Features (`/collections/{id}`) → `OGCFeatureLayer` with `url` + `collectionId`.
   - KML/KMZ → `KMLLayer`.
   - Dynamic ArcGIS MapServer → `MapImageLayer` (toggle `sublayers`).
   - Many datasets in one service → `CatalogLayer` (since 4.30), pointed at a **FeatureServer**
     that contains a catalog layer. A MapServer is rejected ("There is no Catalog Layer in the service").
   - Georeferenced PDF (topographic sheet, emergency map) → `GeospatialPDFLayer` (5.2, beta), `data` = the
     PDF URL, a `File`, or a `PortalItemData`. Rendered on the client; no image service needed.
   - WCS / imagery → see `arcgis-imagery`.

**Default:** `MapImageLayer` for ArcGIS MapServers; the OGC class that matches the standard otherwise.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import MapImageLayer from "@arcgis/core/layers/MapImageLayer.js";
```

### Dynamic Imports (CDN)

```javascript
const MapImageLayer = await $arcgis.import("@arcgis/core/layers/MapImageLayer.js");
```

### Map Components (recommended for new projects)

```typescript
// Create the layer with the Core API, then add it to the component's map.
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: OGC layer classes

`WMSLayer` renders server images; `WFSLayer` pulls vector features (queryable client-side);
`OGCFeatureLayer` reads OGC API – Features; `KMLLayer` renders KML/KMZ.

Two things fail without an error, both measured with SDK 5.2.12:

- A `WMSLayer` sublayer `name` that is not in the GetCapabilities still resolves `load()` with
  `loadError = null` and draws nothing. Load the layer **without** `sublayers` once and read
  `layer.allSublayers.map((s) => s.name)` to get the real names.
- `OGCFeatureLayer` has no `queryFeatures()` on the layer: query through its layer view
  (`(await view.whenLayerView(layer)).queryFeatures()`).

### Concept 2: MapImageLayer sublayers

A `MapImageLayer` exposes `sublayers`, each with `id` and `visible`. The service renders the
requested sublayers into a dynamic image — toggle visibility without re-creating the layer.

Declaring `sublayers` in the constructor **replaces** the service's list: on the USA sample
service, two declared sublayers leave the layer with 2 sublayers instead of 4. List every sublayer
you want to keep, or omit `sublayers` and toggle after `load()`. A per-sublayer `renderer` or
`definitionExpression` needs `capabilities.exportMap.supportsDynamicLayers`.

### Concept 3: CatalogLayer (since 4.30)

A catalog layer lives inside a **FeatureServer** and references many datasets. After
`await layer.load()` it has two sublayers: `footprintLayer` (one polygon per dataset) and
`dynamicGroupLayer` (the datasets visible in the view, read-only, up to 10 at a time by default:
`dynamicGroupLayer.maximumVisibleSublayers`). To edit or restyle one dataset, add it to the map with
`await layer.createLayerFromFootprint(footprintGraphic)`.

```typescript
import CatalogLayer from "@arcgis/core/layers/CatalogLayer.js";
const catalog = new CatalogLayer({ url: "https://services3.arcgis.com/TVDq0jswpjtt1Xia/arcgis/rest/services/PNW_Forest_Fuels_Inventory_Status/FeatureServer" });
await catalog.load();
map.add(catalog);
```

### Concept 4: What 5.2 adds here

- **`GeospatialPDFLayer` (beta).** Measured with 5.2.12 on Esri's public sample (item
  `0d8613492b1e4598a5edb111f05be7fd`, 1.5 MB): with the item's `/data` URL it loaded in about 0.9 s, in Web
  Mercator, with `fullExtent` and `tileInfo`. A PDF without georeferencing **rejects** ("pdf does not contain
  supported LGIDict or VP/Measure"), and so does the item URL without `/data` ("Invalid PDF structure"). The whole
  file downloads before drawing; password-protected PDFs are not supported.
- **`DynamicWorkspaceLayer`** (`rest/layerSources/`): a `.lyrx` in a workspace registered on the server, as the
  `source` of a `MapImageLayer` sublayer or the `dynamicDataSource` of a `FeatureLayer`. Needs
  `supportsDynamicLayers`, and it cannot be saved to a web map or portal item.
- **`reload()` / `reloading` on `CatalogLayer` and `SubtypeGroupLayer`** (also Annotation/Dimension). Measured on
  the PNW catalog: `reload()` before `load()` resolved `false`; on the loaded layer `reloading` went `true` and the
  call resolved `false` because the service had not changed. `false` is not an error.

```typescript
import GeospatialPDFLayer from "@arcgis/core/layers/GeospatialPDFLayer.js";

const pdf = new GeospatialPDFLayer({
  data: "https://www.arcgis.com/sharing/rest/content/items/0d8613492b1e4598a5edb111f05be7fd/data",
  clippedToNeatline: true, // hide margins, legend and title outside the map frame
});
await pdf.load(); // rejects if the PDF carries no georeferencing
map.add(pdf);
```

## Common Pitfalls (Top 3)

### Pitfall 1: Expecting client queries on a WMS layer

```typescript
// ❌ Anti-pattern
const wms = new WMSLayer({ url });
await wms.queryFeatures(); // WMS is rendered images, not queryable features
```

```typescript
// ✅ Correct
import WFSLayer from "@arcgis/core/layers/WFSLayer.js";
const wfs = new WFSLayer({ url, name: "ms:cities" }); // WFS 2.0.0 + GeoJSON; `name` is the typename
const count = await wfs.queryFeatureCount();
```

**Impact:** `WMSLayer` has no `queryFeatures()`: it serves images. For click-to-identify on a WMS,
use its popup (GetFeatureInfo, `featureInfoFormat`).

### Pitfall 2: Re-creating MapImageLayer to toggle a sublayer

```typescript
// ❌ Anti-pattern
map.remove(layer);
map.add(new MapImageLayer({ url, sublayers: [{ id: 1, visible: true }] }));
```

```typescript
// ✅ Correct
const sub = layer.findSublayerById(1);
if (sub) sub.visible = true;
```

**Impact:** unnecessary re-fetch and flicker on every toggle.

### Pitfall 3: CORS/SSL on third-party OGC endpoints

```typescript
// ❌ Anti-pattern
new WMSLayer({ url: "http://insecure-host/wms" }); // mixed content / CORS blocked
```

```typescript
// ✅ Correct
new WMSLayer({ url: "https://host/wms" }); // HTTPS + server CORS, or a proxy
```

**Impact:** the layer fails to load due to mixed-content or CORS errors.

## When to Read references/

| If you need... | Read |
|---|---|
| Layer signatures (WMS/WFS/MapImage/Catalog/GeospatialPDF/DynamicWorkspace) | `references/api-detail.md` |
| Sublayer + OGC examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-layers` — hosted feature data basics
- `arcgis-imagery` — imagery services and raster functions
- `arcgis-core-maps` — the map the layers go on

## Reference Samples

- [WMSLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-wms/)
- [MapImageLayer sublayers](https://developers.arcgis.com/javascript/latest/sample-code/layers-mapimagelayer-sublayers/)
- [CatalogLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-cataloglayer/)
- [GeospatialPDFLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-geospatialpdf/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. New Concept 4: `GeospatialPDFLayer` (beta; measured load from Esri's public PDF,
  and the two ways it rejects: no georeferencing, item URL without `/data`), `DynamicWorkspaceLayer` (`.lyrx`
  sublayer source; serialized JSON checked, no public server to run it), and `reload()` on `CatalogLayer` (measured:
  `false` before load and when nothing changed). The Quick Start pointed at a placeholder host; it now uses the
  MapServer demo. All 5.1 measurements re-run on 5.2.12 with the same results (MapServer rejected, 2 of 4
  sublayers, silent wrong WMS name, 12 686 WFS cities, 20 lakes).

- **0.2.0** (2026-10-27): SDK 5.1. `CatalogLayer` is from 4.30 and needs a FeatureServer (a MapServer is
  rejected, measured); footprint/dynamic-group usage; WFS 2.0.0 + GeoJSON requirement; silent wrong WMS name;
  declared `sublayers` replace the service list; `WMTSLayer` and `OGCFeatureLayer`. Every claim run in
  `tests/runtime/casos/arcgis-advanced-layers.ts` against public services.
- **0.1.0** (2026-05-31): Initial release.
