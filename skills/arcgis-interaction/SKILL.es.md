---
name: arcgis-interaction
description: >
  Maneja la interacción usuario-mapa en el ArcGIS Maps SDK for JavaScript 5.2:
  view.hitTest para identificar features clicadas (resultados tipados,
  include/exclude, excludeLabels, objetivos ScreenRect/ScreenPolygon, outFields en
  capas de servicio, el suelo del SceneView), eventos click y pointer-move con
  promiseUtils.debounce, resaltado con FeatureFilter, dibujo con SketchViewModel o
  arcgis-sketch, y selección por caja o lazo con arcgis-selection-toolbar y
  arcgis-selection-list. Usa esta skill cuando el usuario haga clic/tap en el
  mapa para seleccionar features, dibuje geometrías, o construya interacciones de
  mapa personalizadas.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: interaction
tags:
  - hittest
  - pointer-events
  - sketch
  - selection
  - drawing
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Interacción

> **Cuándo usar:** Activa esta skill cuando el usuario haga clic/tap en el mapa para identificar
> features, dibuje geometrías, o cablee interacciones de pointer personalizadas.

## Resumen

La interacción convierte eventos del puntero en acciones espaciales: identificar qué hay bajo el cursor, o dibujar
formas nuevas.

- **Problema que resuelve:** conectar los gestos del usuario con features y geometrías.
- **A quién sirve:** desarrolladores que construyen herramientas de selección, identificación y dibujo.
- **Patrón que enseña:** `view.hitTest` con resultados tipados para identificar; `SketchViewModel` /
  `arcgis-sketch` para dibujar.
- **Qué NO cubre:** popups (ver `arcgis-popup-templates`) ni persistir la edición (ver `arcgis-editing`).

## Inicio Rápido

```typescript
view.on("click", async (event) => {
  const { results } = await view.hitTest(event, { include: [myLayer] });
  const hit = results.find((r) => r.type === "graphic"); // estrecha antes de leer .graphic
  if (hit?.type === "graphic") console.log(hit.graphic.attributes);
});
```

En una `FeatureLayer` **de servicio**, `hit.graphic.attributes` solo trae lo que el cliente cargó: medido con
5.2.12, solo `objectid`. Pon en la capa `outFields` con los campos que vas a leer (o `["*"]`).

## Árbol de Decisión

1. **¿Identificar lo que el usuario clicó?**
   - Sí → `view.hitTest(event, { include: [layer] })`, y estrecha `r.type === "graphic"`.
   - Necesitas campos de una capa de servicio → `outFields` en la capa, o `layer.queryFeatures` con el object id.

2. **¿Dejar que el usuario dibuje?**
   - UI rápida → componente `arcgis-sketch` (crea y agrega su propia `GraphicsLayer`).
   - Control propio → `SketchViewModel({ view, layer })`.

3. **¿Hover o seguimiento continuo?**
   - Sí → `view.on("pointer-move", ...)` envuelto en `promiseUtils.debounce`.

4. **¿Seleccionar muchas features a la vez (caja, lazo, lista)?**
   - UI → `arcgis-selection-toolbar` + `arcgis-selection-list` (5.2); los dos usan `view.selectionManager`.
   - Código → `view.hitTest(screenRect | screenPolygon)` o `view.selectionManager.replace(layer, ids)`.

