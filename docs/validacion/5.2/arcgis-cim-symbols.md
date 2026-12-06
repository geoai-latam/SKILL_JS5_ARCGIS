# `arcgis-cim-symbols` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseñaba quedó deprecado. Caso `tests/runtime/casos/arcgis-cim-symbols.ts`:
**19/19 en verde**.

## Lo que estaba mal

- `api-detail` decía que `CIMSymbolAnimationMoveAlongLine` era beta: en 5.2 salió de beta (2D).
- Frontmatter, CDN y los "Measured with 5.1.27" pasaron a 5.2.12 tras re-medir (mismos valores en las quince pruebas).

## Lo que 5.2 añade y se enseña ahora

- Halos en símbolos de punto (`haloSize` + `haloSymbol`), `CIMGeometricEffectCircularSector` y callouts en etiquetas
  2D (`CIMBalloonCallout`, `CIMSimpleLineCallout`, …) con `LabelClass.offsetDistance` (Concepto 5).
- Tabla "New in 5.2" en `api-detail`, pitfalls 6 (sector 0–360°) y 7 (halo sin símbolo), ejemplo 5, AGENTS y 5 prompts
  en evals.

## Medido (5.2.12)

- `haloSize: 4` + `haloSymbol` azul: 796 píxeles azules
  (798 en la corrida final); `haloSize` sin `haloSymbol`: nada, sin error.
- Sector en el `CIMSolidFill` de un `markerGraphic` punto (`size: 40`, frame 16): 0–90° radio 20 → 3332 px; radio 40 →
  13230 px; **0–360° → 0 px**. El mismo efecto en el `CIMVectorMarker` se ignora (2809 px, el cuadrado normal).
- Etiqueta con `CIMBalloonCallout`: 640 píxeles de fondo.
- `offsetDistance: 40` con `CIMSimpleLineCallout`: el texto pasa de (30, −14) a (83, −67) px y la línea guía pinta
  180 px verdes (19 con 0). Sin callout el texto no se mueve.

## No medido

- La animación a lo largo de una línea (necesita varios cuadros; solo se verificó en los tipos).

## Hallazgos para el inventario

- La unión `CIMSymbolAnimation` de 5.2.12 todavía no incluye `MoveAlongLine` (hace falta un cast).
- `CIMTextSymbol.callout` está tipado como el `CIMCallout` base: un literal de `CIMBalloonCallout` en línea da error
  de propiedad excedente; hay que declararlo con su tipo.
- `CircularSector` de 0 a 360° no dibuja nada.

## Verificación

`check-code-blocks`: 41 bloques · 0 con errores · 0 con API deprecada (13 anti-patrón). `smoke` 1/1; estructura,
frontmatter, bilingüe y markdownlint en verde. SKILL.md 268 líneas.
