# Extended Pitfalls: Calcite Design System

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact.
> Measured with Calcite 5.2.2 and map components 5.2.12 in `tests/runtime/casos/arcgis-calcite.ts` (Chromium).

## Pitfall 1: Expecting a console warning for deprecated components

### Anti-pattern

"The accordion logs nothing, so it is fine in 5.2."

### Correct

Type-check against `customElement.d.ts` (each deprecated tag/prop carries `@deprecated in v5.2.0`) or run
`npx @arcgis/codemod deprecations audit-usages --category calcite` (it sees TypeScript usages, not HTML strings).

### Impact

Measured: Accordion, Inline Editable, Block Section and Dropdown `type="hover"` rendered (32–70 px) with **no**
warning; only Block `collapsible` warned. HTML in templates is not type-checked at all: grep it.

---

## Pitfall 2: `calcite-mode-dark` on a shell

### Anti-pattern

```html
<!-- ❌ Anti-pattern -->
<body class="calcite-mode-dark">
```

### Correct

```html
<body style="color-scheme: dark">
```

### Impact

Same tokens today (measured `rgb(43,43,43)` for `foreground-1` with either), no warning for the class. The class is
just `color-scheme` in 5.2 and goes away in a later major.

---

## Pitfall 3: camelCase icon with a wrong letter case

### Anti-pattern

```html
<!-- ❌ Anti-pattern -->
<calcite-action icon="i3dGlasses" text="3D"></calcite-action>
```

### Correct

```html
<calcite-action icon="3d-glasses" text="3D"></calcite-action>
```

### Impact

Measured: `i3dGlasses` → console error "icon failed to load" and an empty icon; `3d-glasses`, `i3DGlasses`,
`arrow-left-10`, `arrowLeft10` and `arrow-left10` all drew. Kebab-case is the form that survives the normalization.

---

## Pitfall 4: Focus region shortcut without a popup component

### Anti-pattern

```html
<!-- ❌ Anti-pattern: "keyboard users can press Shift+Alt+O" -->
<arcgis-map item-id="…"></arcgis-map>
```

### Correct

```html
<arcgis-map item-id="…" popup-component-enabled></arcgis-map>
<!-- or, with a custom handler for arcgisViewFocusRegionSelect: -->
<arcgis-map item-id="…" focus-region-shortcut-enabled></arcgis-map>
```

### Impact

Measured: without the popup component Shift+Alt+O left `focusRegionVisible` false; with `popup-component-enabled`
it turned true and Enter fired `arcgisViewFocusRegionSelect`.

---

## Pitfall 5: A component in a panel without `reference-element`

### Anti-pattern

```html
<!-- ❌ Anti-pattern: the legend is outside the map, so it has no view -->
<calcite-panel heading="Leyenda"><arcgis-legend></arcgis-legend></calcite-panel>
```

### Correct

```html
<calcite-panel heading="Leyenda"><arcgis-legend reference-element="#map"></arcgis-legend></calcite-panel>
<arcgis-map id="map" item-id="…"></arcgis-map>
```

### Impact

Measured in `arcgis-widgets-ui` (5.1): an unattached legend has `view: null` and shows no layers, without error.

---

## Pitfall 6: `calcite-inline-editable` for a quick edit

### Anti-pattern

```html
<!-- ❌ Anti-pattern -->
<calcite-inline-editable><calcite-input value="Lote 7"></calcite-input></calcite-inline-editable>
```

### Correct

```html
<calcite-input inline-edit value="Lote 7" label="Nombre"></calcite-input>
```

### Impact

Both render (32 px, measured) and neither warns; the wrapper is deprecated with removal target Calcite 7.

---

## Pitfall 7: `calciteBlockOpen` for expand/collapse

### Anti-pattern

```typescript
// ❌ Anti-pattern
document.querySelector("calcite-block")!.addEventListener("calciteBlockOpen", () => {});
```

### Correct

```typescript
document.querySelector("calcite-block")!.addEventListener("calciteBlockExpand", () => {});
```

### Impact

`calciteBlockOpen/Close/BeforeOpen/BeforeClose` are deprecated (removal target v6); `calciteBlockExpand` and
`calciteBlockCollapse` follow `expanded`.

---

## Pitfall 8: Chasing a Calcite warning you did not cause

### Anti-pattern

Searching your code for `expandDisabled` after seeing
`[action-bar] - The [expandDisabled] property is deprecated and will be removed in v6.`

### Correct

Check whether it appears only after a popup opens: it came from inside the SDK's own popup (`view.openPopup()`),
not from app code.

### Impact

Measured once in each run that opened the view popup. Filter warnings by the code path that triggered them.

---

## Pitfall 9: Text-free icon buttons

### Anti-pattern

```html
<!-- ❌ Anti-pattern -->
<calcite-action icon="layers"></calcite-action>
```

### Correct

```html
<calcite-action icon="layers" text="Capas"></calcite-action>
```

### Impact

`text` is what screen readers announce and what shows when the action bar expands. In Spanish UIs it is your own
string: Calcite only translates its built-in labels (measured: the toggle said "Contraer" under `lang="es"`).
