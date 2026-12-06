# Examples: Knowledge Graphs

## Example 1: Connect and inspect the data model

**Use case:** list entity types and find each type's geometry property.

```typescript
import * as knowledgeGraphService from "@arcgis/core/rest/knowledgeGraphService.js";

const graph = await knowledgeGraphService.fetchKnowledgeGraph("https://.../KnowledgeGraphServer");
for (const t of graph.dataModel.entityTypes) {
  const shape = t.properties.find((p) => p.fieldType === "esriFieldTypeGeometry");
  console.log(t.name, shape ? `geometry in "${shape.name}"` : "no geometry");
}
console.log("max records per executeQuery:", graph.serviceDefinition.maxRecordCount);
```

**Notes:**

- Secured services need auth set up first; otherwise the call waits on the sign-in dialog.

---

## Example 2: Streaming query with bind parameters

**Use case:** suppliers inside an area, read as they arrive.

```typescript
import * as knowledgeGraphService from "@arcgis/core/rest/knowledgeGraphService.js";
import GraphQueryStreaming from "@arcgis/core/rest/knowledgeGraph/GraphQueryStreaming.js";
import Entity from "@arcgis/core/rest/knowledgeGraph/Entity.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";

const zone = new Polygon({ rings: [[[-75, 4], [-73, 4], [-73, 5], [-75, 5], [-75, 4]]], spatialReference: { wkid: 4326 } });
const result = await knowledgeGraphService.executeQueryStreaming(graph, new GraphQueryStreaming({
  openCypherQuery: "MATCH (s:Supplier) WHERE esri.graph.ST_Intersects($zone, s.shape) RETURN s",
  bindParameters: { zone },
}));
const suppliers: Entity[] = [];
const reader = result.resultRowsStream.getReader();
for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
  for (const row of chunk.value) suppliers.push(row[0] as Entity);
}
```

**Notes:**

- No `LIMIT` needed to get past `maxRecordCount`, but keep one while exploring.
- Pass `{ signal }` as the third argument to cancel.

---

## Example 3: Plot entities with geometry

**Use case:** show the suppliers from Example 2 on the map.

```typescript
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import Graphic from "@arcgis/core/Graphic.js";

const layer = new GraphicsLayer();
for (const e of suppliers) {
  const geometry = e.properties.shape; // the name comes from the data model (Example 1)
  if (geometry) layer.add(new Graphic({ geometry, attributes: { id: e.id, name: e.properties.Name } }));
}
view.map?.add(layer);
```

**Notes:**

- For the whole graph with per-type symbology, prefer `KnowledgeGraphLayer` scoped with `inclusionModeDefinition`.

---

## Example 4: Focus region on a link chart (5.2)

**Use case:** let keyboard users pick nodes in an area of the link chart.

```html
<arcgis-link-chart focus-region-visible focus-region-shortcut-enabled></arcgis-link-chart>
```

```typescript
import "@arcgis/map-components/components/arcgis-link-chart";

const linkChartEl = document.querySelector("arcgis-link-chart")!;
linkChartEl.addEventListener("arcgisViewFocusRegionSelect", async (event) => {
  event.detail.preventDefault(); // skip the default popup
  const region = linkChartEl.focusRegion;
  if (!region) return;
  const generator = await linkChartEl.fetchPopupFeatures(region);
  let count = 0;
  for await (const _graphic of generator) count++; // one Graphic per feature in the region
  console.log(count);
});
```

**Notes:**

- The focus region shows only with `focus-region-visible` or the shortcut; `focusRegion` is `null` otherwise
  (measured).
- Follows the 5.2 reference example; not run against a graph (all public graphs need a token).
