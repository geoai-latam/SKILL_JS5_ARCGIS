# `arcgis-parquet` contra el SDK 5.2.12 — aporta con arreglos (v0.2.0)

**Veredicto:** aporta con arreglos. Enseñaba `ParquetPortalItemData`, deprecado en 5.2, y un pitfall de fechas que
5.2 volvió falso. Caso `tests/runtime/casos/arcgis-parquet.ts`: **41/41 en verde** (32 de 5.1 + 9 de 5.2).

## Lo que estaba mal para 5.2

- `ParquetPortalItemData` en `SKILL.md`, `SKILL.es.md`, `examples.md` (el bloque que marcaba `check-code-blocks`),
  `api-detail` y AGENTS → `PortalItemData` (`layers/support/PortalItemData.js`). El deprecado sigue cargando (medido).
- **Pitfall 9 (fechas) quedó falso.** En 5.1.27 `timestamp[us]` era `big-integer` en µs y `date32` `integer` en
  días. En 5.2.12 `timestamp[us]` es `date` en ms (1577836800000) y `date32` es `date-only` (`"2020-01-01"`). Se
  reescribió: ahora advierte que el código de 5.1 que dividía por 1000 cae en 1970.
- **Pitfall 11:** `queryExtent()` con x/y sin `spatialReference` ya no lanza `reading 'toJSON'`: resuelve con
  `count: 0` y un extent `Infinity`. (Cuadra con el arreglo de las notas: "ParquetLayer.queryExtent() could return
  incorrectly projected extents".) Se reescribió.
- Frontmatter (0.1.0 → 0.2.0, `^5.2`), descripción y "Measured with 5.1.27".

## Lo que se añadió (5.2)

- Concepto 6 (fechas, Z/M, GeoParquet sin `crs`, portal items, refresh), pitfalls 13 y 14, ejemplo 7 (Z +
  `refreshInterval`), filas nuevas en `api-detail` (`hasZ`, `hasM`, `refreshInterval`, `portalItem`, `charts`,
  `refresh()`, `save()`, `saveAs()`, tabla de tipos), AGENTS y 5 evals.
- No hay pyarrow en el entorno, así que los archivos de 5.2 los escribe un escritor Parquet mínimo
  (`tests/runtime/public/arcgis-parquet/generar.py`, PLAIN sin compresión, un row group): fechas `date32`,
  `time32[ms]`, `time64[us]`, `timestamp[ms/us]`; GeoParquet `Point`, `Point Z`, `Point M`, `Point ZM` con y sin
  `crs`; WKB `Point Z` ISO y EWKB.

## Medido con 5.2.12

- Re-medido sin cambios: 8000 filas con `exceededTransferLimit: false` (también con `num: 20000`; `start: 310000`
  → 702), `queryObjectIds` 310 702 / 8000, `'constructed'` 0 contra 244 149, 73 538 contra 14 703, `queryExtent`
  64 079 de 64 254, SR faltante = geometría `null` y píxel del basemap, ZSTD/9377/UTM con mensaje claro, 404/CORS/
  sin Range/sin HEAD = `Failed to parse file`, esquemas mezclados `Unknown field`, SceneView rechaza.
- Kansas en `MapView` zoom 6: los 310 702 puntos en la vista, 38 261 de 90 000 px pintados, pero `view.updating`
  seguía en `true` a los 30 s (Chromium con SwiftShader). En 5.1 terminaba dentro de los 40 s del caso; se movió la
  comprobación al final y se le dio un tope propio de 30 s.
- Tipos: `date32` → `date-only` `"2020-01-01"`; `time32[ms]` y `time64[us]` → `time-only` `"08:30:15"` (se pierden
  los .250 ms); `timestamp[ms]` y `[us]` → `date` en ms. `DATE`, `TIME '09:00:00'` y `TIMESTAMP` filtran bien (2 de 3).
- **GeoParquet sin `crs`** (la especificación dice que es CRS84): carga, `hasZ`/`hasM` correctos, **toda geometría
  `null`**. Con `crs` EPSG:4326, bien. Declarando a mano `GeometryEncodingWkb` + `geometryType` + `spatialReference`
  sobre el archivo sin `crs`, también bien.
- Z/M: `hasZ`/`hasM` se detectan; la consulta por defecto trae puntos 2D; con `returnZ`/`returnM` trae `z: 2600`,
  `m: 0`. WKB `Point Z` sin metadato con `hasZ: true` + `returnZ`: sin `z`. EWKB `0x80000001`: geometría `null`.
- Portal: `PortalItemData` carga el ítem público sin sesión; `layer.portalItem` queda `undefined`;
  `Layer.fromPortalItem` rechaza con "Unknown item type 'Apache Parquet'"; `new ParquetLayer({ portalItem })` sin
  `data` rechaza con "A data source must be specified".
- `refreshInterval` por defecto 0; `refresh()` disparó un evento `refresh` `{"dataChanged":true}`.

## No medido

- `save()`/`saveAs()` (piden sesión en un portal), `charts`, `dataSeriesInfos`, el `refreshInterval` disparando solo,
  Z/M en líneas y polígonos.

## Hallazgos para el inventario

- 5.2 cambió en silencio cómo se leen las fechas de Parquet (`timestamp[us]` y `date32`): el código de 5.1 se rompe.
- GeoParquet sin `crs` → geometrías `null` sin error; WKB Z sin metadato pierde la Z; `Layer.fromPortalItem` no
  conoce el tipo de ítem "Apache Parquet" aunque 5.2 anuncia soporte de portal items.

## Verificación

`check-code-blocks`: 56 bloques · 0 con errores · 0 con API deprecada (20 anti-patrón). `smoke` 3/3; estructura,
frontmatter, bilingüe y markdownlint en verde.
