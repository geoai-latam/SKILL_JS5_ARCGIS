# Examples: Widgets & UI

## Example 1: Legend nested in the map

**Use case:** show a legend bound automatically.

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11">
  <arcgis-legend slot="bottom-left"></arcgis-legend>
</arcgis-map>
```

**Notes:**

- Nesting inside `<arcgis-map>` binds the component.
- The legend follows the current layers and renderers. `arcgis/*` basemaps need an API key; `osm` does not.

---

## Example 2: Search bound via reference-element

**Use case:** a search box outside the map element.

```html
<arcgis-search reference-element="#myMap"></arcgis-search>
<arcgis-map id="myMap" basemap="osm" center="-74.08,4.6" zoom="6"></arcgis-map>
```

**Notes:**

- Use `reference-element` when the component is not nested, with the map's exact id.
- Outside the map it sits where it is in the page; `slot` only applies inside the map.

---

## Example 3: Layer list + basemap gallery in Expands

**Use case:** collapse secondary UI to save space.

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="6">
  <arcgis-expand slot="top-left" group="ui" mode="drawer" modal-disabled>
    <arcgis-layer-list></arcgis-layer-list>
  </arcgis-expand>
  <arcgis-expand slot="top-left" group="ui">
    <arcgis-basemap-gallery></arcgis-basemap-gallery>
  </arcgis-expand>
</arcgis-map>
```

**Notes:**

- A component inside `arcgis-expand` still binds to the map.
- Expands in the same `group` close each other; the two stack in the `top-left` slot.
- `modal-disabled` (beta, 5.2) keeps the map usable while the drawer is open.

---

## Example 4: Search a layer, without the sources menu

**Use case:** search one feature layer by name prefix, with no geocoder picker.

```html
<arcgis-map basemap="osm" center="-98,39" zoom="4">
  <arcgis-search slot="top-right" hide-sources-menu></arcgis-search>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-search";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import LayerSearchSource from "@arcgis/core/widgets/Search/LayerSearchSource.js";

const cities = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
const search = document.querySelector("arcgis-search")!;
await search.onSourcesReady(); // default sources ready (5.2)
search.sources.push(new LayerSearchSource({
  layer: cities,
  searchFields: ["areaname"],
  displayField: "areaname",
  name: "Cities",
  searchMode: "starts-with", // replaces exactMatch: false
}));
```

**Notes:**

- Measured with 5.2.12: with two sources, the default search rendered a sources menu and `hide-sources-menu` removed
  it; `search("San")` returned 12 results.
- `searchMode: "full-text-starts-with"` uses a full-text index when the layer has one.
