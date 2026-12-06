# `arcgis-performance` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada deprecado; los números del bundle cambiaron con 5.2 y se actualizaron, y se
añadió `using` sobre vistas, que repite la trampa de `destroy()`. Caso `tests/runtime/casos/arcgis-performance.ts`:
**8/8 en verde**.

## Lo que estaba mal

- Los números del bundle eran de 5.1.27 (748 chunks, 1494 KB, ahorro de 24 KB). Re-medidos con
  `tests/bundle/medir.mjs` contra 5.2.12: **1014 chunks**, inicial **1585 KB (500 KB gzip)**; pasar `CSVLayer` y
  `KMLLayer` a `import()` ahorra **28 KB (11 KB gzip)** (1613 → 1585 KB). La conclusión no cambia: `import()` es
  marginal porque el SDK ya se divide solo.
- "92 disparos" de `watch(center)`: en tres corridas con 5.2.12 dio 85, 93 y 89; ahora dice 85–93.
- Frontmatter, descripción, "Measured with 5.1.27" y el comentario de los snippets: a 5.2.

## Lo que se añadió

- Concepto 1: `using view = new MapView(...)` (5.2, `Accessor[Symbol.dispose]`) hace `destroy()` al cerrar el bloque
  y se lleva el mapa compartido, igual que `destroy()`; `view.map = null` dentro del bloque lo salva. Fila en
  api-detail, línea en AGENTS, 2 evals.

## Medido (Chromium, 5.2.12)

- 20 MapViews sin `destroy()`: 20 vivas, 4 con `fatalError`, "Too many active WebGL contexts"; con `destroy()`: 0.
- `view.destroy()`: `map.destroyed=true`, `capa.destroyed=true`, 0 capas; con `view.map = null` antes: el mapa vive
  con 1 capa.
- `watch(view.center)` durante un `goTo` de 1,5 s: 85, 93 y 89 disparos (tres corridas) contra 1 de `stationary`.
- `minScale: 50000` a zoom 4: `visibleAtCurrentScale=false`, `suspended=true`.
- 3 alternancias de `visible`: 0 pedidos; 3 recreaciones: 24.
- `featureReduction` plano → `FeatureReductionCluster`.
- `using` sobre un MapView: al salir, `view.destroyed`, `map.destroyed` y `capa.destroyed` en `true`; con
  `view.map = null` dentro del bloque, el mapa sigue vivo con 1 capa.

## No medido

- El ahorro de importar menos componentes (pitfall extendido 3): sigue sin número, como en 5.1.

## Verificación

`check-code-blocks`: 33 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
