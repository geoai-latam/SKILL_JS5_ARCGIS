# `arcgis-arcade` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseñaba cambió en 5.2 (los 10 valores medidos en 5.1 dan igual);
faltaban las etiquetas de formato en labels y el profile `form-dynamic-choice`. Caso
`tests/runtime/casos/arcgis-arcade.ts`: **18/18 en verde** (10 de antes + 8 de 5.2).

## Lo que estaba mal

- Frontmatter, descripción y paquetes en 5.1; "measured with SDK 5.1.27" en el Concepto 2, pitfalls y ejemplos
  (ahora 5.2.12, con los mismos valores).
- La lista de profiles no tenía `form-dynamic-choice` (nuevo en el tipo `ProfileName` de 5.2).

## Lo que se añadió

- Concepto 4: etiquetas de formato de ArcGIS Pro (`<BOL>`, `<ITA>`, `<UND>`, `<CLR>`, `<FNT>`) devueltas por una
  expresión de label, con ejemplo de estilos mezclados.
- Profile `form-dynamic-choice` y sus variables (para `DynamicChoiceInput`), en SKILL y `api-detail`.
- Nota sobre la versión del lenguaje (`GetEnvironment().version`). AGENTS, 5 evals.

## Medido (Chromium, 5.2.12)

- Sin cambios respecto de 5.1: "12 k"; `$feature.pop` lee `POP` (7); división por cero → `Infinity`; sin `$feature`
  no compila; FeatureSet con `execute()` → "Cannot execute the script in synchronous mode"; `Area` sin geometría 0,
  con 1 km² 1000000; campo no pedido 0, pedido 1211.537; planar/geodésica factor 2.42.
- `GetEnvironment()`: `version = "1.36"`, engine `web` `5.2`. La constante del bundle es `1.36` también en 5.1.27:
  **no es 1.39**.
- El executor del profile `labeling` devuelve las etiquetas tal cual (`<BOL>Bogota</BOL>`); quien las interpreta es el
  renderizado de labels.
- Label 2D pintado (14 px): plano 105 px de ancho / 494 píxeles oscuros; `<BOL>` 112 px / 673; `<CLR>` rojo 475
  píxeles rojos; mixto (solo "Norte" en rojo y negrita) 276 rojos de 541; `[BOL]` como texto literal 201 px. Las
  etiquetas se interpretan.
- `form-dynamic-choice`: `$feature`, `$originalFeature`, `$layer`, `$featureSet`, `$datastore`, `$map`,
  `$editContext`; devolver `{ choices: [...] }` compila y ejecuta.

## No medido

- Si 5.1.27 ya interpretaba las etiquetas de formato (el caso solo corre contra 5.2.12).
- Etiquetas de formato en labels 3D y `<FNT>` con fuentes que no traen negrita.

## Hallazgo para el inventario

- El motor de 5.2.12 sigue reportando Arcade `1.36`; quien dependa de "1.39" para activar funciones se equivoca.

## Verificación

`check-code-blocks`: 30 bloques · 0 con errores · 0 con API deprecada (8 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde.
