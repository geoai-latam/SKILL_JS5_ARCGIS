# API Reference: Imagery

## Table of Contents

- [ImageryLayer / ImageryTileLayer](#imagerylayer--imagerytilelayer)
- [RasterFunction](#rasterfunction)
- [Mosaic rule](#mosaic-rule)
- [Band statistics (5.2 covariances)](#band-statistics-52-covariances)
- [Oriented imagery and video (5.2)](#oriented-imagery-and-video-52)

---

## ImageryLayer / ImageryTileLayer

| Class | Module | Processing |
|---|---|---|
| `ImageryLayer` | `layers/ImageryLayer.js` | Dynamic (server) — supports raster functions, mosaic rules |
| `ImageryTileLayer` | `layers/ImageryTileLayer.js` | Tiles / COG / CRF, processed in the client (also takes `rasterFunction`) |

Key `ImageryLayer` properties: `url`, `rasterFunction`, `mosaicRule`, `bandIds`, `format`, `serviceRasterInfo`.
`renderingRule` (4.x) is not in the 5.2 typings.

Pixel and catalog access: `identify(params)`, `getSamples(params)`, `fetchPixels(extent, w, h)`,
`queryRasters(query)` (catalog items as a `FeatureSet`).

---

## RasterFunction

`@arcgis/core/layers/support/RasterFunction.js`

| Property | Type | Description |
|---|---|---|
| `functionName` | `string` | e.g. `"NDVI"`, `"Hillshade"`, `"Stretch"` |
| `functionArguments` | `object` | Band ids / parameters |
| `outputPixelType` | `string` | Optional output type |

Chain by setting another `RasterFunction` as the `Raster` argument.

The classic server `"NDVI"` function returns a scaled 0–200 integer (measured: 101 for a real NDVI of
0.015), and its `VisibleBandID`/`InfraredBandID` are 0-based.

---

## rasterFunctionUtils

`@arcgis/core/layers/support/rasterFunctionUtils.js` (since 4.28): helpers that return a
`RasterFunction` with real values. Band ids are 0-based.

| Helper | Parameters |
|---|---|
| `bandArithmeticNDVI` | `{ redBandId, nirBandId, scientificOutput?, raster? }` |
| `bandArithmeticNDWI` / `bandArithmeticMNDWI` / `bandArithmeticNBR` / `bandArithmeticSAVI` / `bandArithmeticEVI` | band ids per index |
| `bandArithmeticCustom` | `{ bandIndexes: "(b4 - b3) / (b4 + b3)" , raster? }` |
| `stretchMinMax` / `stretchStandardDeviation` / `stretchPercentClip` | stretches |
| `colormap` | `{ colorRampName \| colormap, raster }` |
| `threshold` / `computeChange` / `convolution` | analysis |

---

## Mosaic rule

`mosaicRule` (object/`MosaicRule`) controls overlapping raster selection:

| Field | Description |
|---|---|
| `method` | `"esriMosaicAttribute"`, `"esriMosaicLockRaster"`, ... |
| `sortField` / `sortValue` | Ordering by attribute/date |
| `lockRasterIds` | Lock to specific rasters |

---

## Band statistics (5.2 covariances)

`layer.computeStatisticsHistograms(params)` takes `ImageHistogramParameters` (or its properties: `geometry`,
`pixelSize`, `rasterFunction`, `mosaicRule`, `timeExtent`) and resolves to `{ statistics, histograms }`. Each entry
of `statistics` is a `RasterBandStatistics` (`@arcgis/core/layers/raster/types.js`): `min`, `max`, `avg`, `stddev`,
`count`, `sum`, `median`, `mode`, and, since 5.2, `covariances` (one value per band; optional).

```typescript
import ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import Extent from "@arcgis/core/geometry/Extent.js";

const layer = new ImageryLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Toronto/ImageServer" });
await layer.load();
const result = await layer.computeStatisticsHistograms({
  geometry: new Extent({ xmin: -79.4, ymin: 43.655, xmax: -79.385, ymax: 43.668, spatialReference: { wkid: 4326 } }),
  pixelSize: { x: 10, y: 10, spatialReference: layer.spatialReference },
});
const bandCovariances = result.statistics.map((band) => band.covariances ?? []); // 5.2
```

Measured with 5.2.12: 4 bands, band 0 `min` 342 and `max` 1428, `covariances` `[0, 0, 0, 0]` (the service sends
zeros); `serviceRasterInfo.statistics[0].covariances` was `null`. Check the service before trusting the values.

`FetchImageOptions.scale` (5.2) applies to `MapImageLayer` and `WMSLayer.fetchImage()`, not to imagery layers.

---

## Oriented imagery and video (5.2)

| Component | 5.2 member | Description |
|---|---|---|
| `arcgis-oriented-imagery-viewer` | `showImageByObjectId(objectId, options?)` | Show the image of one feature of the layer |
| `arcgis-oriented-imagery-viewer` | `state`, `selectedFeatureObjectId`, `selectedPoint` | Read-only status |
| `arcgis-oriented-imagery-viewer` | `reset()` | Back to the initial state |
| `arcgis-oriented-imagery-viewer` | `hide-*` toggles (`hide-image-gallery-toggle`, `hide-search-group`…) | Trim the UI |
| `arcgis-video-player` | `followingMode` (`"follow-both"` default, `"follow-frame"`, `"follow-sensor"`, `"none"`) | What the map follows; the property existed in 5.1, 5.2 types it as `VideoPlayerFollowingMode` instead of the deprecated view model's |

The viewer's internal sub-viewers are `@internal`; `arcgis-oriented-imagery-viewer-image-viewer` (internal in 5.1) is
gone in 5.2 (measured: not registered).
