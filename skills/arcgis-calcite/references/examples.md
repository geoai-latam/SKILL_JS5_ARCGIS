# Examples: Calcite Design System

## Example 1: Shell with an action bar that switches panels

**Use case:** the standard map app: a left action bar, one panel visible at a time, the map filling the rest.

```html
<calcite-shell>
  <h2 slot="header" style="margin:0 1rem">Predios</h2>
  <calcite-shell-panel slot="panel-start" id="shell-panel">
    <calcite-action-bar slot="action-bar">
      <calcite-action data-panel="layers" text="Capas" icon="layers" active></calcite-action>
      <calcite-action data-panel="legend" text="Leyenda" icon="legend"></calcite-action>
    </calcite-action-bar>
    <calcite-panel data-panel="layers" heading="Capas">
      <arcgis-layer-list reference-element="#map"></arcgis-layer-list>
    </calcite-panel>
    <calcite-panel data-panel="legend" heading="Leyenda" hidden>
      <arcgis-legend reference-element="#map"></arcgis-legend>
    </calcite-panel>
  </calcite-shell-panel>
  <arcgis-map id="map" item-id="…" popup-component-enabled></arcgis-map>
</calcite-shell>
```

```typescript
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-panel";
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-layer-list";
import "@arcgis/map-components/components/arcgis-legend";

const bar = document.querySelector("calcite-action-bar")!;
bar.addEventListener("click", (e) => {
  const action = (e.target as HTMLElement).closest("calcite-action");
  if (!action) return;
  const name = action.dataset.panel;
  document.querySelectorAll("calcite-action").forEach((a) => { a.active = a === action; });
  document.querySelectorAll<HTMLElement>("calcite-panel[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
});
```

**Notes:** measured: the map took the space next to a 305 px shell panel and its view became ready. Components
inside a panel are outside `<arcgis-map>`, so they need `reference-element`.

---

## Example 2: Light/dark toggle without mode classes

```html
<calcite-switch id="night" label="Modo oscuro"></calcite-switch>
```

```typescript
import "@esri/calcite-components/components/calcite-switch";

const root = document.documentElement;
root.style.colorScheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
document.querySelector("#night")!.addEventListener("calciteSwitchChange", (e) => {
  const on = (e.target as HTMLCalciteSwitchElement).checked;
  root.style.colorScheme = on ? "dark" : "light";
});
```

```css
:root { --calcite-color-brand: light-dark(#007ac2, #009af2); }
/* A dark header in a light app */
calcite-navigation { color-scheme: dark; }
```

**Notes:** measured: `color-scheme: dark` on a container gives the same dark tokens as the deprecated
`.calcite-mode-dark` (`foreground-1` = `rgb(43,43,43)`). The basemap does not follow: switch it yourself
(e.g. `el.basemap = on ? "dark-gray-vector" : "gray-vector"`).

---

## Example 3: Block group instead of an accordion

```html
<calcite-block-group expand-mode="single">
  <calcite-block heading="Filtros" icon-start="filter" expandable expanded>
    <calcite-label>Estrato<calcite-select><calcite-option>1</calcite-option></calcite-select></calcite-label>
  </calcite-block>
  <calcite-block heading="Estadísticas" icon-start="graph-bar" expandable></calcite-block>
</calcite-block-group>
```

```typescript
import "@esri/calcite-components/components/calcite-block-group";
import "@esri/calcite-components/components/calcite-block";

document.querySelectorAll("calcite-block").forEach((b) => {
  b.addEventListener("calciteBlockExpand", () => console.log("abierto:", b.heading));
});
```

---

## Example 4: Inline edit of a feature attribute

```html
<calcite-input-text id="nombre" inline-edit value="Lote 7" label="Nombre del predio"></calcite-input-text>
```

```typescript
import "@esri/calcite-components/components/calcite-input-text";

const input = document.querySelector("#nombre") as HTMLCalciteInputTextElement;
input.inlineEditingBeforeConfirm = async () => {
  // e.g. await layer.applyEdits({ updateFeatures: [...] }); throw to keep the field in edit mode
};
```

**Notes:** replaces `calcite-inline-editable`. Measured: `calcite-input inline-edit` rendered at 32 px with no
warning. `inline-edit="controls-disabled"` saves on blur, without confirm/cancel buttons.

---

## Example 5: Keyboard access to map features (focus region)

```html
<arcgis-map popup-component-enabled item-id="…"
  style="--arcgis-focus-region-outer-border-color:#ffffff; --arcgis-focus-region-inner-border-color:#007ac2; --arcgis-focus-region-border-width:3px">
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";

const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
el.addEventListener("arcgisViewFocusRegionSelect", () => {
  console.log("Region on screen:", el.focusRegion); // ScreenRect
});
// Users press Shift+Alt+O (Option on macOS); a "Show focus region" button can do the same:
document.querySelector("#mostrar-region")?.addEventListener("click", () => { el.focusRegionVisible = true; });
```

**Notes:** measured in a 500×360 map: Shift+Alt+O did nothing without the popup component; with
`popup-component-enabled` it showed a 250×250 region at (125, 55), and Enter fired `arcgisViewFocusRegionSelect`.

---

## Example 6: Language from `lang`

```html
<html lang="es-CO" dir="ltr">
  <!-- Calcite and the SDK read this; no JS needed -->
</html>
```

```typescript
// Change at runtime (not measured): update lang for Calcite, and intl.setLocale for the SDK.
import { setLocale } from "@arcgis/core/intl.js";
document.documentElement.lang = "pt-BR";
setLocale("pt-BR");
```

**Notes:** measured: `lang="es"` on a wrapping `div` turned the action-bar toggle into "Contraer"; without it
"Collapse".
