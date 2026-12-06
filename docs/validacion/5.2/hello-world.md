# `hello-world` contra el SDK 5.2.12 — aporta con arreglos (v0.2.0)

**Veredicto:** aporta con arreglos (es la plantilla, no una skill de API). No tiene caso de runtime; lo que afirma se
midió aparte (abajo).

## Lo que estaba mal

- Frontmatter en `>=5.0` y `@arcgis/core@^5.0`: ahora `>=5.2 <6.0`, `^5.2`, versión 0.2.0. AGENTS pedía Calcite `^5.0`:
  ahora `^5.2` (5.2.2 va con el SDK 5.2.12).
- **El Pitfall 1 era falso tal como estaba escrito.** Decía que sin la extensión `.js` "el build lanza Cannot find
  module". Medido con 5.2.12 (y 5.1.27 está igual: `@arcgis/core` no tiene mapa de `exports`):
  - `tsc` con `moduleResolution: "bundler"`: compila `import Map from "@arcgis/core/Map"`.
  - `vite build`: resuelve y construye.
  - `$arcgis.import("@arcgis/core/Map")` en la CDN 5.2: devuelve la clase.
  - Node ESM (`import("@arcgis/core/Map")`): `ERR_MODULE_NOT_FOUND`. Con `.js`: carga (`kernel.fullVersion` 5.2.12).

  Se reescribió el impacto: falla solo donde resuelve Node (SSR, scripts, tests fuera de Vite); `.js` funciona en todos
  lados y es el estilo de la casa.
- AGENTS decía que `__esri` estaba "sin soporte desde 5.0": ahora dice que se quita en 6.0, junto con `require()`, y
  nombra el codemod `refactor-out-esri-namespace`.

## Lo que se añadió

- Concepto 3: además de los snippets, `check-code-blocks` compila cada bloque del Markdown y marca lo deprecado; no ve
  HTML ni prosa (ejemplo: `arcgis-time-slider`), y desde 5.2 la referencia de Esri se puede leer en Markdown
  agregando `.md` a la URL (comprobado con `arcgis-embedded-map.md`, HTTP 200). Lo de comportamiento va en un caso de
  runtime con "Measured with 5.2.12".
- Checklist de AGENTS con `check-code-blocks` y la revisión manual de HTML. 2 evals nuevos.

## No medido

- Nada pendiente: el snippet compila contra 5.2.12 (`topo-vector` carga sin key, medido en el caso de
  `arcgis-core-maps`).

## Hallazgo para el inventario

- `@arcgis/core` 5.2.12 no publica `exports`: las rutas sin `.js` funcionan con Vite, `tsc` (bundler) y
  `$arcgis.import()`, y fallan solo en Node ESM.

## Verificación

`check-code-blocks`: 17 bloques · 0 con errores · 0 con API deprecada (4 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
