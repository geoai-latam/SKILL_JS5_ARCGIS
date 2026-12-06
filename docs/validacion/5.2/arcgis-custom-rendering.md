# `arcgis-custom-rendering` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos (importantes). Caso `tests/runtime/casos/arcgis-custom-rendering.ts`: **9/9 en verde**.

## Lo que estaba mal

- **El patrón central dejó de funcionar en 5.2.** La skill enseñaba
  `RenderNode.createSubclass({ consumes, produces, render })` + `new Node({ view })`. Con 5.2.12 el `consumes`
  declarado en `createSubclass` se ignora: `node.consumes` queda en `{"required":[]}`, `render` no recibe entradas,
  `bindRenderTarget()` lanza "Cannot destructure property 'fbo' of 'undefined'" en cada cuadro (como error de
  `[Accessor]`), la escena se pinta sin el paso y hay 0 píxeles del nodo. Asignarlo en `initialize()` tampoco sirve.
  Pasar `consumes`/`produces` al **constructor** funciona (36 px rojos). Se cambiaron Quick Start, top 3, AGENTS,
  `api-detail`, ejemplos 1 y 3, pitfall 1 extendido y `snippet-render-node.ts`.
- Frontmatter, CDN y los "5.1.27" pasaron a 5.2.12.

## Lo que 5.2 añade y se enseña ahora

- En los tipos solo cambia `BaseLayerViewGL2D.hitTest(mapPoint, hitTarget)`: `hitTarget` acepta `ScreenPolygon`
  (anotado en `api-detail`; no medido).
- Nuevo pitfall 1 (consumes en `createSubclass`); el de la "clase ES normal" pasó a las referencias (pitfall 6);
  4 prompts en evals.

## Medido (5.2.12)

- Patrón correcto: `render` 3 veces en el primer 1,5 s, 44 hasta `updating = false`, +0 en 2 s quieta, +1 por
  `requestRender()`, +0 tras `destroy()`.
- `consumes` como array: escena negra `rgb(0,0,0)`, `render` 0 veces.
- `class X extends RenderNode` lanza "Cannot read properties of null (reading 'stage')".
- `SCISSOR_TEST` sin restaurar: variación 618, 13/619 (igual que en 5.1).
- Cámara ECEF `[1744566, −6116243, 511728]`, |r| = 6380737 m. `BaseLayerViewGL2D`: 83–85 llamadas a `render` con WebGL2.
  `externalRenderers`: GET 200 pero no es un módulo.

## No medido

- `hitTest` con `ScreenPolygon` en una capa WebGL 2D propia.
- Una subclase con `@subclass` y decoradores.

## Hallazgos para el inventario

- **Regresión 5.2:** `consumes` en `RenderNode.createSubclass({ … })` se ignora; el ejemplo de `RenderNode.d.ts` de
  5.2.12 todavía muestra ese patrón.

## Verificación

`check-code-blocks`: 36 bloques · 0 con errores · 0 con API deprecada (12 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 237 líneas.
