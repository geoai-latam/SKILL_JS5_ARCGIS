# API Reference: Geometry Operations

Checked against the `@arcgis/core` 5.2.12 typings.

## Table of Contents

- [Operators](#operators)
- [Operators that need load](#operators-that-need-load)
- [5.1 → 5.2 renames](#51--52-renames)
- [Migrating from geometryEngine](#migrating-from-geometryengine)

---

## Operators

Each module under `@arcgis/core/geometry/operators/` exports named functions prefixed with the
operator name (`import { bufferExecute } from ".../operators/bufferOperator.js"`). All are
synchronous.

| Module | Main exports | Notes |
|---|---|---|
| `bufferOperator` | `bufferExecute(geom, distance, { unit }) → Polygon \| null`, `bufferExecuteMany` | Planar; throws on lon/lat with a linear unit |
| `geodesicBufferOperator` | `geodesicBufferExecute(geom, distance, { unit, curveType })`, `geodesicBufferExecuteMany` | Needs `geodesicBufferLoad()` |
| `intersectionOperator` | `intersectionExecute(a, b) → Geometry \| null`, `intersectionExecuteMany` | `null` when spatial references differ |
| `unionOperator` | `unionExecute(a, b)` / `unionExecuteMany(geoms)` | |
| `differenceOperator` / `symmetricDifferenceOperator` | `differenceExecute(a, b)` / `symmetricDifferenceExecute(a, b)` | |
| `clipOperator` / `cutOperator` | `clipExecute(geom, extent)` / `cutExecute(geom, cutter)` | |
| `containsOperator`, `withinOperator`, `intersectsOperator`, `crossesOperator`, `touchesOperator`, `overlapsOperator`, `disjointOperator`, `equalsOperator` | `containsExecute(a, b) → boolean`, `withinExecute`, … | Each also has `xAccelerateGeometry(g)` |
| `relateOperator` | `relateExecute(a, b, "DE-9IM") → boolean`, `relateIsValidDE` | |
| `simplifyOperator` | `simplifyExecute(geom)`, `simplifyIsSimple(geom)` | |
| `areaOperator` / `lengthOperator` / `distanceOperator` | `areaExecute`, `lengthExecute`, `distanceExecute` | Planar measures |
| `convexHullOperator`, `centroidOperator`, `labelPointOperator`, `generalizeOperator`, `densifyOperator`, `offsetOperator` | `convexHullExecute`, `centroidExecute`, … | |

`bufferExecuteMany(geoms, distances, { union })`: one distance per geometry; with `union: true` it
returns one polygon. Option types follow the same pattern: `BufferExecuteOptions`,
`BufferExecuteManyOptions`, `GeodesicBufferExecuteOptions`… Every module also exports
`xSupportsCurves`.

---

## Operators that need load

`geodesicBufferOperator`, `geodeticAreaOperator`, `geodeticLengthOperator`,
`geodeticDistanceOperator`, `geodeticDensifyOperator`, `geodesicProximityOperator`,
`geodeticUtilsOperator` (and `projectOperator` / `shapePreservingProjectOperator`, see
`arcgis-coordinates-projection`). Each exports `xLoad(): Promise<void>` and `xIsLoaded(): boolean`
(`geodesicBufferLoad`, `geodeticAreaIsLoaded`…). Measured with 5.2.12: the `xExecute` throws a
minified "<letter> is not a function" before its load resolves.

---

## 5.1 → 5.2 renames

Deprecated in 5.2, removed in 6.0. `npx @arcgis/codemod run geometry-operator-renames` rewrites
them in `.ts`/`.tsx` files (it also replaces `import * as` with named imports). The pattern is
mechanical: prefix with the operator name without `Operator`.

| 5.1 (deprecated) | 5.2 |
|---|---|
| `bufferOperator.execute` / `.executeMany` | `bufferExecute` / `bufferExecuteMany` |
| `geodesicBufferOperator.load` / `.isLoaded` / `.execute` | `geodesicBufferLoad` / `geodesicBufferIsLoaded` / `geodesicBufferExecute` |
| `projectOperator.load` / `.isLoaded` / `.execute` / `.executeMany` | `projectLoad` / `projectIsLoaded` / `projectExecute` / `projectExecuteMany` |
| `simplifyOperator.isSimple` | `simplifyIsSimple` |
| `containsOperator.accelerateGeometry` | `containsAccelerateGeometry` |
| `proximityOperator.getNearestCoordinate` | `proximityGetNearestCoordinate` |
| `geodeticUtilsOperator.pointFromDistance` | `geodeticUtilsPointFromDistance` |
| `xOperator.supportsCurves` | `xSupportsCurves` |
| `bufferOperator.ExecuteOptions` | `BufferExecuteOptions` |
| `bufferOperator.ExecuteManyOptions` | `BufferExecuteManyOptions` |
| `areaOperator.Options` (operators with one function) | `AreaOptions` |

---

## Migrating from geometryEngine

`@arcgis/core/geometry/geometryEngine.js` is deprecated since 4.32. It still works in 5.2.12 and
logs `🛑 DEPRECATED - Module: @arcgis/core/geometry/geometryEngine` when loaded.

| geometryEngine | Operator (5.2 name) |
|---|---|
| `buffer(g, d, unit)` | `bufferExecute(g, d, { unit })` |
| `geodesicBuffer(g, d, unit)` | `geodesicBufferExecute(g, d, { unit })` |
| `contains(a, b)` / `within(a, b)` | `containsExecute(a, b)` / `withinExecute(a, b)` |
| `intersects(a, b)` / `crosses(a, b)` | `intersectsExecute(a, b)` / `crossesExecute(a, b)` |
| `intersect(a, b)` | `intersectionExecute(a, b)` |
| `union(geoms)` | `unionExecuteMany(geoms)` |
| `difference(a, b)` | `differenceExecute(a, b)` |
| `simplify(g)` / `isSimple(g)` | `simplifyExecute(g)` / `simplifyIsSimple(g)` |
| `planarArea(g, unit)` / `planarLength(g, unit)` | `areaExecute(g, { unit })` / `lengthExecute(g, { unit })` |
| `geodesicArea(g, unit)` / `geodesicLength(g, unit)` | `geodeticAreaExecute(g, { unit })` / `geodeticLengthExecute(g, { unit })` |
| `clip(g, extent)` | `clipExecute(g, extent)` |
