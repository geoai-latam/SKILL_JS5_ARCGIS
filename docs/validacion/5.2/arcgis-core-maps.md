# `arcgis-core-maps` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Lo que enseñaba seguía correcto en 5.2 (no usaba el popup del view ni
breakpoints); faltaba decir que 5.2 deprecó esas piezas y lo nuevo del componente. Caso
`tests/runtime/casos/arcgis-core-maps.ts`: **15/15 en verde**.

## Lo que estaba mal

- Frontmatter, descripción y paquetes en 5.1; "measured with 5.1.27" en el Concepto 3, el Pitfall 1 y los pitfalls
  extendidos. Se volvió a medir y se reescribió como 5.2.12.
- El pitfall extendido de `require()` hablaba de "5.0 ESM" sin decir que `require()` se quita en 6.0 ni cómo migrar
  en la CDN (`$arcgis.import()`) o los tipos `__esri` (codemod `refactor-out-esri-namespace`).
- AGENTS decía "no leas `el.view` antes de `arcgisViewReadyChange`", cuando `el.view` existe desde antes: ahora
  "no confíes en que esté definido; espera `viewOnReady()`".

## Lo que se añadió

- Árbol de decisión 3 y Concepto 4: el popup en el componente (`popup-component-enabled`, `popupElement` beta,
  `popupDisabled`, `openPopup()`/`closePopup()`), con `view.popup`/`popupEnabled`/`openPopup()` y los breakpoints
  del view deprecados (→ `ResizeObserver`) y el aviso de 6.0.
- Concepto 5: región de foco (`focusRegionVisible`, `focusRegionShortcutEnabled`, `focusRegion`,
  `arcgisViewFocusRegionSelect`, Shift+Alt+O), paneo con teclado (Alt/Shift + flechas, de las notas de versión),
  `attribution-mode="auto"` y `timeZone` en `SceneView`/`arcgis-scene`.
- `api-detail`: tabla de deprecados del view y miembros/atributos nuevos. Ejemplo 4 (popup + región de foco con
  `fetchPopupFeatures`). Pitfalls extendidos 6 (popup del view) y 7 (breakpoints). 5 evals.

## Medido (Chromium, 5.2.12)

- Sin cambios respecto de 5.1: `detail` de `arcgisViewReadyChange` es `null` y `detail.view` lanza; `el.view` existe
  antes de montar (`ready=false`); `arcgis/topographic` sin key → 401 y el view no queda listo en 30 s; `topo-vector`
  y `osm` cargan sin key; `camera` en MapView se ignora; `[4.6, -74.08]` cae en lat −74; alto 0 → nunca listo.
- `popup-component-enabled`: `popupElement` es `arcgis-popup` ya tras `viewOnReady()`; `el.openPopup()` lo abre
  (`open=true`); `popupDisabled` por defecto `false`.
- Lo deprecado del view (`popupEnabled = false`, `view.openPopup()`, `widthBreakpoint` = `xsmall`, `orientation`):
  funciona y **no escribe ningún aviso** (0 avisos capturados). `view.popup` es `undefined` hasta que algo lo abre.
- Región de foco: por defecto `focusRegionVisible=false`, `focusRegionShortcutEnabled=undefined`, `focusRegion=null`;
  con `true`, en un mapa de 400×300 es `{x:82, y:32, width:236, height:236}`; `hitTest(focusRegion)` acepta el
  rectángulo (0 resultados sobre un basemap solo).
- `attribution-mode="auto"` sin modo de Calcite en la página: `view.attributionMode === "light"`.
- `new SceneView().timeZone === "system"`.

## No medido

- Los atajos de teclado (Shift+Alt+O, Alt/Shift + flechas): el caso corre dentro de la página y no puede enviar
  teclas reales al componente; se documentan desde los `.d.ts` y las notas de versión.
- `attributionMode="auto"` con un modo de Calcite oscuro en la página.

## Hallazgo para el inventario

- Las deprecaciones del popup y de los breakpoints del view son silenciosas en runtime: ni `popupEnabled`, ni
  `openPopup()`, ni `widthBreakpoint` escriben aviso (otros deprecados de 5.2, como `workers.open` sin `isESM`, sí).

## Verificación

`check-code-blocks`: 36 bloques · 0 con errores · 0 con API deprecada (12 anti-patrón). `smoke` 3/3; estructura,
frontmatter, bilingüe y markdownlint en verde.