**Por defecto:** `hitTest` + `include` + estrechar el tipo para identificar; `SketchViewModel` para dibujar por
código.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import SketchViewModel from "@arcgis/core/widgets/Sketch/SketchViewModel.js";
import * as promiseUtils from "@arcgis/core/core/promiseUtils.js";
```

### Imports dinámicos (CDN)

```javascript
const SketchViewModel = await $arcgis.import("@arcgis/core/widgets/Sketch/SketchViewModel.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-sketch";
import "@arcgis/map-components/components/arcgis-selection-toolbar"; // 5.2
import "@arcgis/map-components/components/arcgis-selection-list"; // 5.2
```

## Conceptos Clave

### Concepto 1: los resultados de hitTest son tipados

`view.hitTest(target, { include?, exclude?, excludeLabels? })` resuelve a `{ results }`. El objetivo es un punto de
pantalla, un evento de clic, un `ScreenRect` `{ x, y, width, height }` (5.1) o, nuevo en 5.2, un `ScreenPolygon` (un
arreglo de puntos de pantalla). Medido con 5.2.12: un rectángulo o un polígono sobre dos features devolvió 2
resultados, y un triángulo sobre una, 1. En 5.x cada elemento es una
unión (`graphic`, `media`, `route`, `raster`, `layer`) con un campo `type`, así que TypeScript rechaza
`results[0].graphic` hasta que compruebes `type === "graphic"`. Medido con dos capas en el mismo punto: los
resultados llegan con la capa de arriba primero (`graphic:dibujos, graphic:cuadros`); `include` y `exclude`
filtran como dice la documentación. Un clic sobre una **etiqueta** devuelve el graphic del feature etiquetado, no
un objeto aparte; con `excludeLabels: true` (5.2) el mismo clic sobre la etiqueta no devolvió nada, y un clic sobre
el símbolo siguió acertando. `event.pointerType` (5.2) distingue `"mouse"`, `"touch"` y `"pen"` (medido: `"mouse"`).

### Concepto 2: el SceneView agrega el suelo

En un `SceneView` el suelo **no** está en `results`: medido, un clic sobre terreno vacío da `results: []` y el
punto en `response.ground.mapPoint`. Filtrar en 3D con `include` sirve para las otras capas, no para el terreno.

### Concepto 3: SketchViewModel

`SketchViewModel({ view, layer })` dibuja en una `GraphicsLayer`. En 5.x `create(tool)` devuelve una **Promise**;
espérala antes de que llegue la entrada: medido en 5.2.12, un clic enviado justo después de un `create("point")` sin
`await` se perdió (sin eventos, 0 gráficos), y con `await` dibujó 1 punto.
Estados medidos: un punto da `start, complete`; un polígono `start, active` (una vez por vértice y por movimiento
del cursor) y luego `complete`. Llamar `create()` otra vez a mitad del dibujo **cancela** el primero
(`polygon:cancel`) y arranca la nueva herramienta; nada se apila. `arcgis-sketch` trae por defecto
`creationMode: "continuous"`: después de una forma la herramienta queda lista para la siguiente.

En 5.2 `arcgis-sketch` ganó `addGraphic(s)`, `removeGraphic(s)`, `hasGraphic`, `canUndo()`/`canRedo()`,
`place(mesh)` (3D) y los símbolos `activeFillSymbol`/`activeLineSymbol`/`activeVertexSymbol`. Medido: `addGraphic`
puso 1 gráfico en la capa del sketch y `removeGraphic` lo quitó; `canUndo()` siguió en `false`, así que lo agregado
por código no es un paso que se pueda deshacer. `useLegacyCreateTools` está deprecado; `useViewOptions` (beta) está
en `arcgis-map-tools`.

### Concepto 4: Selección (componentes de 5.2)

`arcgis-selection-toolbar` (herramientas de rectángulo, lazo, polígono y punto; agregar, quitar o reemplazar) y
`arcgis-selection-list` (las features seleccionadas, agrupadas por capa) trabajan sobre el `selectionManager` de la
vista, salvo que les pases otro. Medido: los dos reportaron el mismo manager que `view.selectionManager`, la barra
tomó la capa del mapa como su única fuente, `view.selectionManager.replace(layer, [1])` apareció en la lista
(`count: 1`) y un rectángulo arrastrado después de `activateTool("rectangle")` seleccionó la feature y disparó
`arcgisComplete`. Para resaltar por una condición en vez de por id, los layer views 2D aceptan un `FeatureFilter` en
`highlight()` (5.2; medido: el filtro que tocaba 2 features cambió el doble de píxeles que el que tocaba 1, y
`remove()` dejó la imagen como estaba).

## Pitfalls Comunes (Top 3)

### Pitfall 1: Leer atributos que la capa de servicio nunca cargó

```typescript
// ❌ Anti-patrón
const states = new FeatureLayer({ url }); // outFields por defecto
view.on("click", async (e) => {
  const hit = (await view.hitTest(e, { include: [states] })).results[0];
  if (hit?.type === "graphic") console.log(hit.graphic.attributes.state_name); // undefined
});
```

```typescript
// ✅ Correcto
const states = new FeatureLayer({ url, outFields: ["state_name", "pop2000"] });
```

**Impacto:** medido en el servicio público de estados de EE. UU.: el hit por defecto traía 1 campo
(`objectid`); con `outFields: ["*"]`, 9 campos y `state_name = "Kansas"`. Sin error, solo `undefined`.

### Pitfall 2: Actuar en cada estado del evento de sketch

```typescript
// ❌ Anti-patrón
sketch.on("create", (e) => save(e.graphic)); // también se dispara en start/active
```

```typescript
// ✅ Correcto
sketch.on("create", (e) => { if (e.state === "complete") save(e.graphic); });
```

**Impacto:** medido: un polígono de tres vértices disparó 4 eventos `active` antes de `complete`; hasta un punto
dispara `start` primero. Cada uno guardaría una geometría a medias.

### Pitfall 3: Correr un hitTest en cada pointer-move

```typescript
// ❌ Anti-patrón
view.on("pointer-move", async (e) => highlight(await view.hitTest(e)));
```

```typescript
// ✅ Correcto
const hover = promiseUtils.debounce(async (e: { x: number; y: number }) => highlight(await view.hitTest(e)));
const handle = view.on("pointer-move", (e) => {
  hover(e).catch((err) => { if (!promiseUtils.isAbortError(err)) throw err; });
});
// después: handle.remove();
```

**Impacto:** el SDK no limita `pointer-move` (medido: llegaron 30 de 30 movimientos). Con 30 llamadas seguidas, el
código plano corrió 30 hitTests; el que tiene debounce resolvió 2 y abortó 28 con `AbortError`, que hay que
tragarse.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Firmas de hitTest / SketchViewModel | `references/api-detail.md` |
| Ejemplos de identify / dibujo / selección | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-popup-templates` — muestra info de features clicadas
- `arcgis-editing` — persiste geometrías dibujadas/editadas
- `arcgis-feature-effects` — enfatiza la selección

## Samples de Referencia

- [hitTest](https://developers.arcgis.com/javascript/latest/sample-code/view-hittest/)
- [SketchViewModel](https://developers.arcgis.com/javascript/latest/sample-code/sketch-geometries/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Medido de nuevo con 5.2.12 (18 comprobaciones en
  `tests/runtime/casos/arcgis-interaction.ts`): todo lo de 5.1 se sostiene. Se añadieron hitTest con
  `ScreenRect`/`ScreenPolygon` (2 aciertos sobre dos features) y `excludeLabels` (un clic en la etiqueta no devuelve
  nada), `ClickEvent.pointerType`, `highlight(FeatureFilter)` en 2D, los métodos 5.2 de `arcgis-sketch` (`addGraphic`
  no crea un paso de deshacer) y los nuevos `arcgis-selection-toolbar` / `arcgis-selection-list`, medidos compartiendo
  `view.selectionManager`.

- **0.2.0** (2026-10-27): SDK 5.1. Medido en `tests/runtime/casos/arcgis-interaction.ts`. Los resultados de
  hitTest son una unión tipada: estrecha `type === "graphic"` (el viejo `results[0].graphic` no compila). Nuevo
  pitfall principal: las capas de servicio devuelven solo `objectid` en el hit si no pones `outFields`. Dos pitfalls
  extendidos eran falsos: el SceneView pone el suelo en `response.ground`, no en `results`, y un segundo `create()`
  cancela el primero en vez de apilarse. El pitfall de "hacerlo fuera del hilo" era relleno; lo reemplaza
  `promiseUtils.debounce` (medido: corrieron 2 de 30 hitTests).
- **0.1.0** (2026-05-31): Versión inicial.
