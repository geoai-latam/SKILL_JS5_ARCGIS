# `arcgis-starter-app` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. **El scaffold estaba roto con pnpm** (el gestor por defecto): no por 5.2 en sí,
sino porque `@arcgis/core` 5.2 arrastra una dependencia con script de instalación y pnpm 10.34 corta. Caso
`tests/runtime/casos/arcgis-starter-app.ts`: **3/3 en verde**; además se corrió el scaffold de punta a punta.

## Lo que estaba mal (y ya se arregló)

- **`scripts/scaffold.sh` terminaba con error en pnpm.** `pnpm add @arcgis/core@^5.2 …` instala, pero sale con
  `ERR_PNPM_IGNORED_BUILDS` ("Ignored build scripts: @vaadin/vaadin-usage-statistics@2.1.3", que llega por
  `@arcgis/core` → `@vaadin/grid`). Con `set -euo pipefail` el script moría antes de poner `strict`, el `.gitignore` y
  el `main.ts`. Probado: `ignoredBuiltDependencies` en `pnpm-workspace.yaml` no alcanza; `allowBuilds:
  { "@vaadin/vaadin-usage-statistics": false }` o `--config.strict-dep-builds=false` sí (salida 0). El scaffold ahora
  escribe el `allowBuilds`. Nuevo pitfall extendido 6.
- Dependencias `^5.1` → `^5.2` (scaffold, frontmatter, AGENTS, pitfall de Calcite). El pitfall de Calcite decía que el
  SDK declara `^5.1.1` como peer: en 5.2, `@arcgis/core` depende de Calcite `^5.2.2` y `map-components` lo pide como
  peer (y pide `@arcgis/core` exacto 5.2.12).
- Calcite se importaba de `@esri/calcite-components/dist/components/…`: las dos rutas están en `exports`, pero la
  plantilla oficial de Esri usa `components/…`; se alineó.
- "SDK 5.0 project", "measured with 5.1.27", fechas y versiones del Inicio Rápido: a 5.2.

## Lo que se añadió

- El generador oficial: `npm create @arcgis` / `npx @arcgis/create -n <app> -t <plantilla>` (verificado con
  `npm view @arcgis/create`: 5.2.12, bin `create-arcgis`; plantillas `vite`, `react`, `vue`, `angular`, `cdn` y otras
  leídas del paquete). Árbol de decisión 2 y AGENTS. `create-arcgis` (sin scope) no existe en npm.
- `lib` con `ESNext.Disposable` en api-detail, para `using` con objetos del SDK. 4 evals.

## Medido (2026-12-06)

- `scaffold.sh` con pnpm 10.34.1 (tras el arreglo) y con npm 10.9.9: salida 0; resolvió `@arcgis/core` y
  `map-components` 5.2.12, Calcite 5.2.2, Vite 8.4.1, TypeScript 7.0.2; `tsconfig` con `strict` agregado; `.env` en
  `.gitignore`; `build` (`tsc && vite build`) pasó con los dos.
- La app construida en Chromium (`vite preview`): con `arcgis/topographic` y sin `.env` → aviso del `main.ts`, 401,
  diálogo de inicio de sesión y `view.ready=false` a los 15 s; con `basemap="osm"` → "View ready: 2d".
- `npx @arcgis/create -n esri-vite -t vite`: proyecto con `@arcgis/core`, `map-components`, `charts-components` y
  Calcite `^5.2.1`, TypeScript `~6.0.3`, `strict`, `lib` ES2024, `<arcgis-map item-id=… popup-component-enabled>` y un
  `arcgis-chart`. Su `.gitignore` ignora `.env.local` pero no `.env`.
- Caso: `arcgisViewReadyChange` 1 vez con `detail=null`; `viewOnReady()` → `2d`; key ausente → `apiKey` `undefined`;
  sin alto → 0 px y `viewOnReady()` pendiente a los 15 s.
- `@arcgis/map-components-react` 5.2.12 publicado, sin marca de deprecado.

## No medido

- Las plantillas `react`, `vue` y `angular` de `@arcgis/create` (solo se corrió `vite`).
- La app de Esri en el navegador (su WebMap y su chart necesitan red a ArcGIS Online; no se probó).

## Hallazgo para el inventario

- `@arcgis/core` 5.2.12 trae `@vaadin/grid` → `@vaadin/vaadin-usage-statistics` (con postinstall); con pnpm 10.34,
  `pnpm add` del SDK sale con `ERR_PNPM_IGNORED_BUILDS` y rompe scripts y CI.
- La plantilla oficial de Esri tampoco ignora `.env`.

## Verificación

`check-code-blocks`: 15 bloques · 0 con errores · 0 con API deprecada (3 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
