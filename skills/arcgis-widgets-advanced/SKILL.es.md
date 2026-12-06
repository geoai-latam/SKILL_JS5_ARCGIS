---
name: arcgis-widgets-advanced
description: >
  Agrega UI avanzada a un mapa con el ArcGIS Maps SDK for JavaScript 5.2 usando
  Map Components: arcgis-print, arcgis-bookmarks, arcgis-compass, arcgis-daylight,
  arcgis-elevation-profile y arcgis-building-explorer, ubicados con
  slot="top-right" (un atributo position se ignora). Cubre los resultados del
  perfil de elevación en la analysis view (las estadísticas por línea de 4.x ya no
  existen), que necesita un ground o un perfil query sobre una ElevationLayer (5.2),
  los reemplazos de los widgets y view models que la 5.2 depreca, y el paso de
  arcgis-value-picker a @arcgis/common-components en la 5.2. Usa esta skill cuando
  el usuario agregue impresión, marcadores, brújula, controles de luz solar, un
  perfil de elevación, o un value picker o un slider de rango.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: widgets
tags:
  - print
  - bookmarks
  - daylight
  - elevation-profile
  - components
requires:
  - arcgis-widgets-ui
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Widgets Avanzados

> **Cuándo usar:** Activa esta skill cuando el usuario agregue UI de print, bookmarks, brújula, daylight,
> elevation-profile, value picker o slider de rango. Usa Map Components — la 5.2 es la última versión con widgets.

## Resumen

La UI avanzada completa una app de mapas: exportar, vistas guardadas, orientación, luz en 3D y perfiles de terreno.

- **Problema que resuelve:** herramientas de mapa más ricas que lo básico.
- **A quién sirve:** desarrolladores que construyen apps de mapas completas y escenas 3D.
- **Patrón que enseña:** anidar el componente `<arcgis-*>` correspondiente en el mapa con un `slot`, y leer los
  resultados de análisis donde los pone 5.x.
- **Qué NO cubre:** la UI básica (ver `arcgis-widgets-ui`), la edición (ver `arcgis-editing`) ni la reproducción de
  tiempo (ver `arcgis-time-animation`).

> ⚠️ La 6.0 (primer trimestre de 2027) quita los widgets. Sus clases ya estaban deprecadas (Compass 4.32, Print 4.33,
> Bookmarks y Daylight 4.34, ElevationProfile 5.0; ValuePicker, HistogramRangeSlider y ScaleRangeSlider 5.0); la 5.2
> depreca también sus view models (`BookmarksViewModel`, `HistogramRangeSliderViewModel`, `ScaleRangeSliderViewModel`,
> los view models de los sliders de smart mapping…). En la 5.2 `arcgis-value-picker` pasó de `@arcgis/map-components`
> a `@arcgis/common-components`.

## Inicio Rápido

```html
<arcgis-map basemap="osm" ground="world-elevation" center="-74.1,4.65" zoom="9">
  <arcgis-bookmarks slot="top-right" show-add-bookmark-button></arcgis-bookmarks>
  <arcgis-compass slot="top-left"></arcgis-compass>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-bookmarks";
import "@arcgis/map-components/components/arcgis-compass";
```

Un componente anidado en el mapa va a una esquina con `slot`. Medido con 5.2.12: con `position="top-right"`, la brújula
cayó en el slot por defecto como una franja de 600×32 arriba del mapa; con `slot="top-right"` quedó en la esquina, de
32×32.

## Árbol de Decisión

1. **¿Qué capacidad?**
   - Exportar un layout → `arcgis-print` (el servicio de impresión de ArcGIS Online por defecto).
   - Vistas guardadas → `arcgis-bookmarks` (de un web map, o agregadas por el usuario con `show-add-bookmark-button`).
   - Orientación y volver a norte → `arcgis-compass` (también funciona en 2D).
   - Sol y sombras → `arcgis-daylight` en `arcgis-scene`.
   - Perfil del terreno a lo largo de una línea → `arcgis-elevation-profile`, con un `ground` en el mapa o un perfil
     `query` sobre una `ElevationLayer`.
   - Pisos de un edificio → `arcgis-building-explorer` en `arcgis-scene`.
   - Recorrer valores, o elegir un rango sobre un histograma → `arcgis-value-picker` / `arcgis-slider-histogram-range`
     de `@arcgis/common-components` (un paquete aparte).

