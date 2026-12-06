# Extended Pitfalls: Map Tools

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.
> Measured with 5.2.12 in `tests/runtime/casos/arcgis-map-tools.ts`.

## Pitfall 1: A map with no basemap and no layers

### Anti-pattern

```html
<arcgis-map center="-74.08,4.6" zoom="12"><arcgis-distance-measurement-2d></arcgis-distance-measurement-2d></arcgis-map>
```

### Correct

```html
<arcgis-map basemap="osm" center="-74.08,4.6" zoom="12">
  <arcgis-distance-measurement-2d></arcgis-distance-measurement-2d>
</arcgis-map>
```

### Impact

Measured with 5.2.12: `viewOnReady()` was still pending after 15 s (40 s in 5.1.27) and the measurement tool stayed
`state: "disabled"`. The view
needs a spatial reference from a basemap or a layer. `arcgis-sketch` alone escaped this because it adds its own layer.

### Diagnosis

Tools that never become ready on an empty map.

---

## Pitfall 2: Assuming the unit

### Anti-pattern

```html
<arcgis-distance-measurement-2d></arcgis-distance-measurement-2d> <!-- assume km -->
```

### Correct

```html
<arcgis-distance-measurement-2d unit="kilometers"></arcgis-distance-measurement-2d>
```

### Impact

Measured: the default is the `"metric"` system, which shows meters or kilometers depending on length; reports
that parse the number without the unit mix scales.

### Diagnosis

Values that jump by a factor of 1000; set `unit` (and `hide-unit-select` if it must not change).

---

## Pitfall 3: Expecting sketch drawings to persist

### Anti-pattern

```typescript
sketch.addEventListener("arcgisCreate", () => { /* nothing: assume the sketch saved it */ });
```

### Correct

```typescript
sketch.addEventListener("arcgisCreate", (e) => {
  if (e.detail.state === "complete") void parcels.applyEdits({ addFeatures: [e.detail.graphic!] });
});
```

### Impact

Measured: the shapes live in the client-side "Sketch Layer" (`GraphicsLayer`); they vanish on reload.

### Diagnosis

Drawings gone after a refresh; nothing reached the service.

---

## Pitfall 4: `view.options` with a component that did not opt in

### Anti-pattern

```typescript
viewElement.view.options.snapping.enabled = true; // sketch.useViewOptions is still false
```

### Correct

```typescript
viewElement.view.options.snapping.enabled = true;
sketch.useViewOptions = true; // beta; takes effect at the next create/update
```

### Impact

Measured with 5.2.12: `useViewOptions` defaults to `false`, so the sketch keeps reading its own `snappingOptions`
(`enabled: false`). Units are the exception: measurement components inherit `view.options.displayUnits` without
opting in. The 2D measurement components ignore `view.options.snapping` (known limit in the `.d.ts`).

### Diagnosis

Settings on the view that some tools follow and others do not; check `useViewOptions` on each.

---

## Pitfall 5: Feature snapping with no sources

### Anti-pattern

```typescript
sketch.snappingOptions.enabled = true; // featureEnabled true, but featureSources is empty
```

### Correct

```typescript
sketch.snappingOptions.featureSources.add(new FeatureSnappingLayerSource({ layer: parcels, enabled: true }));
```

### Impact

Measured defaults: `featureEnabled: true` with 0 `featureSources`, so only self snapping can happen.

### Diagnosis

Snapping to the shape being drawn works, snapping to other features never does.
