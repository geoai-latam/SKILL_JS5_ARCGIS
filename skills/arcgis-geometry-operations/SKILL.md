---
name: arcgis-geometry-operations
description: >
  Perform client-side geometry operations with the ArcGIS Maps SDK for JavaScript
  5.2 geometry operators, using the 5.2 named exports (bufferExecute,
  geodesicBufferExecute/geodesicBufferLoad, intersectionExecute, unionExecuteMany,
  containsExecute, simplifyIsSimple, geodeticAreaExecute, ...) instead of the
  deprecated xOperator.execute: which ones need load(), planar vs geodesic, the
  geometry-operator-renames codemod, and migrating off geometryEngine. Use this
  skill whenever the user buffers, intersects, unions, measures, or tests spatial
  relationships between geometries.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: spatial
tags:
  - geometryengine
  - operators
  - buffer
  - intersect
  - measurement
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Geometry Operations

> **When to use:** Activate this skill whenever the user buffers, intersects, unions, measures, or
> tests spatial relationships between geometries on the client.

## Overview

The SDK computes geometry locally (buffers, overlays, relationships, measurements) without a service.

- **Problem it solves:** spatial math (buffer/overlay/relate/measure) in the browser.
- **Who it serves:** developers building analysis and selection tools.
- **Pattern it teaches:** one operator module per operation, imported by its 5.2 named exports
  (`bufferExecute`, not `bufferOperator.execute`); geodesic operators for lon/lat.
- **What it does NOT cover:** server geoprocessing (see `arcgis-spatial-analysis`) or projection (`arcgis-coordinates-projection`).

## Quick Start

```typescript
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
import Point from "@arcgis/core/geometry/Point.js";

await geodesicBufferLoad(); // geodesic/geodetic operators throw without it
const bogota = new Point({ longitude: -74.08, latitude: 4.6 });
const ring = geodesicBufferExecute(bogota, 1000, { unit: "meters" });
```

Measured with 5.2.12: the ring's geodetic area is 3.138 km² (a 1 km circle is 3.142). The planar
`bufferExecute` on this same lon/lat point **throws** "Unable to convert from a linear unit to an
angular unit".

## Decision Tree

1. **Geometry in lon/lat (wkid 4326) and a distance in meters?**
   - Yes → `geodesicBufferExecute`, `geodeticLengthExecute`, `geodeticAreaExecute`,
     `geodeticDistanceExecute`, each after its own load (`await geodesicBufferLoad()`…).

2. **Geometry in a projected system (Web Mercator, MAGNA-SIRGAS 9377, UTM)?**
   - Small area near the projection's center → planar `bufferExecute`, `areaExecute`,
     `lengthExecute` (no load).
   - Large area or high latitude in Web Mercator → still geodesic (planar is 4× off at 60°N).

3. **Relationship test?**
   - `containsExecute`, `withinExecute`, `intersectsExecute`, `crossesExecute`,
     `touchesExecute`, `disjointExecute`, `equalsExecute`, `relateExecute`.

4. **Old code with `xOperator.execute(...)` (5.1 and earlier)?**
   - In a TypeScript project: `npx @arcgis/codemod run geometry-operator-renames` (see Concept 2).
     In JavaScript files the codemod does nothing: rename by hand.

5. **Old code with `geometryEngine.*`?**
   - Replace it with the operator (table in `references/api-detail.md`): deprecated since 4.32.

**Default:** named operator exports only; geodesic ones for anything in lon/lat.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import { intersectionExecute } from "@arcgis/core/geometry/operators/intersectionOperator.js";
```

### Dynamic Imports (CDN)

```javascript
const { intersectionExecute } = await $arcgis.import("@arcgis/core/geometry/operators/intersectionOperator.js");
```

### Map Components (recommended for new projects)

```typescript
// Operate on geometries you read from the component's view (hitTest, sketch, query).
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: One module per operation, named exports since 5.2

Each operator module (`@arcgis/core/geometry/operators/*`, available since 4.31) exports its
functions under their own names, prefixed with the operator: `bufferExecute`,
`bufferExecuteMany`, `simplifyIsSimple`, `geodesicBufferLoad`, `geodesicBufferIsLoaded`,
`containsAccelerateGeometry`, `bufferSupportsCurves`, and the option types
(`BufferExecuteOptions`, `GeodesicBufferExecuteOptions`…). Results can be `null`: always guard
them. The geodesic and geodetic ones (`geodesicBuffer`, `geodeticArea`, `geodeticLength`,
`geodeticDistance`, `geodeticDensify`, `geodesicProximity`, `geodeticUtils`) need their load
first; measured with 5.2.12, `geodesicBufferExecute` before `geodesicBufferLoad()` throws
"d is not a function" (a minified name that changes between builds and never says "load") and
`geodesicBufferIsLoaded()` is `false`.

### Concept 2: The 5.1 names are deprecated; the codemod renames them

