# Examples: Geometry Operations

Every example is measured in `tests/runtime/casos/arcgis-geometry-operations.ts` (SDK 5.2.12).

## Example 1: Overlap of two 1 km buffers (lon/lat)

**Use case:** find where two service areas overlap.

```typescript
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
import { intersectionExecute } from "@arcgis/core/geometry/operators/intersectionOperator.js";
import Point from "@arcgis/core/geometry/Point.js";

await geodesicBufferLoad();
const a = geodesicBufferExecute(new Point({ longitude: -74.08, latitude: 4.6 }), 1000, { unit: "meters" });
const b = geodesicBufferExecute(new Point({ longitude: -74.07, latitude: 4.6 }), 1000, { unit: "meters" });
const overlap = a && b ? intersectionExecute(a, b) : null;
```

**Notes:**

- Use the planar `bufferExecute` only on projected geometry: on lon/lat with meters it throws.
- `geodesicBufferExecute` may return `null`: guard it.

---

## Example 2: Relationship test

**Use case:** is a clicked point inside an area?

```typescript
import { containsExecute } from "@arcgis/core/geometry/operators/containsOperator.js";
import type Polygon from "@arcgis/core/geometry/Polygon.js";
import type Point from "@arcgis/core/geometry/Point.js";

declare const areaPolygon: Polygon;
declare const clickedPoint: Point;
const inside = containsExecute(areaPolygon, clickedPoint);
```

**Notes:**

- Both geometries must share a spatial reference.
- Replaces the deprecated `geometryEngine.contains`.

---

## Example 3: Geodesic measurement

**Use case:** measure a route's true length.

```typescript
import { geodeticLengthExecute, geodeticLengthLoad } from "@arcgis/core/geometry/operators/geodeticLengthOperator.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";

await geodeticLengthLoad();
const route = new Polyline({ paths: [[[-74.08, 4.6], [-75.57, 6.25]]], spatialReference: { wkid: 4326 } });
const km = geodeticLengthExecute(route, { unit: "kilometers" }); // 246.1 (Bogotá → Medellín)
```

**Notes:**

- The geodetic operators need their load (`geodeticLengthLoad()`).
- Replaces the deprecated `geometryEngine.geodesicLength`.
