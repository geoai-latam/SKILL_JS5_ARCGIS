# `arcgis-3d-layers` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada deprecado en lo que enseña (`popupEnabled` de la capa sigue vigente; el
deprecado es el del view). Caso `tests/runtime/casos/arcgis-3d-layers.ts`: **8/8 en verde**.

## Lo que estaba mal

- El Concepto 3 decía que viewshed y shadow cast sobre splats "siguen en desarrollo": 5.2 los trae.
- El pitfall extendido 4 decía que no hay API de consulta sobre mallas: 5.2 trae `IntegratedMeshLayer.queryElevation`.
- Ejemplos y snippets apuntaban a `tiles.arcgis.com/tiles/example/...`, que no existe: ahora el `SceneLayer` de
  Nueva York (el del caso) y una malla pública de Cambridge.
- Frontmatter y "Measured with SDK 5.1.27" pasaron a 5.2.12 tras re-medir.

## Lo que se añadió

- Concepto 5: `queryElevation(view, point, options)` y el fin de `HeightModelInfo` (`WebScene.heightModelInfo`
  deprecado → `initialViewProperties.spatialReference`). Firma en `api-detail`, pitfall 4 reescrito, AGENTS, 4 evals.

## Medido

- Re-medido sin cambios: SceneLayer de Nueva York carga; `GaussianSplatLayer` con `.ply` resuelve `load()` con
  `loadError: null` y extent de 360°; con `tileset.json` carga en 4326; `IntegratedMeshLayer` sobre 3DTilesServer
  rechaza con 404; un SceneLayer en MapView no crea layer view; `qualityProfile` automático = `medium`.
- Malla de Cambridge (4326, `vcsWkid` 5773): `queryElevation` en el centro = 7,6 m con la cámara lejos y cerca;
  `map.ground.queryElevation` = 5,9 m; `returnSampleInfo` → `[{"demResolution":1}]`.
- Fuera de la malla (Bogotá): resuelve con `z = 1.7976931348623157e+308` = `noDataValue`. No rechaza ni da `null`.

## No medido

- Viewshed y shadow cast sobre splats (necesitan GPU y mirar la imagen; el Chromium del caso usa SwiftShader).
- Una escena sin `HeightModelInfo` contra una con él: no hay forma pública de ver la diferencia.

## Hallazgo para el inventario

- `IntegratedMeshLayer.queryElevation` fuera de la malla devuelve `z = Number.MAX_VALUE` (`noDataValue`) sin error.

## Verificación

`check-code-blocks`: 39 bloques · 0 con errores · 0 con API deprecada (12 anti-patrón). `smoke` 3/3; estructura,
frontmatter, bilingüe y markdownlint en verde.
