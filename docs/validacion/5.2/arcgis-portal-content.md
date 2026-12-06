# `arcgis-portal-content` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseña está deprecado en 5.2. Caso
`tests/runtime/casos/arcgis-portal-content.ts`: **17/17 en verde** (15 de 5.1 + 2 de 5.2).

## Lo que estaba mal

- Las cifras del Inicio Rápido y del Pitfall 1 eran de una búsqueda que cambió en el servidor: los web maps públicos
  de Esri (`type:"Web Map" AND owner:esri`) ahora son **75** (antes 223), en 1 página de 100. El bucle ingenuo
  `while (nextQueryParams)` llevaba 450 resultados tras 6 páginas (antes 446) y seguía.
- Con 75 resultados ya no se podía medir el tope de `num` con esa búsqueda (pidió 250, llegaron 75). El caso ahora lo
  mide sobre `"water"` (total 10000): pidió 250, llegaron 100.
- Frontmatter, descripción, "Measured with 5.1.27", AGENTS y el comentario del snippet pasaron a 5.2.

## Lo que se añadió (5.2)

- Concepto 4: las propiedades de página de inicio del Portal deprecadas en 5.2 sin reemplazo
  (`homePageFeaturedContent`, `homePageFeaturedContentCount`, `rotatorPanels`, `showHomePageDescription`), y los
  items de archivo (Parquet, PDF) que `Layer.fromPortalItem` rechaza y que se cargan con `PortalItemData` (beta).
- Rama nueva en el árbol de decisión, fila de `PortalItemData` y de las propiedades deprecadas en `api-detail`,
  pitfalls extendidos 6 y 7, dos líneas en AGENTS y 5 evals (3 EN, 2 ES).

## Medido

- Re-medido sin cambios de comportamiento: `portal.user` null sin sesión; `title`/`type` null antes de `load()`;
  página por defecto de 10 y primer `nextQueryParams.start` 11; `start + num` > 10000 lanza `Result window is too
  large`; `"water"` total=10000; sin `sortOrder` lo más viejo primero (2020) y con `"desc"` lo más nuevo (2026-11);
  `Layer.fromPortalItem` sobre un web map: `Unknown item type 'Web Map'`; id inexistente: `loadStatus` `"failed"`.
- Propiedades deprecadas, en ArcGIS Online sin sesión: `null`, `null`, `null` y `false`; **0 avisos** de deprecación
  en la consola al leerlas; `sourceJSON.homePageFeaturedContent` es `undefined`. `featuredItemsGroupQuery` sigue
  funcionando: `title:"Featured Maps and Apps for United States" AND owner:Esri_cy_US`, 1 grupo con 694 items.
- `Layer.fromPortalItem` con el item Parquet de la sample de Esri: `Unknown item type 'Apache Parquet'`; con el PDF
  georreferenciado `0d8613492b1e4598a5edb111f05be7fd`: `Unknown item type 'PDF'`. Que `PortalItemData` sí los carga
  está medido en los casos de `arcgis-parquet` y `arcgis-advanced-layers`.

## No medido

- Contenido privado y Enterprise: no hay credenciales en el entorno.

## Verificación

`check-code-blocks`: 36 bloques · 0 con errores · 0 con API deprecada (13 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
