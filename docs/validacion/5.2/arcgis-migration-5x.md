# `arcgis-migration-5x` contra el SDK 5.2.12 — nueva (v0.1.0)

**Veredicto:** aporta (nueva). Corrige el error más probable de un agente que actualiza una app: escribir de memoria
APIs que en 5.2 siguen corriendo, casi siempre sin avisar, y que 6.0 quita. Todo lo que enseña se cotejó con los
`.d.ts` 5.2.12 y se midió con el codemod real y en Chromium.

## Qué cubre

- `@arcgis/codemod` 5.2.12: los tres codemods (`geometry-operator-renames`, `refactor-out-esri-namespace`,
  `normalize-calcite-icon-names`) y el comando `deprecations audit-usages`, que el README no menciona.
- Mapeo viejo → nuevo de 5.2: widgets → componentes, popup y UI del view → `popupElement`/`popupDisabled`/slots,
  `require()` → `$arcgis.import`, `__esri` → imports de tipo, workers AMD → ESM, bundles de `intl` → `fetch()`,
  `MapNotesLayer` → `SketchLayer`, `arcgis-time-slider` → `arcgis-time-bar`, `arcgis-measurement` (quitado),
  componentes `-next`, renombres de charts, fábricas de AI components → clases.
- Lista de actualización paso a paso y cómo encontrar deprecaciones (tachado de TypeScript, auditoría, consola).

## Medido

**Codemod** (Node 24.22, fixture TypeScript en el scratchpad, `node_modules` del repo):

- `geometry-operator-renames`: `bufferOperator.execute` → `bufferExecute`, `projectOperator.isLoaded/load/execute` →
  `projectIsLoaded/projectLoad/projectExecute`, `unionOperator.executeMany` → `unionExecuteMany`,
  `bufferOperator.ExecuteOptions` → `BufferExecuteOptions`. Con la entrada del README (`bufferOperator.Options`, tipo
  que no existe) emitió `import { type Options, … }` → TS2305.
- `refactor-out-esri-namespace`: `__esri.Geometry/FeatureSet/MapViewProperties` → imports de tipo **sin** `.js`.
- `normalize-calcite-icon-names`: reescribió atributos JSX (`i3dGlasses` → `3d-glasses`, `arrowLeft10` →
  `arrow-left-10`); no tocó `el.icon = …`, `setAttribute` ni HTML en template strings, aun con los tipos de Calcite.
- `deprecations audit-usages`: 20 usos en 5 categorías antes; 12 después de los codemods (todos manuales: widgets,
  `geometryEngine.buffer`, popup/ui/breakpoints del view, workers, `MapNotesLayer`, `fetchMessageBundle`). `--md`
  falla sin remoto `origin` en git.
- Tiempos: 8,5 s, 3,1 s y 11,5 s sobre 5 archivos, más ~35 s de la primera descarga con `npx`. No corre en Node 22
  según el README (no se probó; se usó Node 24).

**Ejecución** (`tests/runtime/casos/arcgis-migration-5x.ts`, 8/8 en verde): de 13 APIs deprecadas, solo 4 avisan en
consola (`new Legend()` "This widget is deprecated…", `new MapNotesLayer()`, `bufferOperator.execute`,
`<arcgis-time-slider>`). Silenciosas: `view.popupEnabled`, `view.popup`, `view.openPopup()`, `el.popup`, `view.ui`,
`widthBreakpoint`, `esriConfig.workers.loaderUrl`, `intl.createJSONLoader` + `fetchMessageBundle` (cargó el bundle) y
`require()` en la CDN 5.2. `$arcgis.import` funciona; en la CDN `arcgis-measurement` queda sin definir y
`calcite-button` sí se define sin script de Calcite aparte. `popupComponentEnabled` puesto como propiedad tras
`viewOnReady()`: `popupElement` existe pero `openPopup()` lo deja `open=false`; con el atributo en el marcado,
`open=true`. `new SketchLayer()` sin flag: `type: "sketch"`, sin aviso.

## Hallazgos para el inventario

- `@arcgis/codemod` trae `deprecations audit-usages` / `audit-definitions` (no documentados en el README).
- El ejemplo del README de `geometry-operator-renames` usa `bufferOperator.Options`, que nunca existió: el codemod
  produce un import roto. Y `i3dGlasses` (entrada del ejemplo de íconos) falla al cargar en Calcite 5.2.2.
- El popup del SDK dispara un aviso de Calcite (`[action-bar] expandDisabled … deprecated`) al abrir `view.openPopup()`.
- `popup-component-enabled` debe estar al crear el view; como propiedad posterior `openPopup()` no abre.

## Sin medir

- Fábricas de AI components (quitadas: fallan al compilar; las cubre `arcgis-ai-components`), renombres de charts
  (solo cotejados en `.d.ts`), `workers.open` sin `isESM` (el aviso se leyó en el código fuente), y un web map real con
  SketchLayers tras el flag `sketch-layer-enabled`.
