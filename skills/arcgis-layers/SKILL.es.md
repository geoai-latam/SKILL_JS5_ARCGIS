---
name: arcgis-layers
description: >
  Agrega y consulta capas de datos con el ArcGIS Maps SDK for JavaScript 5.2:
  FeatureLayer, GeoJSONLayer, CSVLayer, GraphicsLayer y TileLayer. Cubre
  queryFeatures con createQuery (que trae el definitionExpression; un where suelto
  lo pierde), el tope silencioso de maxRecordCount y exceededTransferLimit,
  paginación (start/num), outFields, los errores de carga y lo nuevo de 5.2:
  consultas por distancia (Query.outDistance, Graphic.distance), timeInfo
  sobreescrito en tiempo de ejecución y SketchLayer (beta, reemplaza a MapNotesLayer).
  Usa esta skill cuando el usuario agregue datos a un mapa, consulte features, o
  filtre/cargue una capa.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: layers
tags:
  - featurelayer
  - geojson
  - query
  - graphicslayer
  - tilelayer
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Capas

> **Cuándo usar:** Activa esta skill cuando el usuario agregue datos a un mapa, ejecute una query
> de features, filtre con una definition expression, o cargue GeoJSON/CSV/graphics/tiles.

## Resumen

Las capas son los datos que pones en un mapa. Elige el tipo de capa según la fuente, y consulta y filtra en el
servidor.

- **Problema que resuelve:** cargar el tipo de capa correcto y leer sus features bien y con eficiencia.
- **A quién sirve:** desarrolladores que agregan datos operativos a un mapa o escena.
- **Patrón que enseña:** elegir la capa por la fuente, `createQuery()` para toda lectura, filtros en el servidor,
  paginación.
- **Qué NO cubre:** simbología (ver `arcgis-visualization`) ni capas 3D (ver `arcgis-3d-layers`).

## Inicio Rápido

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://.../FeatureServer/0", outFields: ["NAME", "POP"] });
map.add(layer);

const query = layer.createQuery(); // parte del definitionExpression de la capa
query.where = `(${query.where}) AND POP > 1000000`; // súmale condiciones, no lo reemplaces
query.outFields = ["NAME", "POP"];
const { features, exceededTransferLimit } = await layer.queryFeatures(query);
```

Medido con 5.2.12 en un servicio público de 3557 filas: `queryFeatures()` sin paginar devuelve **1000 filas** (el
`maxRecordCount` del servicio) y `exceededTransferLimit: true`, sin error.

## Árbol de Decisión

1. **¿Cuál es la fuente de datos?**
   - Feature service de ArcGIS → `FeatureLayer`.
   - Archivo/URL `.geojson` → `GeoJSONLayer` (WGS84; infiere el tipo de geometría y los campos).
   - `.csv` con coordenadas → `CSVLayer` (detecta nombres tipo `lat`/`lon`; otros nombres necesitan
     `latitudeField`/`longitudeField`).
   - Gráficos de cliente que dibujas → `GraphicsLayer`.
   - Bocetos que se deben guardar en un WebMap → `SketchLayer` (5.2, beta). `MapNotesLayer` está deprecada.
   - Teselas prerenderizadas → `TileLayer`.

2. **¿Leer features?**
   - Parte siempre de `layer.createQuery()` y súmale condiciones a su `where`.
   - Más filas que `maxRecordCount` → pagina con `start`/`num` + `orderByFields`, o cuenta primero con
     `queryFeatureCount`.
   - Lo más cercano primero / distancia por feature → `query.outDistance` (5.2), solo si
     `layer.capabilities.query.supportsOutDistance` es `true`.

**Por defecto:** `FeatureLayer` + `createQuery()` para datos de servicio; `GraphicsLayer` para gráficos de cliente.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Query from "@arcgis/core/rest/support/Query.js";
```

### Imports dinámicos (CDN)

```javascript
const FeatureLayer = await $arcgis.import("@arcgis/core/layers/FeatureLayer.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
// Las capas se siguen creando con la Core API y se agregan al mapa del componente.
import "@arcgis/map-components/components/arcgis-map";
```

## Conceptos Clave

