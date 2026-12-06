# Extended Pitfalls: Coordinates & Projection

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Loading the engine repeatedly

### Anti-pattern

```typescript
for (const g of geoms) { await projectLoad(); projectExecute(g, sr); }
// and executeMany with geometries in different SRs
```

### Correct

```typescript
if (!projectIsLoaded()) await projectLoad();
const out = projectExecuteMany(geoms, sr); // all geoms in one SR
```

### Impact

Redundant loads and slow loops; and measured: a geometry in a different SR inside `executeMany`
comes back `null`, without an error.

### Diagnosis

Slow projection; load once, batch with `executeMany`.

---

## Pitfall 2: webMercatorUtils on data it does not understand

### Anti-pattern

```typescript
// ❌ Anti-pattern
const wm = webMercatorUtils.geographicToWebMercator(pointInMagnaSirgas4686);
const polo = webMercatorUtils.geographicToWebMercator(new Point({ x: 0, y: 90 }));
```

### Correct

```typescript
if (!projectIsLoaded()) await projectLoad();
const wm = projectExecute(pointInMagnaSirgas4686, SpatialReference.WebMercator);
```

### Impact

Measured with 5.2.12: `canProject(4686, 3857)` is `false`, but `geographicToWebMercator` converts
the 4686 point anyway and stamps it 102100. Latitude is not clamped: 89.9 → y = 44 927 335 and 90 →
103 676 511, outside the ±20 037 508 of the projection. No error in either case.

### Diagnosis

Check `canProject` and the latitude range before the shortcut, or use `projectExecute`.

---

## Pitfall 3: Swapped axes

### Anti-pattern

```typescript
// ❌ Anti-pattern: "lat, lon" order from a CSV or a GPS app
const p = new Point({ x: 4.5981, y: -74.0761 });
```

### Correct

```typescript
const p = new Point({ longitude: -74.0761, latitude: 4.5981 });
```

### Impact

Measured: Bogotá lands at 511858, -12546351 in Web Mercator (Antarctic waters) with no error, since
-74 is a valid latitude.

### Diagnosis

Points on the wrong continent; use `longitude`/`latitude` names instead of `x`/`y`.

---

## Pitfall 4: Projecting already-correct geometry

### Anti-pattern

```typescript
projectExecute(geom, geom.spatialReference); // no-op cost
```

### Correct

```typescript
if (geom.spatialReference.wkid !== targetWkid) projectExecute(geom, targetSR);
```

### Impact

Wasted work projecting to the same SR.

### Diagnosis

Unnecessary projection calls; guard on wkid.

---

## Pitfall 5: Expecting the projection to handle heights

### Anti-pattern

```typescript
// ❌ Anti-pattern: ellipsoidal heights to a system with another vertical datum
```

### Correct

```typescript
// Z passes through a horizontal projection unchanged (measured: z=2600 stays 2600 into 3116).
// Vertical datum changes are not supported: convert heights outside the SDK.
```

### Impact

Z is kept as it was, not converted; with different vertical coordinate systems `execute` throws.

### Diagnosis

Heights identical before and after: that is expected; an exception names the vertical system.

---

## Pitfall 6: Projecting with a grid-based (unusable) transformation

### Anti-pattern

```typescript
// returnUnusable (5.2) also lists grid-based transformations the SDK cannot apply
const t = geographicTransformationUtils.getTransformation(nad27, SpatialReference.WGS84, aoi, true);
projectExecute(geom, SpatialReference.WGS84, { geographicTransformation: t });
```

### Correct

```typescript
import * as geographicTransformationUtils from "@arcgis/core/geometry/operators/support/geographicTransformationUtils.js";
import { projectExecute, projectLoad } from "@arcgis/core/geometry/operators/projectOperator.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";
import type Extent from "@arcgis/core/geometry/Extent.js";
import type Point from "@arcgis/core/geometry/Point.js";

declare const geom: Point;
declare const aoi: Extent;
await Promise.all([projectLoad(), geographicTransformationUtils.load()]);
const nad27 = new SpatialReference({ wkid: 4267 });
const all = geographicTransformationUtils.getTransformations(nad27, SpatialReference.WGS84, aoi, true);
const usable = all.filter((t) => geographicTransformationUtils.isTransformationUsable(t));
const grid = all.filter((t) => !geographicTransformationUtils.isTransformationUsable(t));
// Project with usable[0]; report `grid` if your data provider requires one of them (e.g. NADCON).
const wgs84 = projectExecute(geom, SpatialReference.WGS84, { geographicTransformation: usable[0] });
```

### Impact

Measured with 5.2.12, NAD27 (4267) → WGS84 at (-100, 40): with `returnUnusable` the default is the
grid-based 1693 (`isTransformationUsable` = `false`). `projectExecute` with it does not throw: it
returns (-100, 40) unshifted, 38.1 m from the result with the usable default (1172). Without
`returnUnusable` only the 37 usable ones come back, so the safe default is to omit it.

### Diagnosis

Output coordinates identical to the input ones after a datum change; check
`isTransformationUsable(t)` or `t.isUsable`.
