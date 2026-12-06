---
name: arcgis-time-animation
description: >
  Visualiza datos temporales con el ArcGIS Maps SDK for JavaScript 5.2: el
  componente arcgis-time-bar (nuevo en 5.2, reemplaza al deprecado
  arcgis-time-slider) con arcgis-time-bar-slider, que no toma solo el rango de la
  capa y no muestra controles hasta que se le piden; view.timeExtent para filtrar
  capas con tiempo en el cliente, timeInfo (un campo mal escrito no filtra nada,
  en silencio), useViewTime, zonas horarias y fechas en UTC. Usa esta skill cuando
  el usuario anime datos en el tiempo, filtre una capa con tiempo o construya una
  reproducción temporal.
lang: es
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: specialized
tags:
  - time
  - timeslider
  - timeextent
  - animation
  - temporal
requires:
  - arcgis-layers
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Tiempo y Animación

> **Cuándo usar:** Activa esta skill cuando el usuario anime datos en el tiempo, filtre una capa
> con tiempo o construya una reproducción temporal.

## Resumen

Las capas con tiempo se filtran al `timeExtent` de la vista; el time bar mueve esa ventana para reproducir.

- **Problema que resuelve:** mostrar cómo cambian los datos en el tiempo.
- **A quién sirve:** desarrolladores de tableros temporales y reproducciones.
- **Patrón que enseña:** `arcgis-time-bar` → `view.timeExtent` → capas con tiempo, con el rango puesto a mano.
- **Qué NO cubre:** las capas en sí (ver `arcgis-layers`) ni el clima 3D (ver `arcgis-scene-environment`).

> ⚠️ La 5.2 depreca `arcgis-time-slider` (y `TimeSliderViewModel`); el widget `TimeSlider` está deprecado desde 5.0.
> Usa `arcgis-time-bar`, nuevo en 5.2, con un `arcgis-time-bar-slider` en su slot `time-extent`.

## Inicio Rápido

```html
<arcgis-map basemap="osm" center="-60,25" zoom="3">
  <arcgis-time-bar slot="bottom-left" show-play show-next show-previous show-time-extent>
    <arcgis-time-bar-slider slot="time-extent" show-min show-max></arcgis-time-bar-slider>
  </arcgis-time-bar>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-time-bar";
import "@arcgis/map-components/components/arcgis-time-bar-slider";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import TimeInterval from "@arcgis/core/time/TimeInterval.js";

const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady();
const hurricanes = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Hurricanes/MapServer/0" }); // con tiempo, ago–oct 2000
mapEl.map?.add(hurricanes);
await hurricanes.load();

const timeBar = document.querySelector("arcgis-time-bar")!;
timeBar.fullTimeExtent = hurricanes.timeInfo?.fullTimeExtent ?? undefined; // el time bar no lo encuentra solo
timeBar.stops = { interval: new TimeInterval({ value: 1, unit: "days" }) };
```

Medido con 5.2.12: una vez puesto `fullTimeExtent`, el time bar pone `view.timeExtent` en su primer paso y lo avanza
un paso con cada `next()`. Con los `stops` por defecto (`{ count: 10 }`) la temporada de 2000 dio 11 `effectiveStops`
y una primera ventana de unos 8 días; con un `TimeInterval` diario, 80.

## Árbol de Decisión

1. **¿La capa tiene `timeInfo`?**
   - Sí (el servicio tiene tiempo) → se filtra a `view.timeExtent`.
   - No → pon `layer.timeInfo = { startField }` con un nombre de campo que exista.

2. **¿Necesitas UI de reproducción?**
   - Sí → `arcgis-time-bar` en el mapa, con `fullTimeExtent`, `stops` y los controles `show-*` que quieras.
   - Rango arrastrable → un `arcgis-time-bar-slider` en su slot `time-extent`.

3. **¿Animación por código o una ventana fija?**
   - Sí → asigna `view.timeExtent`; filtra en el cliente, sin una petición por paso.

4. **¿Una capa debe ignorar la ventana?**
   - Sí → `layer.useViewTime = false`.

**Por defecto:** el time bar mueve `view.timeExtent`, con el rango tomado de `layer.timeInfo.fullTimeExtent`.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import TimeExtent from "@arcgis/core/time/TimeExtent.js";
```

### Imports dinámicos (CDN)

```javascript
const TimeExtent = await $arcgis.import("@arcgis/core/time/TimeExtent.js");
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-time-bar";
```

## Conceptos Clave

### Concepto 1: Capas con tiempo

Una capa con `timeInfo` se filtra al `view.timeExtent` actual. Sin `timeInfo` la ventana no hace nada: en una capa
medida de 12 puntos mensuales, una ventana de enero dejó los 12 visibles, y con `timeInfo` dejó 1.

### Concepto 2: La ventana se aplica en el cliente

Cambiar `view.timeExtent` vuelve a filtrar lo que la capa ya tiene. Medido en la capa de huracanes: 10 pasos semanales
hicieron 0 peticiones a `/query`.

### Concepto 3: El time bar

`arcgis-time-bar` guarda el rango (`fullTimeExtent`), los pasos (`stops`, que se leen como `effectiveStops`), el
`mode` (`"time-window"` por defecto) y `playRate` (1000 ms). `play()`, `stop()`, `next()` y `previous()` devuelven
promesas; `state` es `"ready"`, `"playing"` o `"disabled"`. Medido con 5.2.12: con `playRate` 200, `play()` movió la
ventana 7 veces en 1,6 s, y tras `stop()` el estado volvió a `ready`. Anidado en el mapa se enlaza solo; en otra parte
necesita `reference-element`. Su `timeZone` viene del mapa (`"system"` por defecto); un mapa con
`time-zone="unknown"` deja el time bar en `state: "disabled"` (medido). En un web map, el time bar carga los ajustes del
time slider guardados salvo que tenga `load-persisted-settings-disabled`.

## Pitfalls Comunes (Top 3)

### Pitfall 1: Usar el time slider deprecado

```html
<!-- ❌ Anti-patrón: deprecado desde 5.2, se quita en la 6.0 -->
<arcgis-map basemap="osm"><arcgis-time-slider slot="bottom-left"></arcgis-time-slider></arcgis-map>
```

```html
<!-- ✅ Correcto -->
<arcgis-map basemap="osm">
  <arcgis-time-bar slot="bottom-left" show-play show-time-extent>
    <arcgis-time-bar-slider slot="time-extent"></arcgis-time-bar-slider>
  </arcgis-time-bar>