### Concepto 1: el definitionExpression vive en createQuery, no en queryFeatures

`definitionExpression` filtra lo que la capa **pinta**. En las consultas solo se aplica porque `createQuery()` lo
copia en `query.where`. Medido con `definitionExpression: "st = 'TX'"`: reemplazar `query.where` por
`"pop2000 > 500000"` contó 29 ciudades (todo el país); un objeto plano `{ where }` o `new Query()` dio los mismos 29;
`(${query.where}) AND pop2000 > 500000` dio las 6 correctas.

### Concepto 2: createQuery() vs new Query()

`createQuery()` arranca con `where` = el filtro de la capa (o `1=1`), `returnGeometry: true` y `outFields: ["*"]`,
aunque la capa tenga sus propios `outFields` (medido: volvieron los 6 campos). `new Query()` arranca con
`returnGeometry: false` y `outFields: null`: medido, geometría `null` y solo el campo de visualización. Los
`outFields` de la capa controlan lo que carga la **vista** para pintar, hit tests y popups, no lo que devuelve
`queryFeatures`.

### Concepto 3: el tope silencioso y la paginación

Una consulta devuelve como máximo `maxRecordCount` filas del servicio y marca `exceededTransferLimit: true`; nada
lanza error. Pagina con `start`/`num` y un `orderByFields` estable (medido: página 1 New York, Los Angeles, Chicago;
página 2 Houston, Philadelphia, Phoenix), o cuenta primero con `queryFeatureCount`.

### Concepto 4: consultas por distancia (5.2)

`Query.outDistance` (un `OutDistance`) ordena por distancia y llena `Graphic.distance`. La distancia se mide desde
`outDistance.referenceGeometry` o, si no hay, desde `query.geometry`; sin ninguna de las dos, el servidor rechaza la
consulta.

```typescript
import OutDistance from "@arcgis/core/rest/support/OutDistance.js";

await layer.load();
if (!layer.capabilities?.query.supportsOutDistance) throw new Error("server cannot rank by distance");
const q = layer.createQuery();
q.geometry = clickPoint;
q.distance = 500;
q.units = "meters";
q.outDistance = new OutDistance({ returnDistance: true, order: "ascending", outDistanceUnit: "meters" });
const { features } = await layer.queryFeatures(q);
features.forEach((f) => console.log(f.attributes.NAME, f.distance));
```

Medido con 5.2.12 (detalle en `references/pitfalls.md`):

- Un servidor sin la capacidad (ArcGIS Server 10.91) **ignora** `outDistance`: la consulta resuelve, el orden no es
  por distancia y `distance` es `null`. Las capas alojadas en ArcGIS Online (servidor 12) dicen `true`.
