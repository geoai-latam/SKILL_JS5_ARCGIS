# `arcgis-knowledge-graphs` contra el SDK 5.2.12 — aporta (v0.3.0), validación parcial

**Veredicto:** aporta. La API del servicio de knowledge graph no cambió en 5.2 y los 7 valores de 5.1 se repiten; los
cambios de 5.2 están en `arcgis-link-chart` y se agregaron. Todos los grafos públicos piden token, así que no se corrió
ninguna consulta. 9/9 comprobaciones en verde.

## Lo que estaba mal para 5.2

- Frontmatter, descripción y las menciones a "los tipos de 5.1" pasaron a 5.2 (el objeto plano en `executeQuery` sigue
  sin compilar: el parámetro es la clase `GraphQuery`).
- No había nada del link chart de 5.2: `popup` está deprecado y `takeScreenshot()` cambió de lugar.

## Lo que se añadió (5.2)

- Concepto 4: focus region (`focus-region-visible`, `focus-region-shortcut-enabled`, `focusRegion`,
  `arcgisViewFocusRegionSelect`), `popup` → `popupElement`, `options` en beta, capturas con `view.takeScreenshot()`.
- Tabla de miembros de 5.2 en `api-detail`, ejemplo 4 (focus region con `fetchPopupFeatures`), pitfalls 6 (captura
  desde el componente) y 7 (popup deprecado). Evals: 6 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-knowledge-graphs.ts`, 9/9 en verde)

- Repetidos de 5.1: `fetchKnowledgeGraph` sobre el grafo protegido sigue pendiente a los 15 s con el diálogo de inicio
  de sesión; `KnowledgeGraphLayer.load({ signal })` aborta con `AbortError`; `"geometry" in entity` es `false` y el
  punto está en `properties.shape`; `bindParameters` con un polígono lo conserva; `executeQuery` con `{ url }` sin
  cargar sigue pendiente a los 15 s.
- `LinkChartView.prototype.takeScreenshot` y `MapView.prototype.takeScreenshot` son funciones; en el componente,
  `typeof linkChartEl.takeScreenshot` es `"undefined"`.
- `arcgis-link-chart` con un `WebLinkChart` vacío: `view.type` `"2d"`, `focusRegionVisible` `false`, `focusRegion`
  `null`, `focusRegionShortcutEnabled` `undefined` (la doc dice `false` por defecto), `popupDisabled` `false`;
  `viewOnReady()` siguió pendiente a los 15 s.

## No medido

- Cualquier consulta, el layout, la focus region en uso y la captura: necesitan un grafo con sesión.

## Hallazgos para el inventario

- Un `arcgis-link-chart` con un `WebLinkChart` sin grafo nunca resuelve `viewOnReady()` (15 s), sin error.
- `focusRegionShortcutEnabled` se lee `undefined`, no `false` como dice la doc.
- `takeScreenshot()` existe en la vista del link chart pero no en el componente.

## Verificación

`check-code-blocks`: 37 bloques · 0 con errores · 0 con API deprecada (12 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
