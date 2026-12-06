# `arcgis-time-animation` contra el SDK 5.2.12 — aporta con arreglos grandes (v0.3.0)

**Veredicto:** aporta con arreglos grandes. Toda la skill giraba alrededor de `arcgis-time-slider`, deprecado en 5.2.
Se reescribió sobre `arcgis-time-bar` y `arcgis-time-bar-slider` (nuevos en 5.2), con su comportamiento medido.
12/12 comprobaciones en verde, corridas con `TZ=America/Bogota`.

## Lo que estaba mal para 5.2

- `arcgis-time-slider` era el componente de todos los ejemplos, el snippet y el árbol de decisión: deprecado desde 5.2
  (y `TimeSliderViewModel`). Ahora solo aparece como anti-patrón.
- Frontmatter, descripción y "Measured with 5.1.27" pasaron a 5.2.

## Lo que se añadió (5.2)

- `arcgis-time-bar` (rango, `stops`/`effectiveStops`, `mode`, `playRate`, `state`, promesas de `play`/`stop`/`next`,
  `timeZone`, `reference-element`) y `arcgis-time-bar-slider` en el slot `time-extent`.
- Ajustes guardados en el web map: `load-persisted-settings-disabled` y `applyTimeSettings()` con
  `timeUtils.getTimeSliderSettingsFromWebDocument()` (que puede devolver `null`).
- Pitfalls extendidos: time bar fuera del mapa sin `reference-element`, ajustes que el web map sobrescribe, y el campo
  de `timeInfo` mal escrito (bajó del top 3). Evals: 7 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-time-animation.ts`, 12/12, Chromium en America/Bogota)

- Time bar sin configurar con una capa con tiempo en el mapa: `fullTimeExtent` `undefined`, `state: "disabled"`,
  `view.timeExtent` `null`, `stops` `{ count: 10 }`, todos los `show-*` en `false`: caja de 89×48 px con 1 acción.
- Con `fullTimeExtent` de la capa de huracanes (2000-08-04..2000-10-22): 11 `effectiveStops`, primera ventana de ~8 días
  (08-04 02:00 → 08-12 01:24 UTC), `next()` la corre un paso; con los cuatro `show-*`, 320×48 px y 3 acciones.
- Intervalo diario: 80 `effectiveStops`. `play()` con `playRate` 200: 7 cambios de `timeExtent` en 1,6 s, `state`
  `"playing"`; tras `stop()`, `"ready"` y la promesa de `play()` resuelta.
- Fuera del mapa: sin `reference-element`, `view` `undefined` y `view.timeExtent` `null` (solo cambia su propio
  `timeExtent`); con `reference-element`, vista 2D y `view.timeExtent` puesto.
- `arcgis-time-bar-slider` en el slot: bar 366×48 px, slider 301×32 px, `popoverDisplay: "none"`.
- `timeZone` heredada `"system"`; con `map.timeZone = "unknown"`, el time bar pasa a `"unknown"` y `state: "disabled"`
  (pero `disabled` sigue `false`).
- `arcgis-time-slider` deprecado: sigue funcionando y avisa "[arcgis-time-slider]: Deprecated since 5.2. Use the
  arcgis-time-bar component instead.".
- Valores de 5.1 repetidos: 5 h de desfase con `new Date(2020, 0, 1)` (0 de 1 registros), 0 peticiones en 10 pasos,
  campo mal escrito sin error (12 de 12 visibles), `useViewTime=false` 12 de 12, intersección vacía 0.

## No medido

- Los ajustes guardados en un web map (no hay un web map público con ajustes de tiempo a mano).
- `mode` distinto de `"time-window"`, `loop` y `reverseAnimation`.

## Hallazgos para el inventario

- Con `map.timeZone = "unknown"` el time bar queda en `state: "disabled"` pero su propiedad `disabled` sigue `false`.
- Un `arcgis-time-bar` sin configurar ya muestra 1 acción aunque todos los `show-*` estén en `false`.
- La caja del entorno de pruebas corre en UTC: los casos con fechas locales deben correrse con `TZ`.

## Verificación

`check-code-blocks`: 26 bloques · 0 con errores · 0 con API deprecada (6 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