- En un servicio guardado en WGS84, `outDistanceUnit` se rechaza ("not supported when the source spatial reference
  uses decimal degrees"), y sin ella la distancia llega en **grados** (Baltimore–Washington: 0,577).
- La distancia es **planar en la referencia espacial del servicio**: en una capa en Web Mercator a 35,6° de latitud,
  los metros que llegaron eran 1,231 × la distancia geodésica (= 1/cos 35,6°). Sirve para ordenar, no como longitud
  real.

### Concepto 5: timeInfo se puede sobreescribir en tiempo de ejecución (5.2)

Desde 5.2, `timeInfo` se puede fijar en el constructor o **después de `load()`** en `FeatureLayer`, `GeoJSONLayer`,
`CSVLayer`, `OGCFeatureLayer`, `SceneLayer`, `StreamLayer` y otras (antes quedaba fijo al cargar). Medido en un
GeoJSONLayer: asignar `{ startField: "alta" }` después de cargar hizo que una consulta con `timeExtent` contara 1; al
cambiar a `"cierre"` contó 0. Pero `fullTimeExtent` queda en `null`, y el `getTimeExtentFromLayers([layer])` de la
documentación devolvió `{ start: null, end: null }`. Calcúlalo con `outStatistics` min/max sobre el campo (ver
`references/examples.md`).

## Pitfalls Comunes (Top 3)

### Pitfall 1: Reemplazar el where que trae el filtro de la capa

```typescript
// ❌ Anti-patrón
const layer = new FeatureLayer({ url, definitionExpression: "st = 'TX'" });
const q = layer.createQuery();
q.where = "pop2000 > 500000"; // el filtro de TX desaparece
```

```typescript
// ✅ Correcto
const q = layer.createQuery();
q.where = `(${q.where}) AND pop2000 > 500000`;
```

**Impacto:** medido: 29 resultados en vez de 6. El mapa muestra solo Texas, mientras la lista, el conteo y la
exportación cubren todo el país.

### Pitfall 2: Filtrar en el cliente lo que el servidor cortó

```typescript
// ❌ Anti-patrón
const all = await layer.queryFeatures();
const capitals = all.features.filter((f) => f.attributes.capital === "Y");
```

```typescript
// ✅ Correcto
const q = layer.createQuery();
q.where = "capital = 'Y'";
const { features } = await layer.queryFeatures(q);
```

**Impacto:** medido: la consulta sin filtro se detuvo en 1000 de 3557 filas (`exceededTransferLimit: true`), así que
el filtro en el cliente encontró **11** capitales; el `where` en el servidor encontró las **51**. No es solo lento:
da un resultado equivocado.

### Pitfall 3: Armar un `new Query()` y esperar geometría

```typescript
// ❌ Anti-patrón
const q = new Query({ where: "1=1", num: 10 }); // returnGeometry false, outFields null
const { features } = await layer.queryFeatures(q);
view.goTo(features); // la geometría es null
```

```typescript
// ✅ Correcto
const q = layer.createQuery(); // returnGeometry true; o pon q.returnGeometry = true y q.outFields
q.num = 10;
```

**Impacto:** medido: `geometry === null` y los atributos solo traían el campo de visualización.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de Layer + Query + OutDistance + SketchLayer | `references/api-detail.md` |
| Ejemplos de GeoJSON, CSV, query, lo más cercano primero, timeInfo | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-core-maps` — el mapa/vista donde van las capas
- `arcgis-visualization` — simboliza las capas
- `arcgis-3d-layers` — tipos de capa 3D

## Samples de Referencia

- [intro-feature-layer](https://developers.arcgis.com/javascript/latest/sample-code/layers-featurelayer/)
- [GeoJSONLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-geojson/)
- [SketchLayer](https://developers.arcgis.com/javascript/latest/sample-code/layers-sketchlayer/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Nuevo Concepto 4 sobre `Query.outDistance`/`Graphic.distance`, con tres trampas
  medidas: un servidor sin `supportsOutDistance` lo ignora en silencio (sin orden, `distance: null`), un servicio en
  WGS84 rechaza `outDistanceUnit` y devuelve grados, y la distancia es planar (×1,231 de la geodésica en Web Mercator
  a 35,6°). Nuevo Concepto 5: `timeInfo` sobreescribible después de `load()` (medido), pero `fullTimeExtent` queda
  en `null` y `getTimeExtentFromLayers` dio `null..null`; min/max con `outStatistics`. `SketchLayer` (beta) reemplaza
  a la deprecada `MapNotesLayer`; los ítems de Map Notes existentes siguen cargando como `map-notes` salvo que el flag
  `sketch-layer-enabled` se fije antes de cargar el SDK (fijarlo después no hizo nada, medido). Todas las medidas de
  5.1 se repitieron en 5.2.12: mismos valores (1000 filas, 29 vs 6, 11 vs 51).

- **0.2.0** (2026-10-27): SDK 5.1. Medido en `tests/runtime/casos/arcgis-layers.ts` sobre un servicio público de
  3557 filas. Nuevo pitfall principal: reemplazar `createQuery().where` pierde el `definitionExpression` de la capa
  (29 resultados en vez de 6). El inicio rápido usaba `outFields: ["*"]` contra su propio consejo. El viejo pitfall 3
  ("returnGeometry varía") ahora es preciso: `createQuery()` es `true`, `new Query()` es `false`. Filtrar en el cliente
  queda demostrado como incorrecto, no solo lento (tope de 1000 filas: 11 capitales en vez de 51). Los `outFields`
  de la capa no limitan `queryFeatures`.
- **0.1.0** (2026-05-31): Versión inicial.
