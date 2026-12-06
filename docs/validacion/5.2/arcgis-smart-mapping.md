# `arcgis-smart-mapping` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Caso `tests/runtime/casos/arcgis-smart-mapping.ts`: **16/16 en verde**.

## Lo que estaba mal

- Los view models de sliders (`ColorSliderViewModel` y compañía) están deprecados en 5.2 (los widgets ya lo estaban
  desde 5.0): la skill ahora enseña los componentes `arcgis-slider-*-legacy` y su `updateFromRendererResult()`.
- Frontmatter, CDN, `@arcgis/map-components@^5.2` en `packages` y los "Measured with 5.1.27" pasaron a 5.2.12.

## Lo que 5.2 añade y se enseña ahora

- Estadísticas y renderers sobre series de tiempo: `dataSeriesInfos` en la capa, `summaryStatisticsForTimeSeries` y
  `histogramForTimeSeries` (`timeSeriesName`, `timeSeriesCalculationName`) y `dataSeriesName` +
  `dataSeriesCalculationName` en los creators.
- Pitfalls 6–8 (nombre del cálculo frente a su tipo, la vista obligatoria, `type` de solo lectura), `api-detail`,
  AGENTS y 5 prompts nuevos en evals.

## Medido (5.2.12)

- Capa de 3 features con `v2020..v2022` = [10,20,30], [100,50,0], [5,5,5] y `calculationMethods:
  [{ name: "cff", type: "change-from-first" }]`:
  - `summaryStatisticsForTimeSeries` crudo: min 0, max 100, avg 25, n 9; con `timeSeriesCalculationName: "cff"`:
    min −100, max 20, avg −20, n 6. `summaryStatistics` sobre un solo campo (`v2022`): n 3.
  - pasar el tipo (`"change-from-first"`) como nombre lanza "calculation name 'change-from-first' is not valid"; un
    `timeSeriesName` inexistente lanza "'timeSeriesName' is not valid".
  - `histogramForTimeSeries` con `numBins: 5`: 5, 2, 1, 0, 1 (suma 9).
  - `createContinuousRenderer` con `dataSeriesName` y sin `view` lanza "View is required when 'valueExpression' is
    specified"; con vista, mismas estadísticas que `cff`. `authoringInfo.dataSeriesName/CalculationName` quedan en
    `null`; los nombres están en `authoringInfo.visualVariables[0]`. `valueExpression` de 904 caracteres.
  - `type: "time-series-fields"` dentro de `dataSeriesInfos`: 1 error de consola "[Accessor] cannot assign to
    read-only property 'type'" y TS2353 en código tipado.
- `arcgis-slider-color-legacy.updateFromRendererResult()`: min 8035, max 8008278, 5 stops.
- Las once pruebas de 5.1 dieron los mismos valores (3553 de 3557 ciudades en la primera clase de intervalos iguales,
  10 categorías, stops inventados en un campo de texto, …).

## No medido

- El aspecto visual de los componentes slider (solo su estado tras `updateFromRendererResult`).

## Hallazgos para el inventario

- El ejemplo de la referencia pone `type` en `dataSeriesInfos`, que es de solo lectura (error en consola y TS2353).
- Los creators no llenan `authoringInfo.dataSeriesName`/`dataSeriesCalculationName`; los guardan solo en
  `authoringInfo.visualVariables[0]`.

## Verificación

`check-code-blocks`: 43 bloques · 0 con errores · 0 con API deprecada (14 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 263 líneas.
