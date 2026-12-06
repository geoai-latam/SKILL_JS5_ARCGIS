# `arcgis-widgets-ui` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. La 5.2 es la última versión con widgets y ahora depreca también sus view models;
la skill enseñaba los componentes correctos, pero no decía nada de los view models, de las listas `-next` ni de lo nuevo
de `arcgis-search` y `arcgis-expand`. Las 11 comprobaciones pasan en 5.2.12.

## Lo que estaba mal para 5.2

- Frontmatter, descripción y "Measured with 5.1.27" pasaron a 5.2 con los valores medidos de nuevo.
- Para una UI propia la única salida era el `*ViewModel` del widget (`LegendViewModel`, `LayerListViewModel`,
  `BasemapGalleryViewModel`), deprecado en 5.2. Ahora se enseña `LegendModel` (`@arcgis/core/legend/LegendModel.js`),
  `LayerListModel` y `BasemapGalleryModel`; el snippet usa `LegendModel`.
- `LayerSearchSource.exactMatch` está deprecado en 5.2: ahora `searchMode`.
- El pitfall del selector mal escrito decía "sin error": en 5.2 sí deja un error en la consola.
- La galería de basemaps lista 35 basemaps (31 en 5.1).

## Lo que se añadió (5.2)

- Listas en beta `arcgis-layer-list-next`, `arcgis-basemap-layer-list-next`, `arcgis-catalog-layer-list-next`,
  `arcgis-table-list-next` (la 6.0 quita el sufijo), con los miembros nuevos de `layer-list-next`.
- `arcgis-search`: `hide-sources-menu` y `onSourcesReady()`; `searchMode` en `LayerSearchSource` (ejemplo 4).
- `arcgis-expand`: `modal-disabled` (beta) para `mode="drawer"` (ejemplo 3 y pitfall extendido).
- Tabla de modelos de 5.2 y de widgets → componentes en `api-detail`. Evals: 7 consultas nuevas (EN y ES).

## Medido (caso `tests/runtime/casos/arcgis-widgets-ui.ts`, 11/11 en verde, Chromium, sin API key)

- Leyenda sin enlazar y con `reference-element="#map"` mal escrito: `view: null`, 0 capas; anidada: vista 2D, 1 capa.
  El selector mal escrito deja 2 errores en la consola ("Expected property `referenceElement` to resolve… no element
  matched `#map`"); la leyenda sin enlazar no deja nada.
- Buscador por defecto: 6 resultados para "Villa de Leyva". Galería: 35 basemaps.
- Con dos fuentes, el selector de fuentes aparece (1 elemento); con `hide-sources-menu`, 0. `search("San")` devolvió
  12 resultados; `onSourcesReady()` resolvió en 5 ms.
- `exactMatch: true` se lee como `searchMode: "simple"`; `searchMode: "simple"` pone `exactMatch: true`; con los dos,
  gana `searchMode` (`"starts-with"`) y `exactMatch` queda `false`.
- Expand en cajón abierto: el elemento sobre el mapa es el `arcgis-expand`; con `modal-disabled`, el `arcgis-map`.
- Las tres listas `-next` anidadas: vista 2D, `state: "ready"` (alturas 40, 240 y 89 px).
- `new LegendModel({ view })`: `state: "ready"`, 1 `activeLayerInfo` ("USA - Cities") con 1 elemento `symbol-table`.

## No medido

- La 6.0 (comportamiento por defecto de `modal-disabled`, nombres sin `-next`): sale de la documentación.
- `LayerListModel` y `BasemapGalleryModel` no se instanciaron; solo se verificaron sus tipos.

## Hallazgos para el inventario

- Un `reference-element` que no encuentra el mapa ahora deja un `console.error` (en 5.1, silencio).
- `LayerSearchSource` con `exactMatch` y `searchMode` a la vez: gana `searchMode` y `exactMatch` se lee `false`.
- La galería por defecto pasó de 31 a 35 basemaps.

## Verificación

`check-code-blocks`: 16 bloques · 0 con errores · 0 con API deprecada (3 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
