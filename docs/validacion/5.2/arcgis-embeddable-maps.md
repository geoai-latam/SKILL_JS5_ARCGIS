# `arcgis-embeddable-maps` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Lo que enseña (script propio, `*-enabled`, sin npm) sigue siendo cierto en 5.2;
solo cambiaba la versión del script y faltaban dos atributos nuevos. No tiene caso de `correr.mjs`: se mide con
`tests/runtime/embebido-5.2.mjs` y `tests/runtime/cdn-5.2.mjs` (nuevos, copias de los de 5.1 apuntando a 5.2).

## Lo que estaba mal

- Todas las URL eran `js.arcgis.com/5.1/embeddable-components/` (Inicio Rápido, ejemplos, pitfalls, snippet, AGENTS):
  ahora `5.2`. Frontmatter (`sdk_version`, versión 0.3.0, fecha) y descripción a 5.2.

## Lo que se añadió

- Los dos atributos nuevos de 5.2, sacados de comparar `observedAttributes` del elemento en 5.1 y 5.2 y documentados
  con la referencia de Esri (`arcgis-embedded-map.md`): `time-bar-enabled` (booleano, `false`) y `find-value`
  (búsqueda inicial, `""`). En la tabla también quedan `host`, `strict-portal`, `calcite-*-override`.
- 3 evals nuevos (EN/ES).

## Medido (Chromium, 2026-12-06)

- `https://js.arcgis.com/5.2/embeddable-components/` → HTTP 200, registra `arcgis-embedded-map`, el WebMap público
  "Educational Attainment and Household Size" carga (`loaded`, 2 capas); `scrollEnabled=false`,
  `bookmarksEnabled=false`, `legendEnabled=true` solo con el atributo; `hide-legend` no es atributo.
- `https://js.arcgis.com/5.2/` (el SDK unificado) → HTTP 200 pero **no** registra el elemento (vacío, sin error).
- La ruta estilo 4.x `/embeddable-components/5.2/arcgis-embeddable-components.esm.js` → 404. La 4.33 sigue respondiendo.
- Sin estilo de alto: 400 px. Los dos scripts juntos: cargan los dos elementos y el WebMap (un aviso de geolocalización
  por origen no seguro, esperable en `setContent`).
- `npm view @arcgis/embeddable-components` → 404: sigue sin paquete npm.
- `cdn-5.2.mjs`: con `<script type="module">` el SDK 5.2 registra `arcgis-map`, `arcgis-chart`, `arcgis-arcade-editor`,
  `arcgis-assistant` y `calcite-button`; `$arcgis.import("@arcgis/core/Map.js")` funciona y `kernel.fullVersion` es
  **5.2.12**; con `<script>` clásico no registra nada ("Cannot use import statement outside a module").

## No medido

- `time-bar-enabled` y `find-value` en acción: el WebMap público de la prueba no tiene tiempo ni capas con búsqueda.
- Un item privado (sigue sin haber uno a mano).

## Hallazgo para el inventario

- El elemento de embeddable components suma `find-value` y `time-bar-enabled` en 5.2; las notas de versión no lo dicen.
- En la CDN 5.2, `globalThis.require` sigue definido (`typeof require === "function"`) aunque está deprecado desde 5.0.

## Verificación

`check-code-blocks`: 4 bloques · 0 con errores · 0 con API deprecada (2 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
