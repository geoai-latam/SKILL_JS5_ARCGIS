# Extended Pitfalls: Imagery

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured on SDK 5.2.12 with
> `tests/runtime/casos/arcgis-imagery.ts` where noted.

## Pitfall 1: Trusting covariances without checking the service

### Anti-pattern

```typescript
// ❌ Anti-pattern: assumes the service computed them
const correlated = result.statistics[2].covariances![3] > 0;
```

### Correct

```typescript
import type ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import type Extent from "@arcgis/core/geometry/Extent.js";

export async function redNirCovariance(imagery: ImageryLayer, extent: Extent) {
  const result = await imagery.computeStatisticsHistograms({
    geometry: extent,
    pixelSize: { x: 10, y: 10, spatialReference: imagery.spatialReference },
  });
  const cov = result.statistics[2]?.covariances;
  const usable = !!cov && cov.some((value) => value !== 0); // all zeros: the service did not compute them
  return usable ? cov[3] : null;
}
```

### Impact

`covariances` is new in 5.2 and optional. Measured with 5.2.12 on the Toronto sample: every band came back with
`[0, 0, 0, 0]` (the raw REST response is the string `"0.000000,0.000000,0.000000,0.000000"`), and
`serviceRasterInfo.statistics` had none. A correlation built on it says "no relation" instead of "unknown".

### Diagnosis

Covariances of exactly 0 while `stddev` is not (93 for band 0 here): compute them yourself from the pixels.

---

## Pitfall 2: Forgetting auth on secured ImageServer

### Anti-pattern

```typescript
new ImageryLayer({ url: securedImageServer }); // no token
```

### Correct

```typescript
// Set esriConfig.apiKey or sign in for secured services.
```

### Impact

Tiles/exports return 403.

### Diagnosis

Auth errors; see `arcgis-authentication`.

---

## Pitfall 3: Chaining raster functions incorrectly

### Anti-pattern

```typescript
new RasterFunction({ functionName: "Hillshade", functionArguments: { /* no Raster */ } });
```

### Correct

```typescript
new RasterFunction({ functionName: "Hillshade", functionArguments: { Raster: baseFunction } });
// or: rasterFunctionUtils.colormap({ colorRampName: "ndvi3", raster: ndviFunction })
```

### Impact

The chain doesn't apply to the intended raster.

### Diagnosis

Unexpected output; pass the upstream function as `Raster`.

---

## Pitfall 4: Querying pixels like features

### Anti-pattern

```typescript
// ❌ Anti-pattern: catalog query used to read pixel values
const scenes = await imagery.queryRasters({ geometry: point, outFields: ["*"] });
```

### Correct

```typescript
import type ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import type Point from "@arcgis/core/geometry/Point.js";

export async function readAt(imagery: ImageryLayer, point: Point) {
  const pixel = await imagery.identify({ geometry: point }); // pixel values
  const scenes = await imagery.queryRasters({ geometry: point, outFields: ["Name"] }); // catalog items
  return { value: pixel.value, scenes: scenes.features.length };
}
```

### Impact

`queryRasters` returns the mosaic's catalog items, not pixels: measured with 5.2.12 on the Toronto service, 2 scenes
with fields `OBJECTID`, `Name`, `MinPS`, `MaxPS`… and no band values.

### Diagnosis

Features with metadata fields where you expected numbers; use `identify`, `getSamples` or `fetchPixels`.