In 5.2 every `xOperator.execute/executeMany/load/isLoaded/isSimple/supportsCurves/
accelerateGeometry` and the generic `Options`/`ExecuteOptions` types are deprecated (removed in
6.0). Measured with 5.2.12: `bufferOperator.execute` still works, and the first call logs
`🛑 DEPRECATED - execute is deprecated. Refactor using @arcgis/codemod or manually replace usages
with bufferExecute instead.` once per function. To migrate a TypeScript project (Node 24, under
git so you can review the diff):

```sh
npx @arcgis/codemod run geometry-operator-renames [<target-directory>]
```

It renames the calls and types and turns `import * as bufferOperator` into
`import { bufferExecute, type BufferExecuteOptions }`. It only reads `.ts`/`.tsx` files: plain
JavaScript and CDN pages are renamed by hand (`xOperator.execute` → `xExecute`).

`geometryEngine` (deprecated since 4.32) still works too (measured: `contains` gives `true` like
`containsExecute`), and in 5.2.12 it logs `🛑 DEPRECATED - Module:
@arcgis/core/geometry/geometryEngine` when loaded. Its map is in `references/api-detail.md`.

### Concept 3: Planar vs geodesic

Planar math uses the coordinates as they are. In lon/lat it refuses meters (it throws). In Web
Mercator it uses projected meters, which grow with latitude: measured, a planar 1000 m buffer covers
3.099 km² in Bogotá (1.4 % short) and 0.787 km² at 60°N (75 % short).

## Common Pitfalls (Top 3)

### Pitfall 1: Planar buffer on lon/lat

```typescript
// ❌ Anti-pattern
bufferExecute(latLonPoint, 1000, { unit: "meters" });
```

```typescript
// ✅ Correct
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
await geodesicBufferLoad();
geodesicBufferExecute(latLonPoint, 1000, { unit: "meters" });
```

**Impact:** measured: it does not distort; it throws "Unable to convert from a linear unit to an
angular unit". Forgetting `load()` in the correct version also throws.

### Pitfall 2: Measuring self-intersecting geometry

```typescript
// ❌ Anti-pattern
areaExecute(bowtie); // a figure-eight ring
```

```typescript
// ✅ Correct
const clean = simplifyIsSimple(bowtie) ? bowtie : simplifyExecute(bowtie);
areaExecute(clean as Polygon);
```

**Impact:** measured on a 10×10 bowtie: the area of the raw ring is **0** (the two lobes cancel);
after `simplifyExecute` it is 2 rings and 50. The intersection with a box gave 50 either way.

### Pitfall 3: Expecting executeMany to keep the UI responsive

```typescript
// ❌ Anti-pattern
const buffers = bufferExecuteMany(bigGeoms, distances, { union: true }); // "it's batched"
```

```typescript
// ✅ Correct
// Both execute and executeMany are synchronous. For heavy work, run it in a Web Worker,
// or split it in chunks between frames.
```

**Impact:** measured with 5.2.12 and 5,000 points: a loop of `bufferExecute` took 941 ms and
`bufferExecuteMany` 297 ms, both blocking the main thread; with `union: true` it took 7.1 s
(the absolute times depend on the machine; with 5.1.27 on a quieter one: 150 ms, 113 ms, 2.9 s).

## When to Read references/

| If you need... | Read |
|---|---|
| Operator + geometryEngine signatures | `references/api-detail.md` |
| Buffer / overlay / relate examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-coordinates-projection` — project before planar math
- `arcgis-spatial-analysis` — server-side geoprocessing
- `arcgis-interaction` — get geometries from sketch/hitTest

## Reference Samples

- [Geometry operators](https://developers.arcgis.com/javascript/latest/sample-code/geometry-operator-worker/)
- [geometryEngine](https://developers.arcgis.com/javascript/latest/sample-code/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. All code, prose, tables and checklists use the 5.2 named exports
  (`bufferExecute`, `geodesicBufferLoad`, `simplifyIsSimple`, `unionExecuteMany`…); `xOperator.execute` is
  deprecated in 5.2. New Concept 2 with the `geometry-operator-renames` codemod (TypeScript only) and the full
  rename table in `api-detail.md`. Measured with 5.2.12: the old names still work and log a one-time
  `🛑 DEPRECATED` warning; `geometryEngine` now logs one too; the new names still throw without load ("d is not a
  function"); planar buffer on lon/lat still throws; areas (3.138 / 3.099 / 0.787 km²), bowtie 0 → 50, mixed
  spatial references `null`, union 150 unchanged.
- **0.2.0** (2026-10-27): SDK 5.1. The Quick Start threw on the most common input: a planar `bufferOperator` on a
  lon/lat point with meters throws "Unable to convert from a linear unit to an angular unit" (it does not "distort").
  The geodesic fix also needs `load()` (it throws without it). `geometryEngine`, presented as the fallback, is
  deprecated since 4.32: now operators only, with the migration map. Operators are from 4.31, not "new in 5.0".
  Measured: Web Mercator planar error by latitude, bowtie area 0, `executeMany` is synchronous too, mixed spatial
  references give `null`. Run in `tests/runtime/casos/arcgis-geometry-operations.ts`.
- **0.1.0** (2026-05-31): Initial release.
