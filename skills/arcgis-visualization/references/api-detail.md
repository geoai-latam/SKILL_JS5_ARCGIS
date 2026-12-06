# API Reference: Visualization

## Table of Contents

- [Renderers](#renderers)
- [Visual variables](#visual-variables)
- [Labels (5.2 additions)](#labels-52-additions)
- [3D line symbols (5.2 additions)](#3d-line-symbols-52-additions)

---

## Renderers

| Class | Module | Key properties |
|---|---|---|
| `SimpleRenderer` | `renderers/SimpleRenderer.js` | `symbol`, `visualVariables` |
| `UniqueValueRenderer` | `renderers/UniqueValueRenderer.js` | `field`, `uniqueValueInfos`, `defaultSymbol` |
| `ClassBreaksRenderer` | `renderers/ClassBreaksRenderer.js` | `field`, `classBreakInfos`, `defaultSymbol` |
| `HeatmapRenderer` | `renderers/HeatmapRenderer.js` | `field?`, `colorStops`, `radius`, `maxDensity` |
| `DotDensityRenderer` | `renderers/DotDensityRenderer.js` | `dotValue`, `attributes` |

`uniqueValueInfos`: `{ value: string | number, symbol }[]`; values are matched case-sensitively, the `field` name is not.
`classBreakInfos`: `{ minValue, maxValue, symbol }[]` (keep contiguous; `maxValue` is inclusive).
Without `defaultSymbol`, features with no matching class or a null value are not drawn.

---

## Visual variables

`renderer.visualVariables` is an array of:

| Class | Module | Maps a field to |
|---|---|---|
| `ColorVariable` | `renderers/visualVariables/ColorVariable.js` | color via `stops` |
| `SizeVariable` | `renderers/visualVariables/SizeVariable.js` | size via `stops` |
| `OpacityVariable` | `renderers/visualVariables/OpacityVariable.js` | opacity |
| `RotationVariable` | `renderers/visualVariables/RotationVariable.js` | rotation |

`stops`: `{ value: number, color | size | opacity }[]`.

---

## Labels (5.2 additions)

| API | Notes |
|---|---|
| Formatting tags in the label text | `<CLR red green blue>`, `<BOL>`, `<ITA>`, `<UND>`, `<FNT name size>`; 2D `FeatureLayer`/`MapImageLayer` labels with Arcade; the font family must support the style. Close every tag. |
| `LabelClass.offsetDistance` | `number`, default `0`, in points. Only used when the label symbol is a `CIMSymbol` whose `CIMTextSymbol` has a `callout`; ignored otherwise (measured). |

---

## 3D line symbols (5.2 additions)

| API | Module | Notes |
|---|---|---|
| `LineSymbol3D.worldSized` | `symbols/LineSymbol3D.js` | `boolean`, default `false`. `true`: `LineSymbol3DLayer.size` in meters. `PathSymbol3DLayer` is always in meters. |
| `LineTemplatePattern3D` | `symbols/patterns/LineTemplatePattern3D.js` | `type: "template"`, `dashTemplate: number[]` (dash, gap, … in line widths; odd lengths repeat). Set as `LineSymbol3DLayer.pattern`. |
