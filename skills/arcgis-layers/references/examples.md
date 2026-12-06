# Examples: Layers

## Example 1: FeatureLayer query with pagination

**Use case:** the ten most populous cities, sorted.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://.../Cities/FeatureServer/0", outFields: ["NAME", "POP"] });
const query = layer.createQuery();
query.where = `(${query.where}) AND POP > 1000000`; // keeps any definitionExpression
query.outFields = ["NAME", "POP"];
query.orderByFields = ["POP DESC"];
query.returnGeometry = true;
query.num = 10;
const { features } = await layer.queryFeatures(query);
```

**Notes:**

- `num`/`start` page the results; combine with `orderByFields` for stable paging.
- `createQuery()` already sets `returnGeometry = true`; a `new Query()` does not.

---

## Example 2: GeoJSONLayer with a popup

**Use case:** display live earthquakes from a GeoJSON feed.

```typescript
import GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";

const layer = new GeoJSONLayer({
  url: "https://example.com/earthquakes.geojson",
  popupTemplate: { title: "{place}", content: "Magnitude {mag}" },
});
map.add(layer);
```

**Notes:**

- Field names in the popup come straight from the GeoJSON properties.
- The layer infers geometry type from the feed.

---

## Example 3: GraphicsLayer with a client graphic

**Use case:** drop a marker the user clicked.

```typescript
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";

const layer = new GraphicsLayer();
layer.add(new Graphic({
  geometry: new Point({ longitude: -74.08, latitude: 4.6 }),
  symbol: new SimpleMarkerSymbol({ color: "red", size: 10 }),
}));
```

**Notes:**

- `GraphicsLayer` is client-side; no service required.
- Use it for sketches, highlights, and temporary markers.

---

## Example 4: Nearest features first (5.2)

**Use case:** the five closest trees to a clicked point, with their distance.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import OutDistance from "@arcgis/core/rest/support/OutDistance.js";
import type Point from "@arcgis/core/geometry/Point.js";

const trees = new FeatureLayer({
  url: "https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Landscape_Trees/FeatureServer/0",
});

export async function nearest(point: Point) {
  await trees.load();
  if (!trees.capabilities?.query.supportsOutDistance) return null; // older servers ignore outDistance silently
  const q = trees.createQuery();
  q.geometry = point;
  q.distance = 200;
  q.units = "meters";
  q.num = 5;
  q.outFields = ["Tree_ID"];
  q.outDistance = new OutDistance({ returnDistance: true, order: "ascending", outDistanceUnit: "meters" });
  const { features } = await trees.queryFeatures(q);
  return features.map((f) => ({ id: f.attributes.Tree_ID as number, planarMeters: f.distance }));
}
```

**Notes:**

- Measured with 5.2.12 on this Web Mercator service: the distances were 1.231 × the geodesic ones at 35.6° N.
  Good for ranking; for a real length use a geodesic computation.
- On a WGS84 service drop `outDistanceUnit` (it is rejected) and expect degrees.

---

## Example 5: Override timeInfo at runtime and compute its extent (5.2)

**Use case:** animate a layer by a date field the service did not mark as time.

```typescript
import type GeoJSONLayer from "@arcgis/core/layers/GeoJSONLayer.js";
import TimeExtent from "@arcgis/core/time/TimeExtent.js";

export async function useDateField(layer: GeoJSONLayer, field: string) {
  await layer.load();
  layer.timeInfo = { startField: field } as typeof layer.timeInfo; // allowed after load since 5.2
  const q = layer.createQuery();
  q.outStatistics = [
    { statisticType: "min", onStatisticField: field, outStatisticFieldName: "t0" },
    { statisticType: "max", onStatisticField: field, outStatisticFieldName: "t1" },
  ] as typeof q.outStatistics;
  const a = (await layer.queryFeatures(q)).features[0].attributes;
  layer.timeInfo!.fullTimeExtent = new TimeExtent({ start: new Date(a.t0), end: new Date(a.t1) });
}
```

**Notes:**

- Measured: without the last step `fullTimeExtent` stays `null`, and `getTimeExtentFromLayers([layer])` returned
  `start: null, end: null` for this GeoJSONLayer.
