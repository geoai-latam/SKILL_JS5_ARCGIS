# `arcgis-interaction` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Lo que enseñaba de 5.1 sigue valiendo (hitTest con `include`, suelo 3D, estados
del SketchViewModel, debounce); faltaba todo lo nuevo de 5.2 en selección, sketch y hitTest. Caso
`tests/runtime/casos/arcgis-interaction.ts`: **18/18 en verde** (12 de antes + 6 de 5.2).

## Lo que estaba mal

- Frontmatter, descripción y paquetes en 5.1; "measured with 5.1.27" en pitfalls. Se volvió a medir y dice 5.2.12.
- El pitfall de etiquetas solo ofrecía filtrar a mano: en 5.2 existe `excludeLabels` en `hitTest`.
- El caso del SketchViewModel hacía clic sin esperar la Promise de `create("point")`: en 5.2.12 ese clic se pierde
  (estados `[]`, 0 gráficos). Con `await` da `start, complete` y 1 punto. La skill ahora lo dice.

## Lo que se añadió

- Concepto 1: `hitTest` con `ScreenRect` y `ScreenPolygon` (5.2), `excludeLabels` y `ClickEvent.pointerType`.
- Concepto 3: API 5.2 de `arcgis-sketch` (`addGraphic(s)`, `removeGraphic(s)`, `hasGraphic`, `removeAllGraphics`,
  `canUndo`/`canRedo` como Promise, `place(mesh)`, símbolos activos, `activeCreateToolDrawMode`, `useViewOptions`
  beta) y `useLegacyCreateTools` deprecado.
- Concepto 4 nuevo: selección con `view.selectionManager` (beta), `arcgis-selection-toolbar` y
  `arcgis-selection-list`, más `layerView.highlight(FeatureFilter)` (solo 2D).
- `api-detail` (tabla de objetivos de hitTest, sección "Selection (5.2)"), ejemplos 5 y 6, AGENTS, 5 evals.

## Medido (Chromium, 5.2.12)

- Objetivos de hitTest: punto = 1 hit; `ScreenRect` sobre dos cuadros = 2; `ScreenPolygon` sobre los dos = 2;
  triángulo sobre uno = 1.
- `excludeLabels`: sobre la etiqueta, por defecto devuelve el gráfico; con `excludeLabels` vacío; sobre el símbolo
  sigue devolviendo el gráfico. `pointerType = mouse`.
- `highlight(FeatureFilter)`: 1932 píxeles cambian con 1 feature, 3866 con 2, 0 tras `remove()`.
- `arcgis-sketch`: `useViewOptions=false`, `useLegacyCreateTools=false`; `addGraphic` → 1 gráfico, `hasGraphic=true`,
  `canUndo=false` (no crea paso de deshacer); `removeGraphic` → 0.
- Selección: toolbar y lista comparten el `selectionManager` de la vista; `replace(fl,[1])` → count 1 en ambos;
  `activateTool('rectangle')` → `SelectionOperation`; un rectángulo arrastrado selecciona 1 y emite `complete`.
- Sin cambios respecto de 5.1: los 12 valores anteriores (debounce 2/28, ground, create doble cancela, etc.).

## No medido

- `place(mesh)` y `canRedo` tras deshacer (hace falta un SceneView con mesh y una edición deshecha).
- `activeCreateToolDrawMode` con entrada de tablet/pen.

## Hallazgo para el inventario

- `arcgis-sketch.addGraphic()` no crea paso de deshacer (`canUndo` sigue `false`).
- `SketchViewModel` usa las herramientas de creación legacy por defecto (`isUsingLegacyCreateTools=true`), mientras
  que el componente arranca con `useLegacyCreateTools=false`.
- Un clic que llega antes de que resuelva la Promise de `create()` se pierde sin aviso.

## Verificación

`check-code-blocks`: 36 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
