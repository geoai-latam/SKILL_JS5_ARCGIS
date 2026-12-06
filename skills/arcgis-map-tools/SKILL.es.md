---
name: arcgis-map-tools
description: >
  Agrega herramientas interactivas al mapa con los Map Components del ArcGIS Maps
  SDK for JavaScript 5.2: arcgis-sketch para dibujar, los componentes de medición
  por tipo (arcgis-measurement se quitó en 5.2) agrupados en
  arcgis-exploratory-analysis (beta), los análisis de medición por código, y
  arcgis-snapping-controls, que debe compartir un SnappingOptions con el sketch (el
  suyo, o view.options.snapping con useViewOptions) para tener efecto. Usa esta
  skill cuando el usuario agregue herramientas de dibujo, medición o snapping a un
  mapa o escena.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: specialized
tags:
  - sketch
  - measurement
  - snapping
  - tools
  - components
requires:
  - arcgis-interaction
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Herramientas de Mapa

> **Cuándo usar:** Activa esta skill cuando el usuario agregue herramientas de dibujo, medición o
> snapping a un mapa o escena.

## Resumen

Estos componentes le dan al usuario dibujo, medición y snapping ya hechos.

- **Problema que resuelve:** la UX estándar de dibujo y medición sin escribir la interacción a mano.
- **A quién sirve:** desarrolladores que agregan herramientas interactivas a una app de mapas.
- **Patrón que enseña:** anidar el componente en el mapa, conectar lo que no se conecta solo, leer resultados.
- **Qué NO cubre:** dibujo por código y hit tests (ver `arcgis-interaction`) ni persistencia (`arcgis-editing`).

## Inicio Rápido

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="12">
  <arcgis-sketch slot="top-right"></arcgis-sketch>
  <arcgis-snapping-controls slot="bottom-right"></arcgis-snapping-controls>
  <arcgis-distance-measurement-2d slot="top-left"></arcgis-distance-measurement-2d>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-sketch";
import "@arcgis/map-components/components/arcgis-snapping-controls";
import "@arcgis/map-components/components/arcgis-distance-measurement-2d";

const sketch = document.querySelector("arcgis-sketch")!;
const snapping = document.querySelector("arcgis-snapping-controls")!;
await sketch.componentOnReady();
snapping.snappingOptions = sketch.snappingOptions; // NO lo comparten solos
```

## Árbol de Decisión

1. **¿Dibujar/editar geometría de forma interactiva?**
   - Sí → `arcgis-sketch` (crea una `GraphicsLayer` "Sketch Layer" y la agrega al mapa).

2. **¿Medir?**
   - Mapa 2D → `arcgis-distance-measurement-2d` / `arcgis-area-measurement-2d`.
   - Escena 3D → `arcgis-direct-line-measurement-3d` / `arcgis-area-measurement-3d` / `arcgis-volume-measurement`.
   - Varias herramientas en un panel → anídalas en `arcgis-exploratory-analysis` (beta, 5.2). En 5.2 no existe
     `arcgis-measurement`.
   - Un valor en código, sin UI → `DistanceMeasurementAnalysis` / `AreaMeasurementAnalysis` en `view.analyses`.

3. **¿Snapping al dibujar?**
   - Sí → comparte un solo `SnappingOptions` entre el sketch y `arcgis-snapping-controls`, y agrega
     `featureSources`.
   - La misma configuración para sketch, editor y mediciones → `view.options` (beta, 5.2) + `useViewOptions`.

**Por defecto:** `arcgis-sketch` para dibujar, y el componente de medición 2D/3D que corresponda a la vista.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import DistanceMeasurementAnalysis from "@arcgis/core/analysis/DistanceMeasurementAnalysis.js";
import FeatureSnappingLayerSource from "@arcgis/core/views/interactive/snapping/FeatureSnappingLayerSource.js";
```

### Imports dinámicos (CDN)

