# Extended Pitfalls: Widgets & UI

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured with SDK 5.2.12 with
> `tests/runtime/casos/arcgis-widgets-ui.ts`.

## Pitfall 1: Forgetting the side-effect import

### Anti-pattern

```html
<arcgis-legend slot="bottom-left"></arcgis-legend> <!-- never imported in JS -->
```

### Correct

```typescript
import "@arcgis/map-components/components/arcgis-legend";
```

### Impact

Measured: `customElements.get(...)` is `undefined` and the element stays at 0 px. A hyphenated tag is a valid unknown
element, so the browser raises nothing.

### Diagnosis

An invisible component; check `customElements.get("arcgis-legend")` in the console.

---

## Pitfall 2: An arcgis/* basemap without an API key

### Anti-pattern

```html
<arcgis-map basemap="arcgis/topographic"><arcgis-search slot="top-right"></arcgis-search></arcgis-map>
```

### Correct

```html
<arcgis-map basemap="osm"><arcgis-search slot="top-right"></arcgis-search></arcgis-map>
<!-- or set esriConfig.apiKey before the map loads to keep arcgis/topographic -->
```

### Impact

Measured in `arcgis-starter-app`: without a key the `arcgis/*` basemap opens a sign-in dialog and the view never gets
ready, so no UI component around it works. Search and the basemap gallery themselves worked without a key here.

### Diagnosis

A sign-in dialog on load; use `osm` while developing or set the key.

---

## Pitfall 3: exactMatch on a layer search source

### Anti-pattern

```typescript
new LayerSearchSource({ layer: cities, searchFields: ["areaname"], exactMatch: false }); // deprecated in 5.2
```

### Correct

```typescript
new LayerSearchSource({ layer: cities, searchFields: ["areaname"], searchMode: "starts-with" });
```

### Impact

`exactMatch` is deprecated in 5.2 and removed with the widget namespace later. Measured with 5.2.12: `exactMatch:
true` reads back as `searchMode: "simple"`, and when both are set `searchMode` wins (and `exactMatch` reads
`false`), so mixing them hides which one applies.

### Diagnosis

A deprecation warning in the editor; replace `exactMatch: true` with `"simple"` and `false` with `"starts-with"`.

---

## Pitfall 4: A drawer expand that blocks the map

### Anti-pattern

```html
<arcgis-expand slot="top-left" mode="drawer"><arcgis-legend></arcgis-legend></arcgis-expand>
```

### Correct

```html
<arcgis-expand slot="top-left" mode="drawer" modal-disabled><arcgis-legend></arcgis-legend></arcgis-expand>
```

### Impact

Measured with 5.2.12: with the drawer open, the element under the top of the map was the expand's sheet; with
`modal-disabled` it was `arcgis-map`, so the user can still pan. `modal-disabled` is beta and planned as the default in
6.0.

### Diagnosis

The map does not respond while the drawer is open on small screens.
