---
name: arcgis-spatial-analysis
description: >
  Ejecuta análisis espacial en el servidor con el ArcGIS Maps SDK for JavaScript
  5.2: servicios de geoprocesamiento con el módulo geoprocessor (execute para
  tareas síncronas, submitJob para las asíncronas), entradas GP con su tipo
  (FeatureSet, LinearUnit), trabajos que fallan (waitForJobCompletion rechaza con
  el JobInfo), entradas GP grandes y RequestOptions.maxUrlLength (5.2), las
  features más cercanas con Query.outDistance (5.2) y estadísticas con
  outStatistics en vez de bajar features con tope. Usa esta skill cuando el
  usuario corra una herramienta GP, un viewshed, un hotspot o un enrichment,
  busque las features más cercanas o calcule estadísticas agregadas sobre
  features.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: spatial
tags:
  - geoprocessing
  - geoprocessor
  - statistics
  - analysis
  - jobs
requires:
  - arcgis-rest-services
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Análisis Espacial

> **Cuándo usar:** Activa esta skill cuando el usuario corra una herramienta/job de geoprocessing o
> calcule estadísticas agregadas sobre features.

## Resumen

El análisis pesado corre en un servidor con geoprocesamiento; la agregación corre como queries de estadísticas.

- **Problema que resuelve:** análisis demasiado pesado o propietario para la geometría del cliente.
- **A quién sirve:** desarrolladores que corren modelos GP, enrichment y estadísticas.
- **Patrón que enseña:** `execute` para tareas síncronas, `submitJob` para las asíncronas, entradas con su tipo.
- **Qué NO cubre:** geometría en el cliente (ver `arcgis-geometry-operations`), rutas (ver `arcgis-rest-services`)
  ni los análisis 3D interactivos de una escena (ver el paso 5 del Árbol de Decisión).

## Inicio Rápido

```typescript
import * as geoprocessor from "@arcgis/core/rest/geoprocessor.js";
import FeatureSet from "@arcgis/core/rest/support/FeatureSet.js";
import LinearUnit from "@arcgis/core/rest/support/LinearUnit.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";

const VIEWSHED = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Elevation/ESRI_Elevation_World/GPServer/Viewshed";
const observer = new FeatureSet({ features: [new Graphic({ geometry: new Point({ longitude: -122.42, latitude: 37.77 }) })] });
const { results } = (await geoprocessor.execute(VIEWSHED, {
  Input_Observation_Point: observer,                                   // GPFeatureRecordSetLayer → FeatureSet
  Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }), // GPLinearUnit → LinearUnit
})) as { results: Array<{ paramName: string; value: FeatureSet }> };
const viewshed = results.find((p) => p.paramName === "Viewshed_Result")?.value; // 73 polígonos, medido
```

## Árbol de Decisión

1. **¿Qué dice la página de la tarea en "Execution Type"?**
   - `esriExecutionTypeSynchronous` → `geoprocessor.execute(url, params)`.
   - `esriExecutionTypeAsynchronous` → `geoprocessor.submitJob(url, params)` + `waitForJobCompletion()` +
     `fetchResultData(name)`.

2. **¿El `dataType` de cada entrada en esa misma página?**
   - `GPFeatureRecordSetLayer` → `FeatureSet`; `GPLinearUnit` → `LinearUnit`; `GPString`/`GPDouble` → valores
     planos.

3. **¿Solo agregados sobre features?**
   - Sí → una query de estadísticas (`outStatistics`), ni una tarea GP ni un bucle en el cliente.

4. **¿"Las N features más cercanas" a un punto?**
   - 5.2: `query.outDistance` (ordena por distancia y llena `Graphic.distance`) con `num`; ver el Concepto 5 y
     `arcgis-layers`. `num` + `distance` solos no dan "las más cercanas".

5. **¿Un viewshed o una línea de visión interactivos en una escena 3D?**
   - No es una tarea GP: `ViewshedAnalysis`/`LineOfSightAnalysis` en `view.analyses` (o `arcgis-line-of-sight`).
     5.2: la vista ya no suma 1,5 m al colocar un viewshed; `place()` recibe `{ elevationInfo, signal }`, p. ej.
     `{ elevationInfo: { mode: "relative-to-ground", offset: 1.5 } }` para la altura de los ojos (según el `.d.ts`,
     no medido).

