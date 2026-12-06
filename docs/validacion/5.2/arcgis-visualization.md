# `arcgis-visualization` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseñaba quedó deprecado o eliminado en 5.2. Caso
`tests/runtime/casos/arcgis-visualization.ts`: **11/11 en verde**.

## Lo que estaba mal

- Nada en el código. Frontmatter, CDN y los "Measured with 5.1.27" pasaron a 5.2.12 tras re-medir (mismos valores en
  las seis pruebas de renderers).

## Lo que 5.2 añade y se enseña ahora

- Etiquetas con formato mixto (`<CLR>`, `<BOL>`, …) en `labelExpressionInfo` (Concepto 4, beta según el release).
- `LabelClass.offsetDistance` (con la aclaración de que solo actúa con callout CIM).
- `LineSymbol3D` con `worldSized` y `pattern: { type: "template", dashTemplate }` (`LineTemplatePattern3D`)
  (Concepto 5).
- Árbol de decisión (puntos 4–5 y 7 en AGENTS), `api-detail` (Labels, 3D line symbols), pitfalls 4–6, ejemplos 4–5,
  5 prompts nuevos en evals (EN+ES).

## Medido (5.2.12)

- `<CLR red='255'>…</CLR> <BOL>…</BOL>`: 213 píxeles rojos. Un `<CLR>` sin cerrar: 0 rojos y 1083 oscuros (imprime el
  marcado) frente a 221 del texto plano.
- `offsetDistance` con `TextSymbol` (sin callout): sin efecto (above-center −15 px con 0 y con 40; center-right
  x = 35); por defecto 0; `fromJSON` 30 → 30. En el código del SDK (`labelOffsetDistance: callout ? offsetDistance : 0`)
  solo se usa si el símbolo tiene callout.
- `LineSymbol3D` `size: 100`: `worldSized: false` 132 px a 3 km y a 6 km; `true` 12 px y 5 px. Por defecto `false`.
- `dashTemplate: [4, 4]`: 5 guiones en pantalla frente a 1 trazo continuo.
- Las seis pruebas de 5.1 (unique value, class breaks, visual variables, heatmap, etc.) dieron los mismos valores.

## No medido

- Etiquetas con formato en 3D y en `TextSymbol3DLayer`.
- La rediseñada Legend / `LegendModel` (fuera del alcance de la skill; la cubre `arcgis-widgets-ui`).

## Hallazgos para el inventario

- `LabelClass.offsetDistance` no hace nada sin callout CIM; la referencia no lo dice.

## Verificación

`check-code-blocks`: 39 bloques · 0 con errores · 0 con API deprecada (12 anti-patrón). `smoke` 4/4; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 252 líneas.
