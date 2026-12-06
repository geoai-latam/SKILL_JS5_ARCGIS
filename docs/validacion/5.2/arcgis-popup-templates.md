# `arcgis-popup-templates` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Las plantillas siguen igual; lo que cambió es cómo se abre el popup. La skill y el
caso usaban `view.openPopup()`, deprecado en 5.2. Caso `tests/runtime/casos/arcgis-popup-templates.ts`:
**17/17 en verde**.

## Lo que estaba mal

- El caso y los ejemplos abrían el popup con `view.openPopup()` (deprecado en 5.2, igual que `view.popup` y
  `view.popupEnabled`). Ahora usan `arcgis-map.openPopup()`/`closePopup()`.
- Frontmatter y paquetes en 5.1; faltaba `@arcgis/map-components`. Los impactos de los pitfalls 2 y 3 se midieron de
  nuevo con 5.2.12.
- El agregador `popup/content.js` está deprecado: la skill ahora importa cada clase (`TextContent`,
  `AttachmentsContent`…).

## Lo que se añadió

- Concepto 4 "Abrir popups (5.2)": `popup-component-enabled`, `popupElement` (beta), `popupDisabled`,
  `openPopup`/`closePopup` del componente, `fetchPopupFeatures` con `diagnostics` y `hitTestResolver`.
- `arcgis-popup` 5.2: slots `actions-start`/`actions-end`, `hideEmptyRelationshipContent`; `promises` y
  `fetchFeatures()` quitados. `AttachmentsContent.displayType = "carousel"`.
- Sección "Opening popups (5.2)" en `api-detail`, Ejemplo 4 (for-await sobre el generador), AGENTS, evals.

## Medido (Chromium, 5.2.12)

- `{Name}` con campo `NAME` → "T:Bogotá"; `digitSeparator` → `7,900,000` en `en`; medianoche UTC: con
  `America/Bogota` 10/26/2026, con `UTC` 10/27/2026.
- `popupElement` ya es `arcgis-popup` antes del primer `openPopup()`; al abrir, título visible.
- `popupDisabled = true` y luego `openPopup()`: **el popup se abre igual** (título visible, `open=true`).
- `arcgis-map.fetchPopupFeatures` devuelve una Promise; `view.fetchPopupFeatures` devuelve el AsyncGenerator directo.
  `hitTestResolver` queda pendiente hasta consumir el generador. 1 feature (Bogotá).
- `ScreenRect` de todo el mapa sobre el servicio de ciudades: 1000 features y `layerLimitExceeded` con 1 origen.
- `displayType = "carousel"` aceptado.

## No medido

- Los slots `actions-start`/`actions-end` con acciones reales y `hideEmptyRelationshipContent` con relaciones vacías.
- El separador en `es` (`7.900.000`) es de 5.1.27; en 5.2.12 solo se midió `en`.

## Hallazgo para el inventario

- `popupDisabled` no impide `openPopup()` programático (los docs dicen que deshabilita el popup).
- `fetchPopupFeatures` tiene firma distinta en el componente (Promise) y en la vista (generador).
- `hitTestResolver` no resuelve hasta que alguien itera el generador.
- Tras abrir con el componente, `view.popup` (widget) también queda creado.

## Verificación

`check-code-blocks`: 34 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