</arcgis-map>
```

**Impacto:** medido con 5.2.12: el slider sigue funcionando (puso `view.timeExtent` en cuanto tuvo `fullTimeExtent`)
pero deja en la consola `[arcgis-time-slider]: Deprecated since 5.2. Use the arcgis-time-bar component instead.`; la
6.0 lo quita.

### Pitfall 2: Esperar que el time bar lea el rango de la capa y muestre sus botones

```html
<!-- ❌ Anti-patrón: una capa con tiempo en el mapa y un time bar pelado -->
<arcgis-map basemap="osm"><arcgis-time-bar slot="bottom-left"></arcgis-time-bar></arcgis-map>
```

```typescript
// ✅ Correcto (con show-play, show-next… en el elemento)
await hurricanes.load();
timeBar.fullTimeExtent = hurricanes.timeInfo?.fullTimeExtent ?? undefined;
```

**Impacto:** medido con 5.2.12: con solo la capa en el mapa, el `fullTimeExtent` del time bar quedó `undefined`, su
`state` en `"disabled"` y `view.timeExtent` en `null`, así que nada se filtró. Todos los controles `show-*` son `false`
por defecto: el time bar pelado fue una caja de 89×48 px con 1 acción; con
`show-play show-next show-previous show-time-extent`, 320×48 px con 3.

### Pitfall 3: Construir las fechas en hora local

```typescript
// ❌ Anti-patrón: medianoche en la zona del navegador, no en UTC
new TimeExtent({ start: new Date(2020, 0, 1), end: new Date(2020, 0, 31) });
```

```typescript
// ✅ Correcto (una cadena ISO de solo fecha también es UTC)
new TimeExtent({ start: new Date(Date.UTC(2020, 0, 1)), end: new Date(Date.UTC(2020, 0, 31)) });
```

**Impacto:** medido con 5.2.12 en America/Bogota con datos a las 00:00 UTC: la ventana local empieza 5 h tarde y mostró
0 de 1 registros de enero; `Date.UTC` y `new Date("2020-01-01")` mostraron 1 de 1.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Miembros de TimeExtent / time-bar / time-bar-slider, ajustes guardados | `references/api-detail.md` |
| Ejemplos de reproducción / filtro | `references/examples.md` |
| Más pitfalls (campo de timeInfo, enlace fuera del mapa, volver a consultar) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-layers` — las capas con tiempo
- `arcgis-core-maps` — la vista que tiene el `timeExtent`
- `arcgis-widgets-ui` — otros componentes de UI

## Samples de Referencia

- [Time Bar
  component](https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/)
- [Time visualization](https://developers.arcgis.com/javascript/latest/sample-code/visualization-update-data/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. `arcgis-time-slider` está deprecado en 5.2: la skill ahora enseña `arcgis-time-bar`
  y `arcgis-time-bar-slider` (nuevos en 5.2). Se volvió a correr `tests/runtime/casos/arcgis-time-animation.ts` con
  5.2.12 en America/Bogota (12/12). Medido en el time bar: no lee el rango de la capa (`fullTimeExtent` undefined,
  `state: "disabled"`), todos los controles `show-*` vienen apagados, 11 `effectiveStops` con el `{ count: 10 }` por
  defecto y 80 con un intervalo diario, `next()` avanza `view.timeExtent` un paso, `play()` a 200 ms lo movió 7 veces
  en 1,6 s, fuera del mapa solo se enlaza con `reference-element`, y un mapa con `time-zone="unknown"` lo deshabilita.
  El slider deprecado sigue funcionando y deja un aviso de deprecación. Los valores de 5.1 se mantuvieron (5 h de
  desfase en Bogotá, 0 peticiones en 10 pasos, campo mal escrito en silencio). Se agregaron los ajustes guardados en el
  web map (`load-persisted-settings-disabled`, `applyTimeSettings`).
- **0.2.0** (2026-10-27): SDK 5.1. Pruebas en tiempo de ejecución en `tests/runtime/casos/arcgis-time-animation.ts`.
  El pitfall de zona horaria usaba un anti-patrón falso: `new Date("2020-01-01")` ya es UTC; la trampa local es
  `new Date(2020, 0, 1)` (medido: 0 de 1 registros en Bogotá). Nuevo pitfall principal: el slider no toma el rango de
  la capa (`fullTimeExtent` queda en null). Se midió un campo de `timeInfo` mal escrito (silencioso, no filtra). Se
  midió que `view.timeExtent` filtra en el cliente (0 peticiones en 10 pasos), además de `useViewTime` y la
  intersección con `layer.timeExtent`. Se reemplazaron los pitfalls que eran solo comentarios y el web map de
  relleno por una capa pública con tiempo. `stops.interval` ahora es un `TimeInterval` (un objeto suelto falla en TS
  strict).
- **0.1.0** (2026-05-31): Versión inicial.
