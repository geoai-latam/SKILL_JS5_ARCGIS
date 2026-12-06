# `arcgis-feature-effects` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseñaba quedó deprecado. Caso `tests/runtime/casos/arcgis-feature-effects.ts`:
**11/11 en verde**.

## Lo que estaba mal

- Nada en el código. "Measured with 5.1.27" y "per the 5.1 docs" pasaron a 5.2.12 / 5.2 tras re-medir (mismos
  valores).

## Lo que 5.2 añade y se enseña ahora

- `layerView.highlight(new FeatureFilter({ where }))`: resalta todo lo que cumple el filtro, también lo que se carga
  después (solo 2D). Concepto 4, punto 4 del árbol, sección en `api-detail`, ejemplo 4 (con `HighlightOptions`
  nombradas), AGENTS y 4 prompts en evals.

## Medido (5.2.12)

- `highlight(FeatureFilter "POP > 1000000")`: el cuadrado que cumple pasa de 160 a 1804 píxeles distintos del fondo;
  el otro de 80 a 119 (borde del halo vecino). `remove()` vuelve a 160/80.
- `where` con un campo inexistente: no lanza y no resalta nada.
- En un `SceneView` la misma llamada no lanza (los tipos 3D no aceptan `FeatureFilter`; hizo falta un cast).
- Re-medido sin cambios: `grayscale(100%)` → `rgb(54,54,54)`; excluido con `opacity(40%)` → `rgb(255,153,153)`;
  `blur(2)` sin unidad → aviso `Invalid Effect`; `opacity(0%)` sigue en el hitTest (OBJECTID 2); `layerView.filter`
  deja 1; efecto en SceneView no lanza; grayscale sobre clusters se aplica.

## No medido

- El resultado visual de `highlight(FeatureFilter)` en 3D.
- Las `HighlightOptions` con nombre del ejemplo 4 (se midió con las opciones por defecto).

## Hallazgos para el inventario

- `highlight(FeatureFilter)` en un `SceneView` no lanza ni avisa, aunque la documentación diga "solo 2D".

## Verificación

`check-code-blocks`: 36 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 215 líneas.
