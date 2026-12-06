# `arcgis-scene-environment` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseñaba quedó deprecado. Caso
`tests/runtime/casos/arcgis-scene-environment.ts`: **12/12 en verde**.

## Lo que estaba mal

- Nada en el código. Frontmatter, CDN, `@arcgis/map-components@^5.2` en `packages` y los "5.1.27" pasaron a 5.2.12
  tras re-medir (mismos valores).

## Lo que 5.2 añade y se enseña ahora

- `lighting.globalIllumination` (beta), `SceneView.timeZone` / `time-zone` de `arcgis-scene` / `Slide.timeZone`,
  `MeshMaterialMetallicRoughness.unlit` y la Vía Láctea de `starsEnabled` (Concepto 4, puntos 5–6 del árbol, tabla
  "New in 5.2" en `api-detail`, pitfalls 6–7, AGENTS y 6 prompts en evals).

## Medido (5.2.12)

- `globalIllumination`: `false` por defecto en luz de sol y virtual; asignar `true` se conserva.
- `view.timeZone`: por defecto `"system"`; poner `"Asia/Tokyo"` no cambia `lighting.date` (sigue en 17:00Z). Una slide
  con `timeZone: "Europe/Madrid"` la aplica; una sin `timeZone` no la toca; `Slide.createFrom` la guarda.
  `<arcgis-scene time-zone="America/Bogota">` → `el.timeZone` y `view.timeZone` = `America/Bogota`.
- `unlit` a medianoche local sobre Bogotá: caja roja `rgb(104,0,0)` con luz y `rgb(255,0,0)` con `unlit`.
- Re-medido sin cambios: fecha por defecto 2026-03-15T16:56:19Z, tracking hacia Tokio 02:44:53Z, disponibilidad del
  clima, `precipitation` 3 → 1, `qualityProfile` `medium`, etc.

## No medido

- El aspecto de la iluminación global: en una prueba aparte, `takeScreenshot()` con ella encendida no terminó y congeló
  la página ~290 s en SwiftShader (10 s sin ella). No se dejó en el caso para no agotar los 400 s.
- La Vía Láctea, la luz emisiva con clima y que Daylight/ShadowCast sigan usando `utcOffset` (release notes).

## Hallazgos para el inventario

- `MeshMaterialMetallicRoughness.unlit` no tiene etiqueta `@since` en los tipos de 5.2.12.
- `takeScreenshot()` con `globalIllumination` en WebGL por software no termina en un tiempo razonable.

## Verificación

`check-code-blocks`: 39 bloques · 0 con errores · 0 con API deprecada (13 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 250 líneas.
