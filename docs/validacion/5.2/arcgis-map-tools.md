# `arcgis-map-tools` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos (urgente). Enseñaba `arcgis-measurement`, que **se quitó en 5.2**: su import ya no
resuelve, y tenerlo en un caso rompía el escaneo de dependencias de Vite para todos los casos ("504 Outdated Optimize
Dep"). Caso `tests/runtime/casos/arcgis-map-tools.ts`: **11/11 en verde**.

## Lo que estaba mal

- `arcgis-measurement` en `SKILL.md:102` y `SKILL.es.md:103`, en `api-detail`, ejemplos, snippet y caso. Se quitó;
  ahora es el Pitfall 3 "arcgis-measurement (removed in 5.2)" con los reemplazos.
- Frontmatter y paquetes en 5.1; el enlace de muestra apuntaba a la muestra de measurement.

## Lo que se añadió

- Concepto 2: componentes de medición por tipo y `arcgis-exploratory-analysis` (beta), `interactionDisabled`,
  `hideResetUnitsButton`.
- Concepto 3: `view.options` (beta: snapping, tooltips, `displayUnits`, `inputUnits`) y `useViewOptions`; Pitfall 1
  con esa alternativa. Pitfalls extendidos 3 (persistencia) y 4 (`view.options` sin `useViewOptions`).
- Ejemplos 4 y 5, snippet reescrito, AGENTS, evals.

## Medido (Chromium, 5.2.12)

- `customElements.get("arcgis-measurement")` es `undefined`; el import no resuelve.
- `arcgis-exploratory-analysis`: `activeAnalysis` empieza `undefined`; cambiar a área funciona; deja 2 análisis en
  `view.analyses` (uno por hijo).
- `interactionDisabled=false`, `hideResetUnitsButton=false`, `unit=metric`; con
  `view.options.displayUnits.length="feet"` la unidad pasa a `feet`; `unit="kilometers"` explícito gana. `start()`
  normal → `measuring`; con `interactionDisabled` → `ready`.
- `view.options` por defecto: snapping `enabled=false`, 0 fuentes, tooltips `false`, `displayUnits.length` sin
  definir. Con `useViewOptions`, los controles de snapping escriben en `view.options.snapping`; el sketch conserva su
  propio `snappingOptions`.
- Sin cambios respecto de 5.1: snapping-controls no se conecta solo al sketch; 3D en 2D → `unsupported`; 5.5 km,
  1227040 m², perímetro 4 km.
- Mapa sin basemap ni capas: `viewOnReady()` sigue pendiente a los 15 s y la medición queda `disabled`.

## No medido

- `inputUnits` (requiere escribir valores en los tooltips del sketch con teclado real).
- `arcgis-exploratory-analysis` en 3D.

## Hallazgo para el inventario

- El import de un componente quitado rompe el escaneo de dependencias de Vite para toda la app, no solo esa página.
- Los componentes de medición heredan `view.options.displayUnits` sin activar `useViewOptions`.
- `arcgis-exploratory-analysis` mantiene un análisis por hijo en `view.analyses`.

## Verificación

`check-code-blocks`: 22 bloques · 0 con errores · 0 con API deprecada (3 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
