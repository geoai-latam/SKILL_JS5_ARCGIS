# `arcgis-advanced-layers` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada deprecado en 5.2. Las 11 comprobaciones de 5.1 dan lo mismo en 5.2.12; se
añadieron 6 de lo nuevo de 5.2. Caso: `tests/runtime/casos/arcgis-advanced-layers.ts`, **17/17 en verde**.

## Lo que estaba mal

- Frontmatter, descripción y "measured with SDK 5.1.27" (cuatro sitios) pasaron a 5.2.12 tras re-medir.
- El inicio rápido seguía con `https://example/geoserver/wms` (el registro de 5.1 decía que se había cambiado; solo se
  cambió en los ejemplos). Ahora usa el demo de MapServer, que responde.
- Faltaban los dos orígenes de capa nuevos de 5.2 que caen en el tema de la skill (PDF georreferenciado y `.lyrx`).

## Lo que se añadió (5.2)

- Concepto 4: `GeospatialPDFLayer` (beta), `DynamicWorkspaceLayer` y `reload()`/`reloading` de `ReloadableLayer`.
- Árbol de decisión, `api-detail` (firmas de las dos clases, `reload` en catálogo, subtype group, anotación y cota),
  pitfall extendido 7 (PDF sin georreferencia o URL sin `/data`), AGENTS y 5 evals.

## Medido

- Re-medido: catálogo PNW carga con `catalog-footprint`/`catalog-dynamic-group`; un MapServer rechaza; 2 de 4
  sublayers declarados; `supportsDynamicLayers: true`; WFS `ms:cities` 12 686 features; WMS con nombre inexistente
  resuelve con `loadError: null`; OGC API: 20 lagos por el layer view.
- `CatalogLayer.reload()` sin `load()`: `false`. Cargada: `reloading` = `true` durante la llamada y resolvió `false`
  (el servicio no había cambiado). La documentación dice que `false` es "no actualizada", no un error.
- `GeospatialPDFLayer` con `…/items/0d8613492b1e4598a5edb111f05be7fd/data`: `type: geospatial-pdf`, SR Web Mercator
  (WKT), extent 32 207 × 24 887 m, `tileInfo` presente, ~920 ms. Con `PortalItemData`: carga, `title: null`.
- Un PDF de una página sin georreferencia (fixture `tests/runtime/public/arcgis-advanced-layers/sin-georreferencia.pdf`):
  rechaza con "pdf does not contain supported LGIDict or VP/Measure". La URL del ítem sin `/data`: "Invalid PDF structure".
- `new Sublayer({ source: new DynamicWorkspaceLayer({ workspaceId, layerId }) })` serializa
  `{"layerId":"WorldCities.lyrx","type":"workspaceLayer","workspaceId":"lyrx_folder"}`.

## No medido

- `DynamicWorkspaceLayer` contra un servidor: no hay un MapServer público con un workspace `.lyrx` registrado.
- `SubtypeGroupLayer.reload()`, `save()`/`saveAs()` de anotación y cota (piden sesión o servicio propio).
- `VectorTileLayer` con fuente GeoJSON: la skill no trata `VectorTileLayer`; no se añadió.

## Verificación

`check-code-blocks`: 43 bloques · 0 con errores · 0 con API deprecada (13 anti-patrón). `smoke` 3/3; estructura,
frontmatter, bilingüe y markdownlint en verde.
