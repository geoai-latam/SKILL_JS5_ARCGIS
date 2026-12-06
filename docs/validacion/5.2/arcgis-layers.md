# `arcgis-layers` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseñaba está deprecado en 5.2; las 14 comprobaciones de 5.1 dan
los mismos valores en 5.2.12. Lo nuevo de 5.2 que toca la skill (consultas por distancia, `timeInfo` sobreescribible,
`SketchLayer`) trae trampas que la documentación no dice, y se midieron.

## Lo que estaba mal para 5.2

- Frontmatter, descripción y "Measured with 5.1.27" pasaron a 5.2 (re-medido: 1000 filas con
  `exceededTransferLimit: true`, 29 contra 6 con `definitionExpression`, 11 contra 51 capitales, `new Query()` con
  geometría `null`, `map.layers[0] = …` sin efecto, URL rota con `whenLayerView` pendiente a los 10 s, CSV
  `norte/este` falla). Ningún valor cambió.
- No nombraba `SketchLayer`; un agente que quiera guardar bocetos en un WebMap llegaría a `MapNotesLayer`, deprecada en 5.2.

## Lo que se añadió (5.2)

- **Concepto 4, `Query.outDistance` / `OutDistance` / `Graphic.distance`** (ejemplo y dos pitfalls extendidos).
- **Concepto 5, `timeInfo` sobreescribible después de `load()`**, con la forma de calcular `fullTimeExtent`.
- **`SketchLayer` (beta)** en el árbol de decisión, `api-detail` y un pitfall sobre el flag `sketch-layer-enabled`.
- Evals: 5 consultas nuevas (EN y ES).

## Medido (caso `tests/runtime/casos/arcgis-layers.ts`, 25/25 en verde, Chromium, sin API key)

- `supportsOutDistance`: `true` en ArcGIS Online (USA Major Cities, servidor 12); `false` en sampleserver6 (10.91).
- **Servidor sin la capacidad:** la consulta con `outDistance` **resuelve**, trae 120 ciudades en orden alfabético
  (Arbutus, Aspen Hill, Baltimore) y `distance: null`. Se ignora en silencio.
- **Servicio en 4326:** `outDistanceUnit` rechaza la consulta ("outDistanceUnit is not supported when the source
  spatial reference uses decimal degrees"), también con `outSpatialReference` 3857. Sin unidad, Baltimore–Washington
  = `0.5773` (grados); con `outSpatialReference` 3857, `64050`.
- **Servicio en 3857 (Landscape_Trees, 35,6° N):** con `outDistanceUnit: "meters"` el árbol más lejano dio 756,2 m
  frente a 614,1 m geodésicos (haversine): razón 1,231 = 1/cos 35,6°. La distancia es planar en la SR del servicio.
  El orden descendente se respetó.
- Sin `returnDistance` (solo `order`), igual llegó un `distance` (0,0202 grados) y el orden fue por cercanía.
- Sin `geometry` ni `referenceGeometry`: rechaza con "specify refGeometry or geometry".
- **`timeInfo` en un GeoJSONLayer:** `null` al cargar; asignar `{ startField: "alta" }` después de `load()` funciona
  (consulta 2021–2022: 1; cambiado a `cierre`: 0). `fullTimeExtent` queda `null` y `getTimeExtentFromLayers([layer])`
  devolvió `{"start":null,"end":null}`. Con `outStatistics` min/max: 2020-01-01..2022-06-01.
- **`SketchLayer`:** `new SketchLayer({ graphics })` con un punto y una línea: `type: "sketch"`, título "Sketch",
  `supportsMapNotesEditing: true`. El ítem de Map Notes del ejemplo de Esri (`2e2f6840…`) cargó como `map-notes`
  sin flag, y también después de poner `esriConfig.has` en tiempo de ejecución (el SDK copia los flags al cargar).

## No medido

- Una capa `DynamicWorkspaceLayer` o `timeInfo` en `SceneLayer`/`StreamLayer` (sin servicio público a mano).
- Guardar un `SketchLayer` en un WebMap (pide sesión).
- Por qué en el servicio de árboles un `distance: 200` con `units: "meters"` devolvió árboles a más de 200 m: no se
  investigó; la skill no afirma nada sobre el radio.

## Hallazgos para el inventario

- `outDistance` en un servidor sin `supportsOutDistance` se ignora en silencio; `outDistanceUnit` se rechaza en
  servicios en grados; la distancia es planar (×1/cos φ en Web Mercator).
- El ejemplo de la documentación de `getTimeExtentFromLayers` asigna la promesa sin `await`, y aun con `await` el
  resultado fue `null..null` para una capa con `timeInfo` puesto en tiempo de ejecución.
- `sketch-layer-enabled` solo funciona antes de cargar el SDK.

## Verificación

`check-code-blocks`: 42 bloques · 0 con errores · 0 con API deprecada (14 anti-patrón). `smoke`: 3/3.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
