---
name: arcgis-widgets-ui
description: >
  Agrega la UI básica a un mapa con el ArcGIS Maps SDK for JavaScript 5.2 usando
  Map Components: arcgis-legend, arcgis-layer-list (y las listas -next en beta),
  arcgis-search, arcgis-basemap-gallery y arcgis-expand, anidados en el mapa con
  slot="top-right" (un atributo position se ignora) o enlazados desde fuera con
  reference-element (uno sin enlazar queda vacío, en silencio). La 5.2 es la última
  versión con widgets: los widgets del Core y sus view models (LegendViewModel,
  LayerListViewModel, BasemapGalleryViewModel) están deprecados y se van en la 6.0.
  Usa esta skill cuando el usuario agregue una leyenda, una lista de capas, un
  buscador o un selector de basemaps a un mapa.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: widgets
tags:
  - legend
  - layerlist
  - search
  - basemap-gallery
  - components
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Widgets y UI

> **Cuándo usar:** Activa esta skill cuando el usuario agregue una leyenda, lista de capas, buscador
> o galería de basemaps. Usa Map Components — la 5.2 es la última versión con los widgets del Core.

## Resumen

Las leyendas, las listas de capas y el buscador son Map Components ubicados en los slots del mapa.

- **Problema que resuelve:** UI estándar de mapa sin paneles hechos a mano.
- **A quién sirve:** desarrolladores que arman el cascarón de una app de mapas.
- **Patrón que enseña:** anidar componentes `<arcgis-*>` en el mapa con un `slot`, o enlazarlos desde otra parte con
  `reference-element`.
- **Qué NO cubre:** widgets avanzados (ver `arcgis-widgets-advanced`) ni la UI de edición (`arcgis-editing`).

> ⚠️ La 5.2 es la última versión con widgets: la 6.0 (primer trimestre de 2027) los quita. Las clases de los widgets ya
> estaban deprecadas (BasemapGallery 4.32, Search 4.33, Legend y Expand 4.34, LayerList 5.0); la 5.2 depreca además sus
> view models. Para una UI propia usa `LegendModel`, `LayerListModel` o `BasemapGalleryModel` (nuevos en 5.2), no el
> `*ViewModel`.

## Inicio Rápido

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11">
  <arcgis-search slot="top-right"></arcgis-search>
  <arcgis-legend slot="bottom-left"></arcgis-legend>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-search";
import "@arcgis/map-components/components/arcgis-legend";
```

Medido con 5.2.12 sin API key: `arcgis-search` usa por defecto el World Geocoding Service, devolvió 6 resultados para
«Villa de Leyva» y llevó el mapa hasta allá; `arcgis-basemap-gallery` listó 35 basemaps.

## Árbol de Decisión

1. **¿Proyecto nuevo?**
   - Sí → Map Components (`<arcgis-legend>`, `<arcgis-search>`, ...).

2. **¿Mantienes una app 4.x a mitad de migración?**
   - Sí → pasa a componentes ya: los widgets y sus view models se quitan en la 6.0.

3. **¿Qué UI?**
   - Clave de simbología → `arcgis-legend`; prender/apagar capas → `arcgis-layer-list`; buscar lugares →
     `arcgis-search`; cambiar basemap → `arcgis-basemap-gallery`; plegar cualquiera → `arcgis-expand`.
   - Probar lo que trae la 6.0 → las beta `arcgis-layer-list-next`, `arcgis-basemap-layer-list-next`,
     `arcgis-catalog-layer-list-next`, `arcgis-table-list-next` (en la 6.0 se quita el sufijo `-next`).

4. **¿Dónde va?**
   - Dentro del mapa → `slot="top-right"` (u otra esquina); se enlaza solo.
   - En otra parte de la página → `reference-element="#idDelMapa"` con el id exacto del mapa.

**Por defecto:** componentes anidados en el mapa con un `slot`.

## Patrones de Importación

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import "@arcgis/map-components/components/arcgis-layer-list";
import LegendModel from "@arcgis/core/legend/LegendModel.js"; // solo para una leyenda hecha a mano
```

### Importaciones dinámicas (CDN)

```javascript
await $arcgis.import("@arcgis/map-components/components/arcgis-layer-list");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-search";
```

## Conceptos Clave

### Concepto 1: Enlace

Un componente anidado en `<arcgis-map>` encuentra la vista solo, incluso dentro de un `arcgis-expand` (medido: la
lista de capas tenía la vista 2D antes de abrir el expand). Fuera del mapa necesita `reference-element`. Sin vista el
componente se dibuja pero no muestra nada, y no sale ningún error.

### Concepto 2: La ubicación es un slot

Las esquinas son slots: `top-left`, `top-right`, `bottom-left`, `bottom-right` y las variantes `-start`/`-end`. Dos
componentes en el mismo slot se apilan: medido, un buscador y una leyenda en `top-right` quedaron uno sobre otro sin
solaparse. No existe una propiedad `position`.

### Concepto 3: Lo que agrega la 5.2

- `arcgis-search`: `hide-sources-menu` oculta el selector de fuentes aunque haya varias; `await onSourcesReady()`
  espera a las fuentes por defecto. En un `LayerSearchSource`, `searchMode` (`"simple"`, `"starts-with"`,
  `"full-text-simple"`, `"full-text-starts-with"`) reemplaza al deprecado `exactMatch`.
