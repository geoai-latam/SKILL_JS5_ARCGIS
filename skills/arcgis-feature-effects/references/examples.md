# Examples: Feature Effects

## Example 1: Layer-wide bloom

**Use case:** make a glowing nightlife layer pop.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://.../FeatureServer/0" });
layer.effect = "bloom(1.8, 0.6px, 0.1)";
```

**Notes:**

- Chain effects with spaces, e.g. `"bloom(...) brightness(1.1)"`.
- Use units (`px`, `%`) on every value.

---

## Example 2: Emphasize a subset with featureEffect

**Use case:** highlight large cities, dim the rest.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import FeatureEffect from "@arcgis/core/layers/support/FeatureEffect.js";
import FeatureFilter from "@arcgis/core/layers/support/FeatureFilter.js";

const layer = new FeatureLayer({ url: "https://.../FeatureServer/0" });
layer.featureEffect = new FeatureEffect({
  filter: new FeatureFilter({ where: "POP > 1000000" }),
  includedEffect: "bloom(2, 1px, 0)",
  excludedEffect: "grayscale(100%) opacity(40%)",
});
```

**Notes:**

- Matched features glow; the rest fade.
- Swap the `where` at runtime to refocus.

---

## Example 3: Spatial focus with a geometry filter

**Use case:** emphasize features inside a drawn area.

```typescript
import FeatureEffect from "@arcgis/core/layers/support/FeatureEffect.js";
import FeatureFilter from "@arcgis/core/layers/support/FeatureFilter.js";

layer.featureEffect = new FeatureEffect({
  filter: new FeatureFilter({ geometry: areaPolygon, spatialRelationship: "intersects" }),
  excludedEffect: "opacity(20%)",
});
```

**Notes:**

- Drive the geometry from a Sketch interaction.
- `featureEffect` is visual only — combine with queries to act on the subset.

---

## Example 4: Highlight by query with a FeatureFilter (5.2, 2D)

**Use case:** halo every city over a million inhabitants without querying the objectIds first.

```typescript
import FeatureFilter from "@arcgis/core/layers/support/FeatureFilter.js";
import HighlightOptions from "@arcgis/core/views/support/HighlightOptions.js";

const layerView = await view.whenLayerView(layer); // view: a MapView
view.highlights.push(new HighlightOptions({ name: "big", color: "orange", haloOpacity: 0.9, fillOpacity: 0.2 }));
let handle = layerView.highlight(new FeatureFilter({ where: "POP > 1000000" }), { name: "big" });

// change the query: remove the previous handle first
handle.remove();
handle = layerView.highlight(new FeatureFilter({ where: "POP > 5000000" }), { name: "big" });
```

**Notes:**

- Measured with 5.2.12 (default options): the matching square went from 160 to 1804 highlighted pixels;
  `remove()` restored 160. A `where` on a field that does not exist does not throw and highlights nothing.
- 2D only per the docs. The named options (`"big"`) were not measured here.
