# Examples: Visualization

## Example 1: UniqueValueRenderer (categories)

**Use case:** color parcels by land-use type.

```typescript
import UniqueValueRenderer from "@arcgis/core/renderers/UniqueValueRenderer.js";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol.js";

layer.renderer = new UniqueValueRenderer({
  field: "TYPE",
  uniqueValueInfos: [
    { value: "residential", symbol: new SimpleFillSymbol({ color: "blue" }) },
    { value: "commercial", symbol: new SimpleFillSymbol({ color: "red" }) },
  ],
  defaultSymbol: new SimpleFillSymbol({ color: "gray" }),
});
```

**Notes:**

- `defaultSymbol` styles values not in the list.
- Categories produce a clean, legible legend.

---

## Example 2: ClassBreaksRenderer (numeric ranges)

**Use case:** size cities by population.

```typescript
import ClassBreaksRenderer from "@arcgis/core/renderers/ClassBreaksRenderer.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";

layer.renderer = new ClassBreaksRenderer({
  field: "POP",
  classBreakInfos: [
    { minValue: 0, maxValue: 1000, symbol: new SimpleMarkerSymbol({ color: "yellow", size: 6 }) },
    { minValue: 1000, maxValue: 1000000, symbol: new SimpleMarkerSymbol({ color: "red", size: 16 }) },
  ],
  defaultSymbol: new SimpleMarkerSymbol({ color: "gray", size: 4 }),
});
```

**Notes:**

- Keep `minValue`/`maxValue` contiguous; a value equal to a shared boundary (1000) goes to the lower class.
- Without `defaultSymbol`, values above 1,000,000 or null are not drawn at all.

---

## Example 3: Visual variables (continuous)

**Use case:** smoothly vary color and size by a numeric field.

```typescript
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import ColorVariable from "@arcgis/core/renderers/visualVariables/ColorVariable.js";

layer.renderer = new SimpleRenderer({
  symbol: new SimpleMarkerSymbol({ color: "gray" }),
  visualVariables: [
    new ColorVariable({ field: "POP", stops: [
      { value: 0, color: "white" },
      { value: 100000, color: "red" },
    ] }),
  ],
});
```

**Notes:**

- Visual variables interpolate between stops; their order in the array does not matter.
- Combine color + size for two-variable maps.

---

## Example 4: Mixed-format labels (5.2, 2D)

**Use case:** the city name in red and the population in bold, in one label.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import LabelClass from "@arcgis/core/layers/support/LabelClass.js";
import TextSymbol from "@arcgis/core/symbols/TextSymbol.js";

const cities = new FeatureLayer({
  url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0",
  outFields: ["areaname", "pop2000"],
  labelingInfo: [
    new LabelClass({
      symbol: new TextSymbol({ color: "black", font: { size: 11, family: "Arial" } }),
      labelPlacement: "above-center",
      labelExpressionInfo: {
        expression: "`<CLR red='200' green='0' blue='0'>${$feature.areaname}</CLR> <BOL>${Text($feature.pop2000, '#,###')}</BOL>`",
      },
    }),
  ],
});
```

**Notes:**

- Close every tag; an unclosed one prints the markup (measured).
- Tags are for 2D labels. `offsetDistance` does nothing here: it only applies with a CIM callout.

---

## Example 5: A world-sized, dashed 3D line (5.2)

**Use case:** a 20 m wide road marking that keeps its real width as the camera moves.

```typescript
import Graphic from "@arcgis/core/Graphic.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import LineSymbol3D from "@arcgis/core/symbols/LineSymbol3D.js";

const road = new Graphic({
  geometry: new Polyline({ paths: [[[-74.08, 4.55], [-74.08, 4.65]]], spatialReference: { wkid: 4326 } }),
  symbol: new LineSymbol3D({
    worldSized: true, // size in meters, not points
    symbolLayers: [{
      type: "line",
      size: 20,
      material: { color: "#ffcc00" },
      pattern: { type: "template", dashTemplate: [4, 4] }, // dash, gap, in line widths
    }],
  }),
});
```

**Notes:**

- Measured with 5.2.12: `worldSized: true` made a `size: 100` line 12 px wide at 3 km and 5 px at 6 km; without it,
  132 px at both.
