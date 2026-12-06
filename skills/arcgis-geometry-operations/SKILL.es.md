---
name: arcgis-geometry-operations
description: >
  Realiza operaciones de geometría del lado cliente con los operadores de geometría
  del ArcGIS Maps SDK for JavaScript 5.2, con los exports con nombre de 5.2
  (bufferExecute, geodesicBufferExecute/geodesicBufferLoad, intersectionExecute,
  unionExecuteMany, containsExecute, simplifyIsSimple, geodeticAreaExecute, ...)
  en vez del deprecado xOperator.execute: cuáles piden load(), planar vs geodésico,
  el codemod geometry-operator-renames y cómo dejar geometryEngine. Usa esta skill
  cuando el usuario haga buffer, intersección, unión, mida, o pruebe relaciones
  espaciales.
lang: es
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

# Operaciones de Geometría

> **Cuándo usar:** Activa esta skill cuando el usuario haga buffer, intersección, unión, mida, o
> pruebe relaciones espaciales entre geometrías en el cliente.

## Resumen

El SDK calcula geometría localmente (buffers, overlays, relaciones y mediciones) sin un servicio.

- **Problema que resuelve:** matemática espacial (buffer/overlay/relate/medir) en el navegador.
- **A quién sirve:** desarrolladores que construyen herramientas de análisis y selección.
- **Patrón que enseña:** un módulo operador por operación, importado por sus exports con nombre de 5.2
  (`bufferExecute`, no `bufferOperator.execute`); operadores geodésicos para lon/lat.
- **Qué NO cubre:** geoprocessing en servidor (ver `arcgis-spatial-analysis`) ni proyección (`arcgis-coordinates-projection`).

## Inicio Rápido

```typescript
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
import Point from "@arcgis/core/geometry/Point.js";

await geodesicBufferLoad(); // los operadores geodésicos lanzan error sin esto
const bogota = new Point({ longitude: -74.08, latitude: 4.6 });
const ring = geodesicBufferExecute(bogota, 1000, { unit: "meters" });
```

Medido con 5.2.12: el área geodésica del anillo es 3,138 km² (un círculo de 1 km da 3,142). El
`bufferExecute` planar sobre este mismo punto en lon/lat **lanza** "Unable to convert from a linear
unit to an angular unit".

## Árbol de Decisión

1. **¿Geometría en lon/lat (wkid 4326) y una distancia en metros?**
   - Sí → `geodesicBufferExecute`, `geodeticLengthExecute`, `geodeticAreaExecute`,
     `geodeticDistanceExecute`, cada uno después de su propio load (`await geodesicBufferLoad()`…).

2. **¿Geometría en un sistema proyectado (Web Mercator, MAGNA-SIRGAS 9377, UTM)?**
   - Área pequeña cerca del centro de la proyección → `bufferExecute`, `areaExecute`,
     `lengthExecute` planares (sin load).
   - Área grande o latitud alta en Web Mercator → igual geodésico (el planar se va 4× a 60°N).

3. **¿Prueba de relación?**
   - `containsExecute`, `withinExecute`, `intersectsExecute`, `crossesExecute`,
     `touchesExecute`, `disjointExecute`, `equalsExecute`, `relateExecute`.

4. **¿Código viejo con `xOperator.execute(...)` (5.1 y anteriores)?**
   - En un proyecto TypeScript: `npx @arcgis/codemod run geometry-operator-renames` (ver Concepto 2).
     En archivos JavaScript el codemod no hace nada: renombra a mano.

5. **¿Código viejo con `geometryEngine.*`?**
   - Reemplázalo por el operador (tabla en `references/api-detail.md`): deprecado desde 4.32.

**Default:** solo los exports con nombre de los operadores; los geodésicos para todo lo que esté en lon/lat.

## Patrones de Import

### ESM Directo (recomendado para npm/Vite/Webpack)

```typescript
import { intersectionExecute } from "@arcgis/core/geometry/operators/intersectionOperator.js";
```

### Imports Dinámicos (CDN)

```javascript
const { intersectionExecute } = await $arcgis.import("@arcgis/core/geometry/operators/intersectionOperator.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
// Opera sobre geometrías que lees de la vista del componente (hitTest, sketch, query).
import "@arcgis/map-components/components/arcgis-map";
```

## Conceptos Clave

### Concepto 1: Un módulo por operación, con exports con nombre desde 5.2

Cada módulo operador (`@arcgis/core/geometry/operators/*`, disponibles desde 4.31) exporta sus
funciones con nombre propio, con el operador como prefijo: `bufferExecute`, `bufferExecuteMany`,
`simplifyIsSimple`, `geodesicBufferLoad`, `geodesicBufferIsLoaded`, `containsAccelerateGeometry`,
`bufferSupportsCurves`, y los tipos de opciones (`BufferExecuteOptions`,
`GeodesicBufferExecuteOptions`…). Los resultados pueden ser `null`: protégelos siempre. Los
geodésicos (`geodesicBuffer`, `geodeticArea`, `geodeticLength`, `geodeticDistance`,
`geodeticDensify`, `geodesicProximity`, `geodeticUtils`) necesitan su load antes; medido con
5.2.12, `geodesicBufferExecute` antes de `geodesicBufferLoad()` lanza "d is not a function" (un
nombre minificado que cambia entre builds y nunca dice "load") y `geodesicBufferIsLoaded()` da
`false`.

### Concepto 2: Los nombres de 5.1 están deprecados; el codemod los renombra