2. **¿Dentro del mapa o en otra parte de la página?**
   - Dentro → `slot="top-right"` (u otra esquina); no hace falta `reference-element`.
   - Fuera → `reference-element="#map"`.

**Por defecto:** el componente de la capacidad, anidado en el mapa con un `slot`.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import "@arcgis/map-components/components/arcgis-print";
```

### Imports dinámicos (CDN)

```javascript
await $arcgis.import("@arcgis/map-components/components/arcgis-print");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-daylight";
```

## Conceptos Clave

### Concepto 1: La ubicación es un slot

Los componentes anidados en `arcgis-map` o `arcgis-scene` se ubican con `slot` (`top-left`, `top-right`,
`bottom-left`, `bottom-right` y las variantes `-start`/`-end`). Ninguno de estos componentes tiene una propiedad
`position`; el atributo se ignora y el componente cae en el slot por defecto.

### Concepto 2: Print funciona sin configurar

`arcgis-print` usa el servicio de impresión de ArcGIS Online cuando no hay `printServiceUrl`. Medido con 5.2.12: sin URL
y sin API key llegó a `state: "ready"` en unos 3 s, con todos los layouts permitidos y sin diálogo de inicio de sesión.
La exportación en sí no se midió.

### Concepto 3: Los resultados del perfil viven en la analysis view

En 5.x los `profiles` del componente son solo configuración. Los números están en la analysis view:
`await mapEl.whenAnalysisView(profile.analysis)` da `progress`, `results` (uno por línea de perfil, con `available` y
`statistics`) y las `statistics` combinadas. Medido: `line.statistics` (la forma de 4.x) es `undefined`. Nuevo en
5.2: `hide-chart-axis-labels` y `hide-chart-grid-lines` recortan la gráfica, y una línea de perfil `query` puede
muestrear una `ElevationLayer` que no está en el ground del mapa.

## Pitfalls Comunes (Top 3)

### Pitfall 1: Ubicar componentes con position

```html
<!-- ❌ Anti-patrón: no es una propiedad de estos componentes -->
<arcgis-map basemap="osm"><arcgis-compass position="top-right"></arcgis-compass></arcgis-map>
```

```html
<!-- ✅ Correcto -->
<arcgis-map basemap="osm"><arcgis-compass slot="top-right"></arcgis-compass></arcgis-map>
```

**Impacto:** medido: el componente fue al slot por defecto, una franja arriba del mapa, en vez de a la esquina. Sin
error.

### Pitfall 2: Un perfil de elevación sin fuente de elevación

```html
<!-- ❌ Anti-patrón -->
<arcgis-map basemap="osm"><arcgis-elevation-profile slot="bottom-right"></arcgis-elevation-profile></arcgis-map>
```

```html
<!-- ✅ Correcto: un ground en el mapa -->
<arcgis-map basemap="osm" ground="world-elevation">
  <arcgis-elevation-profile slot="bottom-right"></arcgis-elevation-profile>
</arcgis-map>
```

```typescript
// ✅ También correcto en 5.2: un perfil query sobre una ElevationLayer que no está en el ground
import ElevationLayer from "@arcgis/core/layers/ElevationLayer.js";
import ElevationProfileLineQuery from "@arcgis/core/analysis/ElevationProfile/ElevationProfileLineQuery.js";

