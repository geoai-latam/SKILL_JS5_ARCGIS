# Extended Pitfalls: Layers

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Expecting the layer's outFields to limit queries

### Anti-pattern

```typescript
const layer = new FeatureLayer({ url, outFields: ["areaname", "pop2000"] });
const { features } = await layer.queryFeatures(layer.createQuery()); // expecting 2 fields
```

### Correct

```typescript
const q = layer.createQuery();
q.outFields = ["areaname", "pop2000"];
const { features } = await layer.queryFeatures(q);
```

### Impact

Measured: `createQuery().outFields` was `["*"]` and all 6 fields came back. Layer `outFields` only decide what the
view loads for drawing, hit tests and popups.

### Diagnosis

Wide payloads from queries even though the layer lists few fields; set `outFields` on the query.

---

## Pitfall 2: Unbounded queries

### Anti-pattern

```typescript
const { features } = await layer.queryFeatures(); // stops at maxRecordCount, silently
```

### Correct

```typescript
const q = layer.createQuery();
q.where = "region = 'Andes'";
q.num = 2000;
const { features } = await layer.queryFeatures(q);
```

### Impact

Measured on 3557 rows: 1000 came back with `exceededTransferLimit: true` and no error. Code that treats that as
"everything" undercounts.

### Diagnosis

A round number of results (1000, 2000); check `exceededTransferLimit` and page or filter.

---

## Pitfall 3: Wrong geometry type for the source

### Anti-pattern

```typescript
const layer = new CSVLayer({ url: "data.csv" }); // columns are "norte" and "este"
```

### Correct

```typescript
const layer = new CSVLayer({ url: "data.csv", latitudeField: "norte", longitudeField: "este" });
```

### Impact

Measured: `load()` rejects with "Unable to identify latitude and longitude fields from the CSV file". Common names
(`lat`/`lon`, `latitude`/`longitude`) are detected without declaring them.

### Diagnosis

That load error; set `latitudeField`/`longitudeField`.

---

## Pitfall 4: Index-assigning into map.layers

### Anti-pattern

```typescript
map.layers[0] = newLayer;
```

### Correct

```typescript
map.layers.removeAt(0);
map.layers.add(newLayer, 0);
```

### Impact

Measured: no error, and nothing changed: `map.layers.getItemAt(0)` was still the old layer and the new one was not
in the collection. A `Collection` is not an array.

### Diagnosis

Layer swap has no visible effect; use Collection methods.

---

## Pitfall 5: Ignoring layer load errors

### Anti-pattern

```typescript
map.add(new FeatureLayer({ url })); // bad URL: one console error, nothing in the UI
```

### Correct

```typescript
const layer = new FeatureLayer({ url });
try { await layer.load(); } catch (e) { console.error("Layer failed", e); }
map.add(layer);
```

### Impact

Measured with a layer id that does not exist: `loadStatus` became `"failed"` with a `loadError`, the console got one
error, and `view.whenLayerView(layer)` was still pending after 10 s. Code awaiting it hangs.

### Diagnosis

`await layer.load()` throws with the real reason (auth, CORS, bad URL).

---

## Pitfall 6: Trusting `outDistance` without checking the server (5.2)

### Anti-pattern

```typescript
q.outDistance = new OutDistance({ returnDistance: true, order: "ascending" });
const { features } = await layer.queryFeatures(q); // "nearest first"
```

### Correct

```typescript
await layer.load();
if (!layer.capabilities?.query.supportsOutDistance) {
  // sort on the client with a geodesic distance, or tell the user
}
```

### Impact

Measured with 5.2.12 on ArcGIS Server 10.91 (`supportsOutDistance: false`): the query resolved with 120 cities in
alphabetical order (Arbutus, Aspen Hill, Baltimore…) and `distance: null`. No error, no warning.

### Diagnosis

`features[0].distance === null` when `returnDistance` is `true`.

---

## Pitfall 7: Reading `Graphic.distance` as meters on a WGS84 or Web Mercator service (5.2)

### Anti-pattern

```typescript
q.outDistance = { returnDistance: true, outDistanceUnit: "kilometers" }; // service stored in 4326
```

### Correct

```typescript
// 4326 service: omit outDistanceUnit and treat distance as degrees (rank only).
// 3857 service: outDistanceUnit works, but the value is planar Web Mercator.
q.outDistance = { returnDistance: true, order: "ascending" };
```

### Impact

Measured with 5.2.12: on a 4326 service `outDistanceUnit` rejected the query ("not supported when the source spatial
reference uses decimal degrees"), even with `outSpatialReference` 3857. Without it Baltimore came back at `0.577`
(degrees); with `outSpatialReference` 3857, `64050`. On a 3857 service at 35.6° N, `"meters"` gave 756.2 for a
geodesic 614.1 (× 1.231).

### Diagnosis

Distances that are tiny (degrees) or about 1/cos(latitude) too large.

---

## Pitfall 8: Expecting `sketch-layer-enabled` to work when set at runtime (5.2)

### Anti-pattern

```typescript
import esriConfig from "@arcgis/core/config.js";
esriConfig.has = { "sketch-layer-enabled": true }; // too late: the SDK already read its flags
```

### Correct

```html
<script>
  globalThis.esriConfig = { has: { "sketch-layer-enabled": true } };
</script>
<script type="module" src="./main.js"></script>
```

### Impact

Measured with 5.2.12: Esri's Map Notes item `2e2f6840647d4cb9a384532652e5100f` loaded as `map-notes` (the deprecated
`MapNotesLayer`) without the flag and also after setting `esriConfig.has` at runtime. New layers created with
`new SketchLayer()` do not need the flag (`type: "sketch"`).

### Diagnosis

`layer.type === "map-notes"` for sketches from a web map.
