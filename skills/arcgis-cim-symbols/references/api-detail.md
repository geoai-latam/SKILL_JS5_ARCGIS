# API Reference: CIM Symbols

## Table of Contents

- [CIMSymbol](#cimsymbol)
- [CIM structure](#cim-structure)
- [Common symbol layers](#common-symbol-layers)
- [Primitive overrides](#primitive-overrides)
- [Utilities](#utilities)

---

## CIMSymbol

`@arcgis/core/symbols/CIMSymbol.js`

| Property | Type | Description |
|---|---|---|
| `data` | `CIMSymbolReference` | The CIM JSON payload (types in `@arcgis/core/symbols/cim/types.js`) |

---

## CIM structure

```text
CIMSymbolReference              (primitiveOverrides live here)
└── symbol: CIMPointSymbol | CIMLineSymbol | CIMPolygonSymbol
    └── symbolLayers: CIMSymbolLayer[]   ([0] draws on top)
```

| Symbol type | Used for |
|---|---|
| `CIMPointSymbol` | Points / markers |
| `CIMLineSymbol` | Lines |
| `CIMPolygonSymbol` | Polygon fills/outlines |

---

## Common symbol layers

| Layer type | Purpose | Key fields |
|---|---|---|
| `CIMVectorMarker` | Custom marker geometry | `size` (points), `frame`, `markerGraphics`, `markerPlacement` |
| `CIMPictureMarker` | Image marker | `url`, `size` |
| `CIMSolidFill` | Polygon fill | `enable`, `color` (RGBA, alpha 0–255) |
| `CIMSolidStroke` | Line/outline | `enable`, `width` (points), `color` |
| `CIMMarkerGraphic` | A graphic inside a vector marker | `geometry` (frame units), `symbol` |

`enable` is required by the typings; at runtime an omitted `enable` still draws and only
`enable: false` hides the layer (measured).

---

## Primitive overrides

| Field | Value |
|---|---|
| `type` | `"CIMPrimitiveOverride"` |
| `primitiveName` | The `primitiveName` set on a symbol layer |
| `propertyName` | Proper case: `"Size"`, `"Color"`, `"TextString"`… |
| `valueExpressionInfo` | `{ type: "CIMExpressionInfo", title, expression, returnType: "Default" }` |

---

## Utilities

| Module | Functions |
|---|---|
| `symbols/support/cimSymbolUtils.js` | `getCIMSymbolSize`, `scaleCIMSymbolTo`, `getCIMSymbolColor`, `applyCIMSymbolColor`, `getCIMSymbolRotation`, `applyCIMSymbolRotation` |
| `symbols/support/symbolUtils.js` | `renderPreviewHTML(symbol)` |

`CIMSymbolAnimationMoveAlongLine` (on a `CIMVectorMarker` inside a `CIMLineSymbol`,
`movementType: "Distance" | "Speed"`) and `CIMMarkerPlacementAtMeasuredUnits` arrived in 5.1 as beta and are out of
beta in 5.2 (2D). In the 5.2.12 typings the `CIMSymbolAnimation` union type still does not list `MoveAlongLine`, so a
typed object needs a cast.

---

## New in 5.2 (2D)

| Property / type | Where | Notes |
|---|---|---|
| `haloSize` (points) + `haloSymbol` (`CIMPolygonSymbol`) | `CIMPointSymbol` | Both needed; `haloSize` alone draws nothing (measured) |
| `CIMGeometricEffectCircularSector` (`startAngle`, `endAngle`, `radius`) | `effects` of the fill layer of a `markerGraphic` (point geometry) of a `CIMVectorMarker` | Angles counter-clockwise from east; 0–360 draws nothing (measured) |
| `CIMBalloonCallout`, `CIMPointSymbolCallout`, `CIMSimpleLineCallout`, `CIMBackgroundCallout` | `CIMTextSymbol.callout` of a label symbol | Typed as base `CIMCallout`: declare the callout with its own type |
| `LabelClass.offsetDistance` | Label class | Only applies when the text symbol has a callout (measured) |
