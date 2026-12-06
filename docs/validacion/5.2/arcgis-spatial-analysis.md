# `arcgis-spatial-analysis` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. La API de `rest/geoprocessor` y `JobInfo` no cambió entre 5.1.27 y 5.2.12 (el diff de los
`.d.ts` solo toca enlaces de la documentación), y nada de lo que enseña está deprecado. Las 13 comprobaciones de 5.1
dan los mismos valores en 5.2.12. Se añadió lo de 5.2 que toca el tema (`RequestOptions.maxUrlLength` en llamadas GP,
`Query.outDistance` para "los más cercanos", opciones de `place()` en el viewshed 3D) y se midió lo que se puede medir
sin credenciales.

## Lo que estaba mal para 5.2

- Frontmatter, descripción, `AGENTS.md`, cabecera de `pitfalls.md` y comentario del snippet decían 5.1; los
  "Measured with 5.1.27" pasaron a 5.2.12 con los valores re-medidos.
- El pitfall extendido 4 decía que `statusCallback` reportaba `job-executing` "antes de `job-succeeded`". Medido: el
  callback solo vio `job-executing`; el `job-succeeded` llega en el JobInfo con que resuelve la promesa. Se reescribió.
- No había nada deprecado ni quitado en 5.2 dentro de la skill (no usa operadores de geometría, popups ni widgets).

## Lo que se añadió (5.2)

- **Concepto 4 y pitfall extendido 6:** `RequestOptions.maxUrlLength` como 4.º argumento de `execute`/`submitJob`;
  no usar `0` con entradas de features grandes. Tabla de opciones en `api-detail.md`.
- **Concepto 5, paso 4 del árbol, ejemplo 4 y pitfall extendido 7:** las N features más cercanas con
  `Query.outDistance` + `num`, contra el error de usar `num` + `distance` solos. Remite a `arcgis-layers` para unidades.
- **Paso 5 del árbol:** viewshed/línea de visión interactivos en 3D no son una tarea GP (`ViewshedAnalysis`,
  `LineOfSightAnalysis`, `arcgis-line-of-sight`); en 5.2 la vista ya no suma 1,5 m y `place()` recibe
  `ViewshedPlacementOptions`/`LineOfSightPlacementOptions` (`elevationInfo`, `signal`), verificado en el `.d.ts`.
- Skills relacionadas: `arcgis-smart-mapping` (`summaryStatisticsForTimeSeries`) y `arcgis-ai-dev-tooling` (MCP for
  ArcGIS Location Services, beta: `solve_route`, `solve_service_area`, geocodificación, elevación,
  `describe_location`), en una línea cada una.
- Evals: 4 consultas nuevas (2 EN, 2 ES).

## Medido (caso `tests/runtime/casos/arcgis-spatial-analysis.ts`, 17/17 en verde, Chromium, sin API key)

- Re-medido igual que en 5.1: Viewshed síncrono `{ results, messages }`, `Viewshed_Result/feature-record-set-layer`,
  73 polígonos, `value instanceof FeatureSet`; número suelto, `Graphic` suelto y nombre mal escrito →
  `Unable to complete operation.`; `toJSON()` y nombres en minúsculas funcionan; `execute` sobre el Hotspot
  asíncrono → `Error performing execute operation`; `submitJob` → `job-succeeded`, `Hotspot_Raster/raster-data-layer`;
  trabajo fallido rechaza con un `JobInfo` (`job-failed`, último mensaje `Failed.`); suma en el cliente 54.124.707
  (1000 filas, `exceededTransferLimit: true`) contra 165.628.942; sin alias `sum_expr0`; 51 grupos, CA = 446,
  geometría `null`; repetición en caliente ~4,3 s.
- **`maxUrlLength` en `execute` (Viewshed, `esriConfig.request.maxUrlLength` = 2000):** entrada corta → GET; ~3000
  caracteres → POST; ~3000 con `maxUrlLength: 0` → GET y funciona; ~20000 con `0` → `Failed to fetch` en 0,4 s con
  error de CORS en consola; ~20000 por defecto → POST, 73 polígonos. El método se detectó con Resource Timing (una
  marca en el parámetro aparece en la URL solo si va por GET).
- **`maxUrlLength` en `submitJob`:** `Query` de 2419 caracteres → POST por defecto, GET con `0`; ambos
  `job-succeeded`.
- **`outDistance`** (ArcGIS Online `USA_Major_Cities_`, 4326): 208 ciudades a 100 km de Washington; `num: 5` sin
  `outDistance` → Washington, Accokeek, Adelphi, Annapolis, Annapolis Neck; con `outDistance` ascendente →
  Washington, Arlington, Takoma Park, Chillum, Alexandria, `distance` 0,020…0,091 (grados), ordenado.

## Lo que no se midió y por qué

- Colocación interactiva de viewshed/línea de visión (`place({ elevationInfo })`, el fin del 1,5 m automático): pide
  clics en una escena 3D; solo se verificaron los tipos en el `.d.ts`.
- GeoEnrichment, rutas y el MCP de Location Services: piden API key o cuenta de Location Platform.

## Hallazgo para el inventario

- Con `maxUrlLength: 0` y una URL muy larga (~20000 caracteres), el rechazo de sampleserver6 llega sin cabeceras CORS:
  el SDK solo ve `Failed to fetch`, sin el código HTTP. Con 2500–3000 caracteres el mismo servidor sí acepta el GET.
