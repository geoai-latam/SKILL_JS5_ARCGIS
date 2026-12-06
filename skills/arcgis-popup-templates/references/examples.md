# Examples: Popup Templates

## Example 1: Fields with formatting

**Use case:** show population with thousands separators.

```typescript
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

layer.popupTemplate = new PopupTemplate({
  title: "{NAME}",
  content: [
    {
      type: "fields",
      fieldInfos: [
        { fieldName: "POP", label: "Population", format: { digitSeparator: true, places: 0 } },
      ],
    },
  ],
});
```

**Notes:**

- `format.digitSeparator` adds thousands separators.
- Placeholders and `fields` blocks fetch `POP` themselves when the popup opens (measured).

---

## Example 2: Text block with placeholders

**Use case:** a one-line sentence mixing fields and text.

```typescript
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

layer.popupTemplate = new PopupTemplate({
  title: "{NAME}",
  content: "Population: {POP}. Area: {AREA} km².",
});
```

**Notes:**

- A string `content` supports placeholders directly.
- Keep placeholders matching the exact field names.

---

## Example 3: Custom HTML content function

**Use case:** a bespoke layout built safely with DOM APIs.

```typescript
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

layer.popupTemplate = new PopupTemplate({
  title: "{NAME}",
  outFields: ["NOTES"], // a function's fields are not fetched for you
  content: (feature: { graphic: { attributes: Record<string, unknown> } }) => {
    const div = document.createElement("div");
    div.textContent = `Notes: ${String(feature.graphic.attributes.NOTES ?? "")}`;
    return div;
  },
});
```

**Notes:**

- Build nodes with the DOM API; avoid raw HTML strings.
- The function receives the clicked feature's graphic.

---

## Example 4: Fill the popup yourself and warn when results were cut (5.2)

**Use case:** open the popup on click, but tell the user when a layer returned only part of the matches.

```typescript
import type { FetchPopupFeaturesDiagnostics } from "@arcgis/core/views/PopupView.js";

const viewElement = document.querySelector("arcgis-map")!;
viewElement.popupDisabled = true; // we open it ourselves
viewElement.addEventListener("arcgisViewClick", async (event) => {
  const diagnostics: FetchPopupFeaturesDiagnostics = {};
  const stream = await viewElement.fetchPopupFeatures(
    { x: event.detail.x, y: event.detail.y },
    { diagnostics, pointerType: event.detail.pointerType },
  );
  const features = [];
  for await (const feature of stream) features.push(feature);
  if (diagnostics.layerLimitExceeded?.size) console.warn("Some features were omitted; zoom in.");
  await viewElement.openPopup({ features, location: event.detail.mapPoint });
});
```

**Notes:**

- The component's `fetchPopupFeatures` returns a Promise of the generator: `await` it first (the view's does not).
- `diagnostics` fills in as the generator is consumed (measured: 1 origin with 1000 cities in a big ScreenRect).
- `popupDisabled` blocks only the click; `openPopup()` still works (measured).