**Por defecto:** lee primero la página REST de la tarea (`<url de la tarea>?f=json`): tipo de ejecución, nombres y
tipos de los parámetros.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import * as geoprocessor from "@arcgis/core/rest/geoprocessor.js";
```

### Imports dinámicos (CDN)

```javascript
const geoprocessor = await $arcgis.import("@arcgis/core/rest/geoprocessor.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
// Alimenta las entradas desde la vista del componente (sketch/query); pinta las salidas como capas o graphics.
import "@arcgis/map-components/components/arcgis-map";
```

## Conceptos Clave

### Concepto 1: execute vs submitJob

Lo decide el servicio. Medido con 5.2.12: `execute` sobre una tarea asíncrona falló con
`Error performing execute operation`. Un trabajo asíncrono pasó de `job-executing` a `job-succeeded`, y
`fetchResultData("Hotspot_Raster")` devolvió un parámetro `raster-data-layer`.

### Concepto 2: el servicio define el tipo de cada parámetro

Las entradas van con los nombres de parámetro de la tarea y tienen que respetar su `dataType`. Medido: el servidor
aceptó los nombres sin distinguir mayúsculas (`input_observation_point` funcionó), pero un nombre mal escrito, un
número suelto para un `GPLinearUnit` o un solo `Graphic` para un `GPFeatureRecordSetLayer` fallaron con el mismo
`Unable to complete operation.`, que no nombra ni el parámetro ni el problema. Un `FeatureSet` y su `toJSON()`
funcionaron los dos.

### Concepto 3: resultados

`execute` resuelve con `{ results, messages }`; cada resultado es un valor de parámetro con `paramName`, `dataType` y
`value` (un `FeatureSet` de verdad para salidas de features, medido). Busca las salidas por `paramName`, no por
posición.

### Concepto 4: las entradas grandes van por POST; 5.2 deja fijar el tope por llamada (`maxUrlLength`)

`execute`/`submitJob` reciben `RequestOptions` como 4.º argumento; 5.2 agrega `maxUrlLength` (por defecto
`esriConfig.request.maxUrlLength`, 2000). Medido con 5.2.12 en la tarea Viewshed: una entrada corta fue por `GET` y
un `FeatureSet` de ~3000 caracteres por `POST` (73 polígonos en ambos casos); con `maxUrlLength: 0` el de ~3000 fue
por `GET` y funcionó, pero uno de ~20000 caracteres falló en 0,4 s con `Failed to fetch` (el navegador registra un
error de CORS y oculta el estado del servidor). Deja el valor por defecto para entradas de features; nunca `0`.

```typescript
const out = await geoprocessor.execute(url, params, undefined, { signal }); // por defecto: lo largo pasa a POST
```

### Concepto 5: las features más cercanas con `Query.outDistance` (5.2)

```typescript
import OutDistance from "@arcgis/core/rest/support/OutDistance.js";
const q = layer.createQuery();
q.geometry = point; q.distance = 100; q.units = "kilometers"; q.num = 5;
q.outDistance = new OutDistance({ returnDistance: true, order: "ascending" });
const nearest = (await layer.queryFeatures(q)).features; // nearest.map((f) => f.distance)
```

Medido con 5.2.12 en una capa de ciudades de ArcGIS Online (208 ciudades a 100 km de Washington): sin
`outDistance`, `num: 5` devolvió Washington, Accokeek, Adelphi, Annapolis, Annapolis Neck (no por distancia); con
él, Washington, Arlington, Takoma Park, Chillum, Alexandria, ordenadas. Revisa antes
`layer.capabilities.query.supportsOutDistance`: los servidores viejos lo ignoran sin avisar (unidades y salvedades
en `arcgis-layers`).

## Pitfalls Comunes (Top 3)

### Pitfall 1: Agregar features en el cliente

```typescript
// ❌ Anti-patrón
const { features } = await layer.queryFeatures({ where: "1=1", outFields: ["POP"] });
const total = features.reduce((s, f) => s + f.attributes.POP, 0);
```

```typescript
// ✅ Correcto
const q = layer.createQuery();
q.outStatistics = [{ statisticType: "sum", onStatisticField: "POP", outStatisticFieldName: "total" }];
const total = (await layer.queryFeatures(q)).features[0].attributes.total;
```

**Impacto:** medido con las ciudades de EE. UU.: el bucle en el cliente sumó **54.124.707** con las primeras 1000
filas (`exceededTransferLimit: true`); la query de estadísticas devolvió el valor real, **165.628.942**. Es un número
equivocado, no solo lento.

### Pitfall 2: Valores planos para entradas GP con tipo

```typescript
// ❌ Anti-patrón
geoprocessor.execute(VIEWSHED, { Input_Observation_Point: graphic, Viewshed_Distance: 5000 });
```

```typescript
// ✅ Correcto
geoprocessor.execute(VIEWSHED, {
  Input_Observation_Point: new FeatureSet({ features: [graphic] }),
  Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }),
});
```

**Impacto:** medido: cada uno de esos dos valores planos hizo fallar la tarea con `Unable to complete operation.`.
Revisa el `dataType` de cada parámetro en la página de la tarea.

### Pitfall 3: Tratar un trabajo fallido como uno resuelto

```typescript
// ❌ Anti-patrón
const done = await job.waitForJobCompletion();
if (done.jobStatus !== "job-succeeded") showError(done.jobStatus); // nunca corre si falla
```

```typescript
// ✅ Correcto
try {
  await job.waitForJobCompletion();
} catch (failed) {
  const info = failed as JobInfo; // rechaza con el JobInfo, no con un Error
  showError(info.jobStatus, info.messages.at(-1)?.description);
}
```

**Impacto:** medido: un trabajo con una entrada inválida rechazó con un `JobInfo` (`jobStatus` `job-failed`, último
mensaje `Failed.`). `e.message` es `undefined`, así que un manejador de errores genérico no muestra nada útil.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de geoprocessor / estadísticas | `references/api-detail.md` |
| Ejemplos de GP + estadísticas | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-rest-services` — otras tareas REST (route, locator)
- `arcgis-geometry-operations` — geometría del lado cliente
- `arcgis-layers` — las capas que analizas; `Query.outDistance` a fondo
- `arcgis-smart-mapping` — estadísticas para visualizar, incluido `summaryStatisticsForTimeSeries` de 5.2
- `arcgis-ai-dev-tooling` — MCP for ArcGIS Location Services (beta): `solve_route`, `solve_service_area`,
  geocodificación, elevación y `describe_location` para agentes mientras programan (no para la app en ejecución)

