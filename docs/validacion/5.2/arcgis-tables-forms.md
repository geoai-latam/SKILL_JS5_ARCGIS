# `arcgis-tables-forms` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Los hallazgos de 5.1 se sostienen; faltaban los inputs de formulario de 5.2, el
`view` del formulario, las propiedades nuevas de la tabla y los imports por clase. Caso
`tests/runtime/casos/arcgis-tables-forms.ts`: **11/11 en verde**.

## Lo que estaba mal

- Frontmatter, descripción y paquetes en 5.1; "measured on 5.1.27 … 420 rows" en el Inicio Rápido y en pitfalls.
  Medido de nuevo: el servicio público vivo ahora tiene 862 filas (cambio de datos, no del SDK).
- El caso leía `size` justo después de cambiar `definitionExpression` y a veces leía 0: la tabla pasa por 0 mientras
  vuelve a consultar. El caso ahora espera 2 s de valor estable; la skill lo avisa.
- No decía que `form/elements.js` y `form/elements/inputs.js` están deprecados en 5.2 ni que `Input` pasó a
  `InputUnion`.

## Lo que se añadió

- Concepto 1: `view-time-enabled` (por defecto `false`), `layer-id`/`table-id` con `layer-item-id`, capas de
  anotación y dimensiones aceptadas como `layer`.
- Concepto 2: `reference-element`/`view` en `arcgis-feature-form`; `DynamicChoiceInput` con `ExpressionInfo` que
  devuelve `{ choices: [{ name, code }] }`; imports por clase.
- `api-detail`: filas nuevas y sección "Form inputs (5.2)". Ejemplo 4 (DynamicChoiceInput). AGENTS, 5 evals.

## Medido (Chromium, 5.2.12)

- Tabla con capa sin cargar: la carga sola, 12 columnas, 862 filas. Filtro `st = 'CA'`: 3557 → 446 y
  `layer.definitionExpression` sigue `null`.
- `viewTimeEnabled=false`, `layerId`/`tableId` `undefined` por defecto, `view=2d` con `reference-element`.
- Formulario: `form.view=2d`; el `DynamicChoiceInput` se arma como `inputType: "dynamic-choice"` sin dominio.
- Sin cambios respecto de 5.1: relacionados (4 padres, id malo → "Unable to complete operation."), `editingEnabled`
  aceptado en un MapServer, `submit()` sin `applyEdits` no guarda.

## No medido

- `layerId`/`tableId` con un ítem de varias capas, y tablas sobre capas de anotación o dimensiones (no hay ítem
  público a mano).
- Las opciones pintadas del `DynamicChoiceInput`: viven en shadow DOM cerrado (0 controles visibles al caso).
- `viewTimeEnabled = true` con una capa temporal.

## Hallazgo para el inventario

- `size` de `arcgis-feature-table` pasa por 0 mientras re-consulta tras cambiar `definitionExpression`.

## Verificación

`check-code-blocks`: 30 bloques · 0 con errores · 0 con API deprecada (9 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
