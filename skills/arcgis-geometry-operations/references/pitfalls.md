# Extended Pitfalls: Geometry Operations

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Mismatched spatial references

### Anti-pattern

```typescript
intersectionExecute(webMercatorGeom, wgs84Geom);
```

### Correct

```typescript
// Project one of them first (projectExecute, see arcgis-coordinates-projection).
```

### Impact

Measured with 5.2.12: no exception; the result is `null`, which looks like "they do not overlap".

### Diagnosis

An overlay that is always empty; compare `geometry.spatialReference.wkid` of both inputs.

---

## Pitfall 2: Ignoring null operator results

### Anti-pattern

```typescript
const poly = bufferExecute(g, 100);
useIt(poly); // poly may be null/undefined
```

### Correct

```typescript
const poly = bufferExecute(g, 100);
if (poly) useIt(poly);
```

### Impact

Runtime errors on null geometry.

### Diagnosis

`Cannot read properties of null`; guard the result.

---

## Pitfall 3: Planar area in Web Mercator far from the equator

### Anti-pattern

```typescript
areaExecute(bigPolygonInWebMercator, { unit: "square-kilometers" });
```

### Correct

```typescript
await geodeticAreaLoad();
geodeticAreaExecute(bigPolygonInWebMercator, { unit: "square-kilometers" });
```

### Impact

Web Mercator meters grow with latitude: measured, a planar 1000 m buffer covers 0.787 km² of real
ground at 60°N (a 1 km circle is 3.142). Planar area over-reports by the same factor.

### Diagnosis

Areas that look right near the equator and wrong at high latitudes.

---

## Pitfall 4: Forgetting load() on geodetic operators

### Anti-pattern

```typescript
geodeticLengthExecute(route, { unit: "kilometers" });
```

### Correct

```typescript
await geodeticLengthLoad();
geodeticLengthExecute(route, { unit: "kilometers" });
```

### Impact

Measured with 5.2.12: `geodeticLengthExecute` throws an opaque "l is not a function" (the letter
changes between builds); `geodeticLengthIsLoaded()` is `false`.

### Diagnosis

A minified "is not a function" from inside `@arcgis/core`; check `geodeticLengthIsLoaded()`.

---

## Pitfall 5: Writing new code with geometryEngine

### Anti-pattern

```typescript
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine.js";
geometryEngine.union(polygons);
```

### Correct

```typescript
import { unionExecuteMany } from "@arcgis/core/geometry/operators/unionOperator.js";
unionExecuteMany(polygons);
```

### Impact

It still works in 5.2, but it is deprecated since 4.32: TypeScript shows the strike-through, and
measured with 5.2.12 it logs `🛑 DEPRECATED - Module: @arcgis/core/geometry/geometryEngine` when
loaded.

### Diagnosis

`@deprecated` hints in the editor; see the migration table in `api-detail.md`.

---

## Pitfall 6: Writing 5.1 operator names in 5.2 code

### Anti-pattern

```typescript
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: bufferOperator.ExecuteOptions = { unit: "meters" };
bufferOperator.execute(polyline, 250, options);
```

### Correct

```typescript
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: BufferExecuteOptions = { unit: "meters" };
bufferExecute(polyline, 250, options);
```

### Impact

Deprecated in 5.2 and removed in 6.0. Measured with 5.2.12: it still works, and the first call of
each function logs `🛑 DEPRECATED - execute is deprecated. Refactor using @arcgis/codemod or
manually replace usages with bufferExecute instead.`

### Diagnosis

Strike-through in the editor and that console warning. In TypeScript run
`npx @arcgis/codemod run geometry-operator-renames`; in JavaScript rename by hand.
