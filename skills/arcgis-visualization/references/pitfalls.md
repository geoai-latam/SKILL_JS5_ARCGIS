# Extended Pitfalls: Visualization

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured with SDK 5.2.12 by
> reading back the drawn pixels, with `tests/runtime/casos/arcgis-visualization.ts`.

## Pitfall 1: Unique values in a different case than the data

### Anti-pattern

```typescript
new UniqueValueRenderer({ field: "TYPE", uniqueValueInfos: [{ value: "park", symbol }], defaultSymbol });
// the data says "Park"
```

### Correct

```typescript
const { features } = await layer.queryFeatures({ where: "1=1", outFields: ["TYPE"], returnDistinctValues: true, returnGeometry: false });
const values = features.map((f) => f.attributes.TYPE); // copy the values exactly as the service returns them
```

### Impact

Measured: a feature with `"Park"` drew in the default symbol, not in the `"park"` one. The field name, by contrast,
is matched without case: `field: "type"` on a `TYPE` field drew like `field: "TYPE"`.

### Diagnosis

Every feature in the default symbol; compare the values in the renderer with the distinct values in the data.

---

## Pitfall 2: Null values with no defaultSymbol

### Anti-pattern

```typescript
new ClassBreaksRenderer({ field: "pop2000", classBreakInfos }); // some rows are null
```

### Correct

```typescript
new ClassBreaksRenderer({ field: "pop2000", classBreakInfos, defaultSymbol, defaultLabel: "No data" });
```

### Impact

Measured: a null value was not drawn at all without `defaultSymbol`. The legend shows no hint that features are
missing.

### Diagnosis

Holes in a choropleth where the data has no value; add `defaultSymbol` and a `defaultLabel`.

---

## Pitfall 3: Assuming the upper class owns a shared boundary

### Anti-pattern

```typescript
// Expecting 100 to be in "100 and over"
classBreakInfos: [{ minValue: 0, maxValue: 100, label: "under 100" }, { minValue: 100, maxValue: 300, label: "100 and over" }];
```

### Correct

```typescript
classBreakInfos: [{ minValue: 0, maxValue: 100, label: "0 to 100" }, { minValue: 100, maxValue: 300, label: "over 100 to 300" }];
```

### Impact

Measured: a feature with exactly 100 drew in the first class (`maxValue` is inclusive). Labels that say "under 100"
then lie for those features.

### Diagnosis

Boundary values in an unexpected class; label the breaks as the renderer applies them.

## Pitfall 4: An unclosed formatting tag in a label (5.2)

### Anti-pattern

```typescript
layer.labelingInfo = [new LabelClass({ labelExpressionInfo: { expression: "`<CLR red='255' green='0' blue='0'>${$feature.NAME}`" } })];
```

### Correct

```typescript
layer.labelingInfo = [new LabelClass({ labelExpressionInfo: { expression: "`<CLR red='255' green='0' blue='0'>${$feature.NAME}</CLR>`" } })];
```

### Impact

Measured with 5.2.12: the closed tag drew the name in red (213 red pixels). Without `</CLR>` no color was applied and
the label showed the markup itself (1083 dark pixels against 221 for the plain name). No error or warning.

### Diagnosis

Labels that read `<CLR red=…` on the map: a tag is not closed (or is misspelled).

## Pitfall 5: offsetDistance on a plain TextSymbol label (5.2)

### Anti-pattern

```typescript
new LabelClass({ symbol: new TextSymbol({ color: "black" }), labelPlacement: "above-center", offsetDistance: 40 });
```

### Correct

```typescript
// offsetDistance is the length of a callout: give the label a CIM text symbol with a callout (arcgis-cim-symbols)
new LabelClass({ symbol: cimTextSymbolWithCallout, labelPlacement: "above-right", offsetDistance: 40 });
```

### Impact

Measured with 5.2.12: with a `TextSymbol`, `offsetDistance` 0, 20 and 40 drew the text at the same spot (centered 15 px
above the point; `center-right` stayed 35 px right). With a `CIMSimpleLineCallout`, 40 moved the text from (30, −14)
to (83, −67) px. The SDK source only passes `offsetDistance` to the labeler when the symbol has a callout.

### Diagnosis

The property reads back the value you set and nothing moves: check that the label symbol is a `CIMSymbol` with a
`callout`. To nudge a plain label, use `TextSymbol.xoffset`/`yoffset`.

## Pitfall 6: LineSymbol3DLayer.size taken as meters (5.2)

### Anti-pattern

```typescript
// a 100 m wide corridor... drawn as a 100-point line
const symbol = new LineSymbol3D({ symbolLayers: [{ type: "line", size: 100, material: { color: "red" } }] });
```

### Correct

```typescript
import LineSymbol3D from "@arcgis/core/symbols/LineSymbol3D.js";

const symbol = new LineSymbol3D({
  worldSized: true, // size in meters (5.2)
  symbolLayers: [{ type: "line", size: 100, material: { color: "red" }, pattern: { type: "template", dashTemplate: [4, 4] } }],
});
```

### Impact

Measured with 5.2.12 from straight above: without `worldSized` the line was 132 px wide at 3 km and at 6 km (screen
size); with it, 12 px at 3 km and 5 px at 6 km (it shrinks with distance, like the ground). `dashTemplate: [4, 4]` gave 5
dashes in the view; the solid line gave 1.

### Diagnosis

A line that keeps the same pixel width as you zoom is in points. `PathSymbol3DLayer` is always in meters and ignores
`worldSized`.

