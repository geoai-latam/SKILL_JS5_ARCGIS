# `arcgis-core-utilities` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseñaba está deprecado en 5.2; se añadió lo nuevo del tema
(`findLast`, `using`, workers ESM) y lo deprecado vecino (`esriConfig.workers`, `intl`). Caso
`tests/runtime/casos/arcgis-core-utilities.ts`: **20/21**; el que falla lo hace a propósito: reproduce el
getter que lanza.

## Lo que estaba mal

- Frontmatter, descripción y "measured with 5.1.27" (Concepto 1, pitfall extendido 1) en 5.1: re-medido y reescrito.
- El árbol decía que `.watch()` "sigue existiendo en 5.1": ahora 5.2 (medido: existe).

## Lo que se añadió

- `Collection.findLast`/`findLastIndex` (Concepto 3, api-detail, snippet).
- Concepto 4: `Accessor[Symbol.dispose]` y `using`, con sus trampas medidas.
- Concepto 5 y árbol 4: workers ESM con `workers.open(url, { isESM: true })` en lugar de `esriConfig.workers`;
  `intl` (message bundles) deprecado.
- `RequestOptions.maxUrlLength` en api-detail. Ejemplos 4 (`using` con `return await`) y 5 (worker ESM), pitfalls
  extendidos 6 (`using` sobre un handle) y 7 (workers AMD), `scripts/snippet-worker.ts`, fixture
  `tests/runtime/public/arcgis-core-utilities-worker.js`, 5 evals.

## Medido (Chromium, 5.2.12)

- Igual que en 5.1: `watch` 0 llamadas en el momento y 1 después (último valor 0.3); `sync` 3; `when` 3 de 3;
  `whenOnce` resuelve; `initial` 0 vs 1; getter que lanza → `watch()` lanza; con `?.` 2 callbacks; `debounce`
  corre a y abc, rechaza la del medio con abort (2 corridas); recreado 3 corridas; `layers[0] = x` ignorado (sin
  evento); `filter`/`map` devuelven Collection; 1 evento `+3/-1`; `esriRequest` real "States"; abort → `isAbortError`.
- `findLast(visible)` = b, `findLastIndex` = 1 (capas a, b visibles; c oculta).
- `using capa = new GraphicsLayer()` → `destroyed=true` al salir; `using` sobre un Map destruye el mapa y su capa;
  el handle de `watch` **no** tiene `[Symbol.dispose]` (y `tsc` da TS2850).
- `using` + `return capa.queryFeatureCount()` sin `await` → rechaza "Aborted"; con `return await` → 3557.
- `using` en TypeScript: con `lib` ES2023 (plantilla de Vite 8.4) o ES2024 (plantilla de Esri) → `TS2318: Cannot find
  global type 'Disposable'`; con `ESNext.Disposable` compila (TS 7.0.2 y 5.9.3).
- `workers.open(url, { isESM: true })` con un módulo ESM → `invoke("getMaxNumber", [0..4])` = 4. Sin `isESM`, el
  mismo módulo ESM **también corre** (4) y escribe "🛑 DEPRECATED - 'isESM' value: false". Asignar
  `esriConfig.workers.loaderConfig` no escribe nada.

## No medido

- `intl.fetchMessageBundle` y compañía: solo se documenta la deprecación (de los `.d.ts`); no hay bundles propios que
  cargar en el caso.
- `maxUrlLength`: tomado del `.d.ts`, sin caso.

## Hallazgo para el inventario

- Los handles de `reactiveUtils` (`ResourceHandle`) no implementan `Symbol.dispose`: `using` solo sirve con instancias
  de Accessor.
- Ninguna de las dos plantillas (Vite `vanilla-ts` ni `@arcgis/create -t vite`) trae la lib `ESNext.Disposable`, así
  que el `using` que anuncia 5.2 no compila sin tocar el `tsconfig`.
- `workers.open()` sin `isESM` carga igual un módulo ESM (y avisa); `esriConfig.workers` deprecado no avisa.

## Verificación

`check-code-blocks`: 39 bloques · 0 con errores · 0 con API deprecada (13 anti-patrón). `smoke` 4/4; estructura,
frontmatter, bilingüe y markdownlint en verde.
