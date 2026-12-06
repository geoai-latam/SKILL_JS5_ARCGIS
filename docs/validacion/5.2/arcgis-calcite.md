# `arcgis-calcite` contra Calcite 5.2.2 y map components 5.2.12 — nueva (v0.1.0)

**Veredicto:** aporta (nueva). Calcite no tenía skill propia. Corrige lo que un agente escribe con ejemplos viejos
(clases `calcite-mode-*`, acordeones, `collapsible`, `calcite-inline-editable`, íconos camelCase) y que en 5.2 se pinta
sin avisar; y enseña la focus region del mapa (5.2), que nadie conoce todavía.

## Qué cubre

- Pareja de versiones (SDK 5.2 ↔ Calcite `^5.2.0`; map-components 5.2.12 tiene peer `^5.2.2`), carga por npm y CDN,
  `setAssetPath`, y el layout shell / shell-panel / action-bar / panel alrededor de `arcgis-map`.
- Tema con `color-scheme` y `light-dark()` (clases `calcite-mode-*` deprecadas en 5.2).
- Nombres de íconos y el codemod `normalize-calcite-icon-names`.
- Deprecados en Calcite 5.2: Accordion, Inline Editable, Block Section, Block `collapsible`, Dropdown `hover`, más
  `expandDisabled`, `overflowActionsDisabled`, `appearance` del segmented control y el tipo `LegacyKebabCaseIcon`.
- Accesibilidad: focus region (`focusRegion`, `focusRegionVisible`, `focusRegionShortcutEnabled`,
  `arcgisViewFocusRegionSelect`, variables `--arcgis-focus-region-*`).
- Localización con `lang` y `dir`; bundles de `intl` deprecados para textos propios.

## Medido (caso `tests/runtime/casos/arcgis-calcite.ts`, 8/8 en verde, Chromium)

- Tokens: `--calcite-color-foreground-1` = `rgb(255,255,255)` por defecto; `rgb(43,43,43)` con `.calcite-mode-dark`
  y con `color-scheme: dark`; la clase no avisa. Con map components y Calcite importados, el token ya resolvía antes
  de importar `main.css`.
- Layout: mapa de 395×420 px junto a un shell panel de 305 px, `view.ready` true.
- Deprecados: accordion 70 px, inline-editable 32 px, block-section 59 px, block `collapsible` 44 px, dropdown hover
  32 px; solo `collapsible` avisa. Reemplazos (`expandable`, `inline-edit`, dropdown click) sin avisos.
- Íconos: `arrow-left-10`, `arrowLeft10`, `arrow-left10`, `3d-glasses`, `i3DGlasses` dibujan; `i3dGlasses` y un
  nombre inexistente → "icon failed to load".
- `lang="es"` en un `div` → "Contraer"; sin `lang` → "Collapse".
- Focus region: sin componente popup el atajo Shift+Alt+O no la muestra; con `popup-component-enabled` sí, de 250×250
  en (125, 55) en un mapa de 500×360; Enter disparó `arcgisViewFocusRegionSelect`. `focusRegion` es `null` oculta.

## Hallazgos para el inventario

- Los componentes deprecados de Calcite 5.2 no avisan en consola, salvo Block `collapsible`.
- El atajo de la focus region queda apagado sin componente popup (lo dice el `.d.ts`, no las notas).
- El popup del SDK dispara el aviso de Calcite por `expandDisabled` del action bar (deprecado en Calcite 5.2).

## Sin medir

- Dos copias de Calcite en la misma página (la pitfall se basa en la peer dependency y en las notas de Calcite).
- Las variables CSS de la focus region se pusieron pero no se verificó el color por píxel.
- `focusRegionShortcutEnabled = true` sin componente popup, y el cambio de `lang` en tiempo de ejecución.