```javascript
const DistanceMeasurementAnalysis = await $arcgis.import("@arcgis/core/analysis/DistanceMeasurementAnalysis.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-exploratory-analysis"; // beta, 5.2
import "@arcgis/map-components/components/arcgis-distance-measurement-2d";
import "@arcgis/map-components/components/arcgis-area-measurement-2d";
import "@arcgis/map-components/components/arcgis-snapping-controls";
```

## Conceptos Clave

### Concepto 1: el componente de sketch

`arcgis-sketch` da una barra para dibujar y editar. Medido con 5.2.12: agrega al mapa su propia `GraphicsLayer` con
título "Sketch Layer" (`listMode: "show"`, así que aparece en una lista de capas). Las formas viven solo en esa capa;
léelas desde `arcgisCreate` / `arcgisUpdate` y guárdalas tú. Los métodos de 5.2 (`addGraphic`, `canUndo`…) están en
`arcgis-interaction`.

### Concepto 2: componentes de medición y análisis

`arcgis-measurement` **ya no existe** en 5.2 (en 5.1 no estaba deprecado): su import no resuelve y la etiqueta queda
como un elemento sin definir. Usa los componentes por tipo. Los 2D arrancan en `state: "ready"` con
`unit: "metric"` (un sistema: cambia entre m y km según el tamaño). Para ofrecer varios, anídalos en
`arcgis-exploratory-analysis` (beta): medido, arranca sin `activeAnalysis`, `active-analysis="arcgis-area-measurement-2d"`
cambia de herramienta, y cada hijo deja su propio análisis en `view.analyses` (2 para 2 hijos). Nuevo en 5.2 en todos
los componentes de medición: `interactionDisabled` (medido: `start()` pasó a `state: "measuring"` sin él y se quedó en
`"ready"` con él) y `hideResetUnitsButton`. En código, una medición es un **análisis**: medido, un
`DistanceMeasurementAnalysis` con una línea de 0,05° a 4,6°N dio **5,5 km (geodésica)**, y un cuadrado de
0,01° × 0,01° dio 1 227 040 m² con 4 km de perímetro, leídos de `(await view.whenAnalysisView(a)).result`.

### Concepto 3: el snapping es configuración, compartida por referencia

Cada componente tiene **su propio** `snappingOptions`. Medido: con `arcgis-sketch` y `arcgis-snapping-controls` en el
mismo mapa, los dos objetos eran distintos, y activar el snapping en los controles dejó el del sketch en
`enabled: false`. Valores por defecto en el sketch: `enabled: false`, `selfEnabled: true`, `featureEnabled: true`,
`distance: 5` px, **0** `featureSources`, `gridEnabled: false`.

5.2 agrega **`view.options`** (`ViewOptions`, beta): `snapping`, `tooltips`, `displayUnits` e `inputUnits`
compartidos por los componentes y view models que lo piden con `useViewOptions` (`arcgis-sketch`, `arcgis-editor`,
`SketchViewModel`; por defecto `false`). Valores medidos en un mapa 2D: `snapping.enabled: false`,
`tooltips.enabled: false`, `displayUnits.length` sin fijar. Los componentes de medición heredan las unidades sin
pedirlo: `view.options.displayUnits.length = "feet"` cambió el `unit` de un componente de distancia de `"metric"` a
`"feet"`, y un `unit` puesto en el componente lo sobreescribe solo para ese componente. Límite conocido (en el
`.d.ts`): los componentes de medición 2D todavía no leen `view.options.snapping`. Las clases viejas
`views/interactive/snapping/SnappingOptions` y `Sketch*Options` están deprecadas a favor de
`views/interactive/options/*`.

## Pitfalls Comunes (Top 3)

### Pitfall 1: Esperar que los controles de snapping manejen el sketch

```html
<!-- ❌ Anti-patrón: dos SnappingOptions separados -->
<arcgis-sketch></arcgis-sketch>
<arcgis-snapping-controls></arcgis-snapping-controls>
```

```typescript
// ✅ Correcto
snapping.snappingOptions = sketch.snappingOptions;
sketch.snappingOptions.featureSources.add(new FeatureSnappingLayerSource({ layer: parcels, enabled: true }));
```

