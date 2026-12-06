---
name: arcgis-utility-networks
description: >
  Trabaja con utility networks en el ArcGIS Maps SDK for JavaScript 5.2: cargar
  una UtilityNetwork (de un web map o de la URL de una capa; los servicios
  protegidos se quedan esperando en un diálogo de inicio de sesión), correr
  trazados con utilityNetwork.trace() y TraceParameters (el nombre de JS es
  namedTraceConfigurationGlobalId; el nombre REST se descarta en silencio), armar
  ubicaciones con createTraceLocation() y recorrer asociaciones con
  traverseAssociations() (5.2), y el componente
  arcgis-utility-network-trace-analysis con sus subcomponentes, resultados,
  acciones y deprecaciones de 5.2 (necesita un web map que guarde la red). Usa
  esta skill cuando el usuario analice utility networks (agua, electricidad, gas),
  corra un trazado o trabaje con terminales o asociaciones.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: specialized
tags:
  - utility-network
  - trace
  - terminals
  - isolation
  - networks
requires:
  - arcgis-layers
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Utility Networks

> **Cuándo usar:** Activa esta skill cuando el usuario cargue una utility network, corra un trace, o
> analice conectividad (agua/electricidad/gas).

## Resumen

Una `UtilityNetwork` modela infraestructura conectada; un trazado sigue la conectividad desde unos puntos de inicio.

- **Problema que resuelve:** análisis de conectividad sobre infraestructura de servicios.
- **A quién sirve:** desarrolladores que construyen apps de redes de agua, electricidad y gas.
- **Patrón que enseña:** tomar la red de un web map, iniciar sesión, elegir una configuración de trazado con nombre,
  trazar.
- **Qué NO cubre:** capas genéricas (ver `arcgis-layers`), ruteo (ver `arcgis-rest-services`) ni el inicio de sesión
  en sí (ver `arcgis-authentication`).

## Inicio Rápido

```typescript
import WebMap from "@arcgis/core/WebMap.js";
import type Graphic from "@arcgis/core/Graphic.js";

// feature: una feature de la red que eligió el usuario, p. ej. con view.hitTest()
export async function traceFrom(feature: Graphic) {
  const webMap = new WebMap({ portalItem: { id: "YOUR_UN_WEBMAP_ID" } }); // un web map que guarda la red
  await webMap.load();
  const un = webMap.utilityNetworks?.at(0);
  if (!un) return;
  await un.load();
  const config = un.sharedNamedTraceConfigurations[0]; // configuraciones guardadas con el web map
  const start = un.createTraceLocation(feature, "starting-point"); // 5.2: terminal o posición en la línea
  const result = await un.trace({ namedTraceConfigurationGlobalId: config.globalId, traceLocations: [start] });
  console.log(result.elements.length, result.startingPointsIgnored);
}
```

Los servicios de utility network están protegidos: la app tiene que iniciar sesión primero (`arcgis-authentication`).
El ejemplo público de Naperville de Esri responde "Token Required" sin sesión (medido de nuevo con 5.2.12: `load()`
sigue pendiente a los 15 s, con un diálogo de inicio de sesión). `createTraceLocation()` (5.2) toma el terminal o la
posición en la línea de la feature; llámalo sobre una red cargada, o el `globalId` sale vacío (medido).

## Árbol de Decisión

1. **¿Necesitas una UI de trazado lista?**
   - Sí → `arcgis-utility-network-trace-analysis` en un mapa cargado desde un web map que guarda la red.
   - No `arcgis-utility-network-trace`: deprecado desde 5.0.

2. **¿UI de trazado propia?**
   - Sí → los subcomponentes de 5.2 (`arcgis-utility-network-trace-inputs`, `-trace-results`, `-picker`…), o un
     `arcgis-utility-network-trace-results` en el slot `results` del componente de análisis.

3. **¿Lógica de trazado propia?**
   - Sí → `un.trace({ namedTraceConfigurationGlobalId, traceLocations })` (llena `gdbVersion` y `moment`), o el
     `trace(url, new TraceParameters(...))` de REST cuando solo tienes la URL del servicio.
   - Contenedores, estructuras, áreas sucias → `traverseAssociations(url, new TraverseAssociationsParameters(...))`
     (5.2).