- `arcgis-expand`: `modal-disabled` (beta) deja usable el mapa mientras un expand con `mode="drawer"` está abierto;
  pasa a ser el comportamiento por defecto en la 6.0.
- La leyenda se rediseñó (más compacta); una leyenda enlazada sigue las capas y los renderers sin cableado.

## Errores Comunes (Top 3)

### Error 1: Usar un widget o un view model deprecado

```typescript
// ❌ Anti-patrón
import Legend from "@arcgis/core/widgets/Legend.js"; // deprecado desde 4.34, se quita en la 6.0
import LegendViewModel from "@arcgis/core/widgets/Legend/LegendViewModel.js"; // deprecado desde 5.2
```

```typescript
// ✅ Correcto
import "@arcgis/map-components/components/arcgis-legend";
// para una leyenda hecha a mano:
import LegendModel from "@arcgis/core/legend/LegendModel.js";
```

**Impacto:** los dos se quitan en la 6.0. Medido con 5.2.12: `new LegendModel({ view })` llegó a `state: "ready"` con
1 `activeLayerInfo` y sus `legendElements` para una FeatureLayer.

### Error 2: Un componente sin mapa, o con el selector equivocado

```html
<!-- ❌ Anti-patrón: fuera del mapa sin enlace, o con un selector que no coincide -->
<arcgis-map id="myMap" basemap="osm"></arcgis-map>
<arcgis-legend reference-element="#map"></arcgis-legend>
```

```html
<!-- ✅ Correcto -->
<arcgis-map id="myMap" basemap="osm"></arcgis-map>
<arcgis-legend reference-element="#myMap"></arcgis-legend>
```

**Impacto:** medido con 5.2.12: la leyenda sin enlazar y la mal escrita tenían `view: null` y 0 capas; la anidada tenía
la vista 2D y 1 capa. El selector mal escrito ahora deja un error en la consola («Expected property `referenceElement`
to resolve to an <arcgis-map>… but no element matched `#map`»); la leyenda sin enlazar no deja nada.

### Error 3: Ubicar componentes con position

```html
<!-- ❌ Anti-patrón -->
<arcgis-map basemap="osm"><arcgis-legend position="bottom-left"></arcgis-legend></arcgis-map>
```

```html
<!-- ✅ Correcto -->
<arcgis-map basemap="osm"><arcgis-legend slot="bottom-left"></arcgis-legend></arcgis-map>
```

**Impacto:** medido en `arcgis-widgets-advanced` (5.2.12): con `position`, el componente cae en el slot por defecto,
una franja arriba del mapa, en vez de ir a la esquina. Sin error.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Atributos de los componentes, lo nuevo de 5.2, tabla widget → componente | `references/api-detail.md` |
| Ejemplos de ubicación y enlace | `references/examples.md` |
| Más errores (fuentes del buscador, modal del expand, imports) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-core-maps` — el mapa al que se enlazan los componentes
- `arcgis-widgets-advanced` — impresión, marcadores, daylight, etc.
- `arcgis-layers` — las capas que muestra la leyenda/lista de capas

## Ejemplos de Referencia

- [Components overview](https://developers.arcgis.com/javascript/latest/components/)
- [Widget-to-component transition](https://developers.arcgis.com/javascript/latest/components-transition-plan/)

## Historial de Cambios

- **0.3.0** (2026-12-06): SDK 5.2. Se volvió a correr `tests/runtime/casos/arcgis-widgets-ui.ts` con 5.2.12 (11/11).
  La 5.2 es la última versión con widgets: ahora también están deprecados los view models, así que la skill enseña
  `LegendModel` (medido: listo, 1 capa, sus elementos de leyenda) en vez de `LegendViewModel`. Se agregaron las listas
  `-next` en beta (medido: las tres se enlazan solas anidadas en el mapa), `hide-sources-menu` y `onSourcesReady()` de
  `arcgis-search`, `searchMode` en vez del deprecado `exactMatch` (medido: `exactMatch: true` se lee como
  `searchMode: "simple"`, y si están los dos gana `searchMode`), y `modal-disabled` de `arcgis-expand` (medido: sin él
  el cajón tapa el mapa; con él, el mapa queda encima). Vuelto a medir: un `reference-element` mal escrito ahora deja un
  error en la consola (en 5.1 no dejaba nada); la galería lista 35 basemaps (31 en 5.1).
- **0.2.0** (2026-10-27): SDK 5.1. Pruebas en ejecución en `tests/runtime/casos/arcgis-widgets-ui.ts`. Todos los
  ejemplos ubicaban los componentes con `position`, que no tienen (caen en el slot por defecto); ahora `slot`. El error
  del enlace quedó medido (leyendas sin enlazar y mal escritas: `view: null`, 0 capas, sin error). Se quitó el error
  falso de «posiciones solapadas» (dos componentes en un slot se apilan, medido), los que eran solo comentarios (APIs
  solo del widget, estilos) y el genérico de «importar todos los componentes». Se midió que el buscador y la galería
  funcionan sin API key y que un componente dentro de `arcgis-expand` se enlaza solo. Se corrigieron las versiones de
  deprecación (de 4.32 a 5.0), las rutas `dist/components`, el import por CDN que apuntaba al widget deprecado y un
  basemap `arcgis/topographic` de un ejemplo que necesita key.
- **0.1.0** (2026-05-31): Versión inicial.