```typescript
// ✅ También correcto en 5.2 (beta): una sola configuración en la vista
const viewElement = document.querySelector("arcgis-map")!;
snapping.snappingOptions = viewElement.view.options.snapping;
sketch.useViewOptions = true; // aplica desde el próximo create/update
```

**Impacto:** medido: el usuario activa el snapping y el sketch sigue en `enabled: false`. Nada se ajusta y no hay
error. Con `useViewOptions` el sketch conserva su propio objeto `snappingOptions` (medido: sigue separado, con
`enabled: false`) pero lo ignora.

### Pitfall 2: Un componente de medición 3D en un mapa 2D

```html
<!-- ❌ Anti-patrón -->
<arcgis-map><arcgis-direct-line-measurement-3d></arcgis-direct-line-measurement-3d></arcgis-map>
```

```html
<!-- ✅ Correcto -->
<arcgis-map><arcgis-distance-measurement-2d></arcgis-distance-measurement-2d></arcgis-map>
```

**Impacto:** medido: `start()` resuelve, `state` pasa a `"unsupported"` y la única señal es un error en la consola
("only supported in 3D views").

### Pitfall 3: `arcgis-measurement` (quitado en 5.2)

```html
<!-- ❌ Anti-patrón: código de 5.1 -->
<arcgis-map><arcgis-measurement active-tool="distance"></arcgis-measurement></arcgis-map>
```

```html
<!-- ✅ Correcto -->
<arcgis-map basemap="osm">
  <arcgis-exploratory-analysis slot="top-right">
    <arcgis-distance-measurement-2d></arcgis-distance-measurement-2d>
    <arcgis-area-measurement-2d></arcgis-area-measurement-2d>
  </arcgis-exploratory-analysis>
</arcgis-map>
```

**Impacto:** medido con 5.2.12: `import "@arcgis/map-components/components/arcgis-measurement"` rompe el build (Vite
no lo pudo resolver, y eso tumbó el escaneo de dependencias de todas las páginas de la app de pruebas); en HTML plano
la etiqueta queda como un elemento sin definir, sin herramienta y sin error.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Atributos/eventos de los componentes de herramienta | `references/api-detail.md` |
| Ejemplos de sketch / medir / snap | `references/examples.md` |
| Más pitfalls (5+ extendidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-interaction` — SketchViewModel programático
- `arcgis-editing` — persiste la geometría dibujada
- `arcgis-core-maps` — el mapa/escena a enlazar

## Samples de Referencia

- [Sketch component](https://developers.arcgis.com/javascript/latest/sample-code/sketch-geometries/)
- [Componente Exploratory Analysis](https://developers.arcgis.com/javascript/latest/sample-code/exploratory-analysis/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. `arcgis-measurement` se quitó en 5.2: la skill lo enseñaba en el árbol de decisión,
  los imports, un pitfall y el snippet; ahora usa los componentes por tipo y `arcgis-exploratory-analysis` (beta,
  medido: 2 análisis para 2 hijos, `active-analysis` cambia de herramienta). Se añadieron `view.options` (beta) con
  `useViewOptions` (valores por defecto medidos; `displayUnits.length = "feet"` cambió un componente de distancia de
  `metric` a `feet`), `interactionDisabled` y `hideResetUnitsButton`. Se volvieron a medir con 5.2.12 el snapping, el
  3D en 2D y los valores de los análisis: sin cambios.

- **0.2.0** (2026-10-27): SDK 5.1. Medido en `tests/runtime/casos/arcgis-map-tools.ts`. La skill decía que los
  controles de snapping "se conectan al sketch activo": falso, cada componente tiene su propio `snappingOptions` y hay
  que compartirlo por referencia (ahora es el pitfall principal). El pitfall de 3D en 2D ahora es preciso
  (`state: "unsupported"`, solo un aviso en consola). Se agregaron los análisis de medición en código (5,5 km
  geodésicos para una línea de 0,05° a 4,6°N), los valores por defecto de los componentes y
  `FeatureSnappingLayerSource`. Se cambiaron pitfalls que eran solo comentarios.
- **0.1.0** (2026-05-31): Versión inicial.