4. **¿Qué tipo de trazado?**
   - Conectividad → `connected`; flujo → `upstream`/`downstream`; válvulas → `isolation`; un camino → `path`
     (`shortest-path` está deprecado en ArcGIS Pro 3.7 y Enterprise 12.1).

**Por defecto:** el componente de análisis de trazado para la UX estándar; `un.trace()` con una configuración con
nombre para trabajo propio.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import UtilityNetwork from "@arcgis/core/networks/UtilityNetwork.js";
import TraceParameters from "@arcgis/core/rest/networks/support/TraceParameters.js";
```

### Imports dinámicos (CDN)

```javascript
const UtilityNetwork = await $arcgis.import("@arcgis/core/networks/UtilityNetwork.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-utility-network-trace-analysis";
```

## Conceptos Clave

### Concepto 1: De dónde sale la red

Un web map guardado con una utility network la expone como `webMap.utilityNetworks`, junto con las configuraciones de
trazado compartidas con él (`sharedNamedTraceConfigurations`). `new UtilityNetwork({ layerUrl })` también sirve, pero
entonces no hay configuraciones compartidas; pídelas al servicio con `un.queryNamedTraceConfigurations()`.

### Concepto 2: Un trazado es una configuración más unas ubicaciones

Una configuración de trazado con nombre (su `globalId`) trae el tipo de trazado, los tiers y los filtros. Las
ubicaciones son `starting-point`, `stopping-point` o `barrier`, cada una con el `globalId` de una feature, con un
`terminalId` en dispositivos de varios terminales o un `percentAlong` en líneas.

### Concepto 3: Lee lo que el trazado ignoró

`TraceResult` devuelve `elements`, `aggregatedGeometry`, `globalFunctionResults`, y también `startingPointsIgnored` y
`warnings`: una ubicación que la red no pudo usar no hace fallar el trazado, se reporta ahí. La 5.2 agrega
`sourceJSON`, la respuesta cruda del servicio.

### Concepto 4: El componente de análisis de trazado en 5.2

`arcgis-utility-network-trace-analysis` ahora expone el último `traceResult` y `traceError`, emite
`arcgisTraceResultReady` y `arcgisError`, acepta `actions` sobre las features (`arcgisTriggerAction`), `flowItems`
extra y un slot `results`. `aggregatedGeometryGraphicsColor` y `arcgisHideGraphicsChange` están deprecados: usa
`aggregatedGeometryResultsGraphicsColor` y `arcgisPropertyChange`. Medido con 5.2.12 antes de cualquier trazado: el
color nuevo era `#ffff00`, el tamaño 12, `traceResult` y `traceError` `undefined`; poner el color deprecado cambió el
nuevo, y `arcgisPropertyChange` se emitió para los dos colores y para `hideGraphics`.

## Pitfalls Comunes (Top 3)

### Pitfall 1: Usar en JavaScript el nombre del parámetro REST

```typescript
// ❌ Anti-patrón: el nombre REST; la clase de JS lo descarta
new TraceParameters({ traceConfigurationGlobalId: cfgId } as never);
```

```typescript
// ✅ Correcto: el nombre de JS, que se serializa como traceConfigurationGlobalId
new TraceParameters({ namedTraceConfigurationGlobalId: cfgId });
```

**Impacto:** medido con 5.2.12: con el nombre REST, `namedTraceConfigurationGlobalId` es `null` y `toJSON()` no trae
ninguna configuración, sin error. El trazado sale sin ella.

### Pitfall 2: Pasarle un objeto plano al trace de REST

```typescript
// ❌ Anti-patrón
await trace.trace(url, { traceType: "connected", traceLocations }); // TypeError: a.toJSON is not a function
```

```typescript
// ✅ Correcto
await trace.trace(url, new TraceParameters({ namedTraceConfigurationGlobalId: cfgId, traceLocations }));
// o, con la red cargada: await un.trace({ namedTraceConfigurationGlobalId: cfgId, traceLocations })
```

**Impacto:** medido con 5.2.12: el módulo REST llama `toJSON()` sobre sus parámetros y lanza un `TypeError` antes de
cualquier petición. TypeScript strict también rechaza el objeto plano (TS2740).

### Pitfall 3: Construir sobre el componente de trazado deprecado

```html
<!-- ❌ Anti-patrón -->
<arcgis-utility-network-trace></arcgis-utility-network-trace>
```

```html
<!-- ✅ Correcto, dentro de un mapa cargado desde un web map que guarda la red -->
<arcgis-map item-id="YOUR_UN_WEBMAP_ID">
  <arcgis-utility-network-trace-analysis slot="top-right"></arcgis-utility-network-trace-analysis>
</arcgis-map>
```

**Impacto:** `arcgis-utility-network-trace` está `@deprecated since 5.0` y se va en la 6.0. Su reemplazo necesita la red
en el web map: medido con 5.2.12 en un mapa con solo un basemap, llegó a `state: "ready"` y pintó sus pestañas
("Inputs", "Results") sin nada que trazar; el mensaje de consola de 5.1 sobre un `utilityNetworks` vacío ya no
apareció.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de UtilityNetwork / trace / traverseAssociations, subcomponentes de 5.2 | `references/api-detail.md` |
| Ejemplos de trace | `references/examples.md` |
| Más pitfalls (enlace del picker, createTraceLocation, componentes quitados) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-layers` — las feature layers de la red
- `arcgis-editing` — edita features de la red
- `arcgis-interaction` — elige starting points en el mapa

## Samples de Referencia

- [Utility network trace](https://developers.arcgis.com/javascript/latest/sample-code/utility-network-trace/)
- [UtilityNetwork](https://developers.arcgis.com/javascript/latest/references/core/networks/UtilityNetwork/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Se volvió a correr `tests/runtime/casos/arcgis-utility-networks.ts` con 5.2.12
  (11/11), todavía sin credenciales, así que ningún trazado corrió de punta a punta. Los valores de 5.1 se mantuvieron
  (nombre REST descartado, TypeError de `toJSON`, Naperville pendiente en un diálogo de inicio de sesión). Agregado y
  medido: `createTraceLocation()` (terminal 1 para un punto, `percentAlong: 0.5` para una línea, `globalId` vacío con la
  red sin cargar, no lanza sin geometría), `TraverseAssociationsParameters` (el `direction` como texto de la doc y el
  arreglo del tipo se serializan igual), los miembros y deprecaciones de 5.2 del análisis de trazado (color por defecto
  `#ffff00`, tamaño 12; el color deprecado alimenta el nuevo) y `arcgis-utility-network-picker` (anidado en el mapa no
  se enlaza: "No map view found"; con `view`: "No utility networks found in the map"). Se documentaron los
  subcomponentes de 5.2, `TraceResult.sourceJSON`, `disable-execute-on-default-version` y los cuatro componentes que la
  5.2 quitó (todos `@internal` en 5.1).
- **0.2.0** (2026-10-27): SDK 5.1. Pruebas en tiempo de ejecución en `tests/runtime/casos/arcgis-utility-networks.ts`,
  sin credenciales (el ejemplo público de Naperville pide token, y el arnés no inicia sesión), así que ningún trazado
  corrió de punta a punta. Se arregló: el parámetro de configuración era el nombre REST `traceConfigurationGlobalId`,
  que la clase de JS descarta en silencio (medido); el ejemplo del trace de REST pasaba un objeto plano, que lanza
  `TypeError: n2.toJSON is not a function` (medido; era también el bloque que fallaba con TS2740);
  `dataElement.domainNetworks` se cambió por los miembros con tipos. Nuevo: `arcgis-utility-network-trace` está
  deprecado desde 5.0, su reemplazo necesita un web map que guarde la red (medido), un servicio protegido deja `load()`
  pendiente en un diálogo de inicio de sesión (medido), `un.trace()`, `startingPointsIgnored` y `shortest-path`
  deprecado. Se reemplazaron los cinco pitfalls que eran solo comentarios.
- **0.1.0** (2026-05-31): Versión inicial.
