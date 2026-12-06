# `arcgis-imagery` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseñaba cambió en 5.2 (los valores de NDVI y bandas se repiten); se agregó lo
nuevo de 5.2 en estadísticas y en los visores, y se reemplazaron los pitfalls extendidos que eran solo comentarios.
12/12 comprobaciones en verde.

## Lo que estaba mal para 5.2

- Frontmatter, descripción, "Measured with 5.1.27" y "not in the 5.1 typings" pasaron a 5.2 (`renderingRule` sigue
  fuera de los tipos).
- `references/pitfalls.md` tenía tres pitfalls de puro comentario (rango de píxeles, extensiones grandes, consultar
  píxeles): se cambiaron por uno medido sobre covarianzas y uno medido sobre `queryRasters` frente a `identify`.

## Lo que se añadió (5.2)

- `RasterBandStatistics.covariances` con `computeStatisticsHistograms()` (concepto 4, `api-detail` con ejemplo, pitfall).
- `arcgis-oriented-imagery-viewer`: `showImageByObjectId()`, `state`, `selectedFeatureObjectId`, `selectedPoint`,
  `reset()` y los toggles `hide-*`; el subvisor `-image-viewer` ya no existe.
- `arcgis-video-player.followingMode` tipado como `VideoPlayerFollowingMode`.
- Nota: `FetchImageOptions.scale` (5.2) es de `MapImageLayer`/`WMSLayer`, no de imágenes. Evals: 6 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-imagery.ts`, 12/12 en verde)

- Repetidos de 5.1: `"NDVI"` del servidor 101 (parque) y 74 (agua); `bandArithmeticNDVI` 0,0148148 y -0,263158;
  banda equivocada 85; `queryRasters` 2 escenas; `renderingRule` deja `rasterFunction` en `null`; Landsat 11 bandas.
- `computeStatisticsHistograms` sobre Toronto: 4 bandas, banda 0 min 342, max 1428, stddev 93,09, `covariances`
  `[0, 0, 0, 0]` en todas. Con curl, el servicio devuelve la cadena `"0.000000,0.000000,0.000000,0.000000"`: el SDK la
  convierte bien, el servicio no las calcula. `serviceRasterInfo.statistics[0].covariances`: `null`.
- Visor de oriented imagery sin capa: `state: "ready"`, `selectedFeatureObjectId` `null`, `showImageByObjectId(1)`
  resuelve sin error; `arcgis-oriented-imagery-viewer-image-viewer` no está registrado.
- `arcgis-video-player.followingMode`: `"follow-both"`.

## No medido

- Covarianzas distintas de cero (no se encontró un servicio público que las calcule).
- El visor con una capa de oriented imagery real y el video player con un `VideoLayer` (no hay servicios públicos a
  mano).

## Hallazgos para el inventario

- `computeStatisticsHistograms` en sampleserver6 (Toronto) devuelve covarianzas en cero: el campo nuevo puede estar
  presente y no significar nada.
- `showImageByObjectId()` resuelve sin capa, en vez de rechazar.

## Verificación

`check-code-blocks`: 32 bloques · 0 con errores · 0 con API deprecada (10 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
