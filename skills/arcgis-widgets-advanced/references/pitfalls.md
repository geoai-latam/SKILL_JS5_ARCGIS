# Extended Pitfalls: Advanced Widgets

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured on SDK 5.2.12 with
> `tests/runtime/casos/arcgis-widgets-advanced.ts`.

## Pitfall 1: Expecting bookmarks on a plain map

### Anti-pattern

```html
<arcgis-map basemap="osm"><arcgis-bookmarks slot="top-right"></arcgis-bookmarks></arcgis-map>
```

### Correct

```html
<arcgis-map item-id="YOUR_WEBMAP_ID">
  <arcgis-bookmarks slot="top-right" show-add-bookmark-button></arcgis-bookmarks>
</arcgis-map>
```

### Impact

Measured (5.2.12): on a basemap-only map the list had 0 bookmarks and the add button was off, so the panel stays empty
and the user cannot fill it.

### Diagnosis

An empty panel with no button; load a web map with bookmarks or turn on `show-add-bookmark-button`.

---

## Pitfall 2: Daylight in a 2D map

### Anti-pattern

```html
<arcgis-map basemap="osm"><arcgis-daylight slot="top-right"></arcgis-daylight></arcgis-map>
```

### Correct

```html
<arcgis-scene basemap="osm" ground="world-elevation"><arcgis-daylight slot="top-right"></arcgis-daylight></arcgis-scene>
```

### Impact

Measured (5.2.12): in `arcgis-map` the component bound to the 2D view, rendered a 127 px panel, and logged nothing, but
there is no sun lighting in 2D. In `arcgis-scene` it rendered its full 335 px panel with the date.

### Diagnosis

Controls that move but change nothing; use a scene.

---

## Pitfall 3: Importing from the dist folder or the deprecated widget

### Anti-pattern

```typescript
import Print from "@arcgis/core/widgets/Print.js"; // deprecated since 4.33
```

### Correct

```typescript
import "@arcgis/map-components/components/arcgis-print";
```

### Impact

The widget is on its way out (Compass 4.32, Print 4.33, Bookmarks and Daylight 4.34, ElevationProfile 5.0). Paths
under `@arcgis/map-components/dist/components/...` are internal; the package exports `components/<tag>`.

### Diagnosis

Deprecation warnings or unresolved imports; import the component by its public path.

---

## Pitfall 4: Importing the value picker from map-components (5.1 path)

### Anti-pattern

```html
<!-- ❌ Anti-pattern: arcgis-value-picker was in map-components in 5.1, not in 5.2 -->
<script type="module">
  import "@arcgis/map-components/components/arcgis-value-picker";
</script>
```

### Correct

```bash
npm install @arcgis/common-components@^5.2
```

```html
<script type="module">
  import "@arcgis/common-components/components/arcgis-value-picker";
  import "@arcgis/common-components/components/arcgis-value-picker-collection";
</script>
```

### Impact

In 5.2 `@arcgis/map-components` no longer ships `arcgis-value-picker` or its subcomponents (checked in the 5.2.12
package: no such folder; in 5.1.27 they were there, `@since 5.1`), so the import fails at build time.
`arcgis-slider-histogram-range` was never in map-components. `@arcgis/common-components` is a dependency of
map-components, but with pnpm it does not resolve from the app unless the app lists it (checked: `require.resolve` from
the repo root gives `MODULE_NOT_FOUND`).

### Diagnosis

"Failed to resolve import" for a `value-picker` or `slider-histogram-range` path; add `@arcgis/common-components` and
import from it.