## Samples de Referencia

- [Geoprocessing](https://developers.arcgis.com/javascript/latest/sample-code/)
- [Query statistics](https://developers.arcgis.com/javascript/latest/api-reference/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. La API de geoprocessor no cambió; cada afirmación se volvió a medir con 5.2.12 y
  se sostuvo (73 polígonos de viewshed, `Unable to complete operation.` para tipos y nombres errados, los trabajos
  fallidos rechazan con el JobInfo, 54.124.707 contra 165.628.942). Nuevo Concepto 4: `RequestOptions.maxUrlLength`
  (5.2) en llamadas GP, medido (cambio GET/POST a los 2000 caracteres; `maxUrlLength: 0` con una entrada de ~20000
  caracteres falla con `Failed to fetch`). Nuevo Concepto 5 y paso de decisión: las más cercanas con
  `Query.outDistance` (5.2), medido contra `num` + `distance` solos. Paso de decisión para viewshed/línea de visión
  en 3D (opciones de `place()` en 5.2, sin el 1,5 m automático). Referencia al MCP de Location Services (beta) en
  `arcgis-ai-dev-tooling`.

- **0.2.0** (2026-10-27): SDK 5.1. Medido contra servicios GP públicos en
  `tests/runtime/casos/arcgis-spatial-analysis.ts`. El ejemplo y el snippet de antes pasaban
  `Viewshed_Distance: 5000`, que falla (`GPLinearUnit` necesita un `LinearUnit`). El pitfall de trabajos fallidos
  revisaba `jobStatus` después de `waitForJobCompletion()`, pero un trabajo fallido rechaza con el JobInfo. La suma en
  el cliente no solo es lenta sino equivocada (54 M de 165 M, por el tope de 1000 filas). Los nombres de parámetro no
  distinguían mayúsculas en el servidor; lo que falla, con un mensaje opaco, es la ortografía y el tipo. Se cambió el
  pitfall de autenticación que era solo un comentario.
- **0.1.0** (2026-05-31): Versión inicial.
