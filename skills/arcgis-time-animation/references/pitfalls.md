# Extended Pitfalls: Time & Animation

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured on SDK 5.2.12
> (America/Bogota) with `tests/runtime/casos/arcgis-time-animation.ts`.

## Pitfall 1: Re-querying the service on every step

### Anti-pattern

```typescript
setInterval(() => layer.queryFeatures(nextQuery()), 200); // a request per frame
```

### Correct

```typescript
setInterval(() => { view.timeExtent = nextWindow(); }, 200); // filters what the layer already has
```

### Impact

Measured on the hurricanes layer: 10 weekly `view.timeExtent` steps made 0 requests to `/query`. A query per step
adds a round trip per frame.

### Diagnosis

The network tab fills with `/query` calls while the animation runs.

---

## Pitfall 2: A layer that should not filter, filtering

### Anti-pattern

```typescript
view.timeExtent = januaryWindow; // the reference layer of stations also vanishes
```

### Correct

```typescript
stations.useViewTime = false; // this layer ignores the view's window
view.timeExtent = januaryWindow;
```

### Impact

Measured: with `useViewTime = false`, 12 of 12 records stayed visible in a January window.

### Diagnosis

Context layers disappear when the slider moves.

---

## Pitfall 3: A layer window that does not overlap the view's

### Anti-pattern

```typescript
layer.timeExtent = juneToDecember;
view.timeExtent = january; // the layer shows the intersection: nothing
```

### Correct

```typescript
layer.timeExtent = null; // or a range that contains the view's window
view.timeExtent = january;
```

### Impact

Measured: a June–December `layer.timeExtent` with a January view window showed 0 records, with no error.

### Diagnosis

One layer stays empty at every time bar position; check `layer.timeExtent`.

---

## Pitfall 4: A timeInfo field that does not exist

### Anti-pattern

```typescript
layer.timeInfo = { startField: "FECHA" }; // the field is "fecha"
```

### Correct

```typescript
await layer.load();
const field = layer.getField("fecha"); // null if it does not exist
if (field?.type === "date") layer.timeInfo = { startField: field.name };
```

### Impact

Measured: no error, no `fullTimeExtent`, and all 12 records stayed visible in a one-month window (1 of 12 with the
right field).

### Diagnosis

The window moves but the layer never changes; check that `layer.timeInfo.fullTimeExtent` is set after load.

---

## Pitfall 5: A time bar outside the map with no reference-element

### Anti-pattern

```html
<arcgis-map id="m1" basemap="osm"></arcgis-map>
<arcgis-time-bar show-play></arcgis-time-bar>
```

### Correct

```html
<arcgis-map id="m1" basemap="osm"></arcgis-map>
<arcgis-time-bar show-play reference-element="#m1"></arcgis-time-bar>
```

### Impact

Measured with 5.2.12: given the same `fullTimeExtent`, the loose bar had `view: undefined` and moved only its own
`timeExtent`, while `view.timeExtent` stayed `null`; with `reference-element="#m1"` it bound to the 2D view and set
`view.timeExtent`. No error either way.

### Diagnosis

The bar plays but the map does not change; check `timeBar.view`.

---

## Pitfall 6: Settings that a web map overwrites

### Anti-pattern

```html
<arcgis-map item-id="YOUR_WEBMAP_ID">
  <arcgis-time-bar slot="bottom-left" mode="instant" play-rate="500"></arcgis-time-bar>
</arcgis-map>
```

### Correct

```html
<arcgis-map item-id="YOUR_WEBMAP_ID">
  <arcgis-time-bar slot="bottom-left" mode="instant" play-rate="500" load-persisted-settings-disabled></arcgis-time-bar>
</arcgis-map>
```

### Impact

Per the 5.2 reference (not measured: no web map with saved time settings in the test), the bar loads the time slider
settings stored in a web map or web scene and overwrites `fullTimeExtent`, `stops`, `mode`, `playRate`, `loop` and
`timeExtent` with them.

### Diagnosis

The bar ignores the attributes you set; turn the saved settings off, or tweak them with
`timeUtils.getTimeSliderSettingsFromWebDocument()` and `applyTimeSettings()` (see `api-detail.md`).