En 5.2 todos los `xOperator.execute/executeMany/load/isLoaded/isSimple/supportsCurves/
accelerateGeometry` y los tipos genéricos `Options`/`ExecuteOptions` están deprecados (se quitan
en 6.0). Medido con 5.2.12: `bufferOperator.execute` sigue funcionando, y la primera llamada
escribe `🛑 DEPRECATED - execute is deprecated. Refactor using @arcgis/codemod or manually replace
usages with bufferExecute instead.` una vez por función. Para migrar un proyecto TypeScript
(Node 24, bajo git para revisar el diff):

```sh
npx @arcgis/codemod run geometry-operator-renames [<target-directory>]
```

Renombra las llamadas y los tipos, y cambia `import * as bufferOperator` por
`import { bufferExecute, type BufferExecuteOptions }`. Solo lee archivos `.ts`/`.tsx`: el
JavaScript plano y las páginas con CDN se renombran a mano (`xOperator.execute` → `xExecute`).

`geometryEngine` (deprecado desde 4.32) también sigue funcionando (medido: `contains` da `true`
igual que `containsExecute`), y en 5.2.12 escribe `🛑 DEPRECATED - Module:
@arcgis/core/geometry/geometryEngine` al cargarse. Su mapa está en `references/api-detail.md`.

### Concepto 3: Planar vs geodésico

Las cuentas planares usan las coordenadas tal como vienen. En lon/lat rechaza los metros (lanza
error). En Web Mercator usa metros proyectados, que crecen con la latitud: medido, un buffer planar
de 1000 m cubre 3,099 km² en Bogotá (1,4 % menos) y 0,787 km² a 60°N (75 % menos).

## Pitfalls Comunes (Top 3)

### Pitfall 1: Buffer planar sobre lon/lat

```typescript
// ❌ Anti-patrón
bufferExecute(latLonPoint, 1000, { unit: "meters" });
```

```typescript
// ✅ Correcto
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
await geodesicBufferLoad();
geodesicBufferExecute(latLonPoint, 1000, { unit: "meters" });
```

**Impacto:** medido: no distorsiona; lanza "Unable to convert from a linear unit to an angular
unit". Olvidar el `load()` en la versión correcta también lanza error.

### Pitfall 2: Medir geometría auto-intersecada

```typescript
// ❌ Anti-patrón
areaExecute(bowtie); // un anillo en forma de ocho
```

```typescript
// ✅ Correcto
const clean = simplifyIsSimple(bowtie) ? bowtie : simplifyExecute(bowtie);
areaExecute(clean as Polygon);
```

**Impacto:** medido sobre un moño de 10×10: el área del anillo crudo es **0** (los dos lóbulos se
cancelan); después de `simplifyExecute` son 2 anillos y 50. La intersección con una caja dio 50 en
los dos casos.

### Pitfall 3: Esperar que executeMany no congele la UI

```typescript
// ❌ Anti-patrón
const buffers = bufferExecuteMany(bigGeoms, distances, { union: true }); // "va en lote"
```

```typescript
// ✅ Correcto
// execute y executeMany son síncronos. Para trabajo pesado, córrelo en un Web Worker,
// o pártelo en tandas entre cuadros.
```

**Impacto:** medido con 5.2.12 y 5.000 puntos: un loop de `bufferExecute` tardó 941 ms y
`bufferExecuteMany` 297 ms, los dos bloqueando el hilo principal; con `union: true` tardó 7,1 s
(los tiempos absolutos dependen de la máquina; con 5.1.27 en una menos cargada: 150 ms, 113 ms, 2,9 s).

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de operators + geometryEngine | `references/api-detail.md` |
| Ejemplos de buffer / overlay / relate | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-coordinates-projection` — proyecta antes de matemática planar
- `arcgis-spatial-analysis` — geoprocessing del lado servidor
- `arcgis-interaction` — obtén geometrías de sketch/hitTest

## Samples de Referencia

- [Geometry operators](https://developers.arcgis.com/javascript/latest/sample-code/geometry-operator-worker/)
- [geometryEngine](https://developers.arcgis.com/javascript/latest/sample-code/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Todo el código, la prosa, las tablas y las listas usan los exports con nombre de
  5.2 (`bufferExecute`, `geodesicBufferLoad`, `simplifyIsSimple`, `unionExecuteMany`…); `xOperator.execute` está
  deprecado en 5.2. Nuevo Concepto 2 con el codemod `geometry-operator-renames` (solo TypeScript) y la tabla
  completa de renombres en `api-detail.md`. Medido con 5.2.12: los nombres viejos siguen funcionando y escriben un
  aviso `🛑 DEPRECATED` una vez; `geometryEngine` ahora también avisa; los nombres nuevos siguen lanzando sin load
  ("d is not a function"); el buffer planar sobre lon/lat sigue lanzando; áreas (3,138 / 3,099 / 0,787 km²), moño
  0 → 50, referencias espaciales distintas `null`, unión 150 sin cambios.
- **0.2.0** (2026-10-27): SDK 5.1. El Inicio Rápido lanzaba error con la entrada más común: un `bufferOperator`
  planar sobre un punto en lon/lat con metros lanza "Unable to convert from a linear unit to an angular unit" (no
  "distorsiona"). El arreglo geodésico también pide `load()` (sin eso lanza). `geometryEngine`, presentado como
  respaldo, está deprecado desde 4.32: ahora solo operadores, con el mapa de migración. Los operadores son de 4.31,
  no "nuevos en 5.0". Medido: error planar en Web Mercator por latitud, área 0 del moño, `executeMany` también es
  síncrono, referencias espaciales distintas dan `null`. En `tests/runtime/casos/arcgis-geometry-operations.ts`.
- **0.1.0** (2026-05-31): Versión inicial.