const profileEl = document.querySelector("arcgis-elevation-profile")!;
const terrain = new ElevationLayer({
  url: "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer",
});
profileEl.profiles.removeAll();
profileEl.profiles.add(new ElevationProfileLineQuery({ source: terrain }));
```

**Impacto:** medido con 5.2.12 en una línea que cruza la Cordillera Oriental por Bogotá: sin `ground` y con los perfiles
por defecto, `progress` se quedó en 0 y el perfil del ground quedó `available: false`, sin error. Con
`ground="world-elevation"` terminó con un máximo de 3565 m, y lo mismo dio un perfil `query` sobre el mismo servicio de
terreno en un mapa sin ground.

### Pitfall 3: Leer las estadísticas del perfil en la línea (4.x)

```typescript
// ❌ Anti-patrón: undefined en 5.x
const max = profileEl.profiles.at(0)?.statistics?.maxElevation;
```

```typescript
// ✅ Correcto
const analysisView = await mapEl.whenAnalysisView(profileEl.analysis!);
// whenAnalysisView devuelve una unión de analysis views: hay que acotarla
const max = analysisView.type === "elevation-profile-view-2d" ? analysisView.statistics?.maxElevation : undefined;
```

**Impacto:** medido con 5.2.12: `statistics` en la línea del perfil (ground o query) es `undefined`; el código no lee
nada y muestra `NaN`.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Atributos de los componentes, lo nuevo de 5.2, tabla widget → componente | `references/api-detail.md` |
| Ejemplos de print / bookmarks / daylight / perfil | `references/examples.md` |
| Más pitfalls (bookmarks, daylight, common components) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-widgets-ui` — componentes de UI básicos
- `arcgis-scene-environment` — iluminación/atmósfera 3D en profundidad
- `arcgis-core-maps` — el mapa/escena al que se enlazan
- `arcgis-time-animation` — el time bar que reemplaza al time slider

## Samples de Referencia

- [Print component](https://developers.arcgis.com/javascript/latest/sample-code/widgets-print/)
- [Elevation Profile
  component](https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-elevation-profile/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Se volvió a correr `tests/runtime/casos/arcgis-widgets-advanced.ts` con 5.2.12
  (10/10); los valores de 5.1 se mantuvieron (slot frente a `position`, brújula a 45°, print listo en ~3 s, 0
  bookmarks, daylight 127/335 px, perfil de 3565 m con ground y progress 0 sin él). Nuevo y medido: un perfil `query`
  sobre una `ElevationLayer` fuera del ground da los mismos 3565 m en un mapa sin ground; `hide-chart-axis-labels`,
  `hide-chart-grid-lines` y `hide-level-heading` de `arcgis-building-explorer`. Se agregaron las deprecaciones de 5.2
  (los view models de los widgets) y los reemplazos de `ValuePicker`, `HistogramRangeSlider` y `ScaleRangeSlider`
  (deprecados desde 5.0). `arcgis-value-picker` y sus subcomponentes pasaron de map-components (5.1) a
  `@arcgis/common-components` (5.2), que no resuelve si no se instala (comprobado con una instalación pnpm que solo
  lista map-components).
- **0.2.0** (2026-10-27): SDK 5.1. Pruebas en tiempo de ejecución en `tests/runtime/casos/arcgis-widgets-advanced.ts`.
  Todos los ejemplos ubicaban los componentes con `position="top-right"`, que estos componentes no tienen: medido,
  caen en el slot por defecto como una franja a lo ancho del mapa; ahora `slot`. El perfil de elevación lee sus
  resultados en la analysis view (el `line.statistics` de 4.x es `undefined`, medido) y necesita un `ground` (sin él,
  `progress` se queda en 0 y nada falla, medido). Se quitaron pitfalls falsos o vacíos: print sí funciona sin URL
  (ArcGIS Online por defecto, `state: "ready"` sin key), la brújula sí funciona en 2D (siguió una rotación de 45°) y los
  que eran solo comentarios. Se corrigieron las versiones de deprecación (de 4.32 a 5.0, no todas en 5.0), las rutas
  de import `dist/components` y el import por CDN, que apuntaba al widget deprecado.
- **0.1.0** (2026-05-31): Versión inicial.
