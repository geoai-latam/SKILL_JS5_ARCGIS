---
name: arcgis-popup-templates
description: >
  Configure popups with PopupTemplate in the ArcGIS Maps SDK for JavaScript 5.2:
  title and content templating with field placeholders, fieldInfos with
  formatting (digit separators, dates and the view's time zone), media, chart and
  attachment content (one import per content class), content functions (which
  need template.outFields), and the 5.2 way to open popups from arcgis-map
  (popupElement, openPopup, popupDisabled, fetchPopupFeatures with diagnostics)
  instead of the deprecated view.popup. Use this skill
  whenever the user customizes what appears when a feature is clicked, formats
  popup fields, or builds custom popup content.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: interaction
tags:
  - popup
  - popuptemplate
  - fieldinfos
  - content
  - formatting
requires:
  - arcgis-layers
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Popup Templates

> **When to use:** Activate this skill whenever the user customizes popup title/content, formats
> fields, or builds custom HTML shown when a feature is clicked.

## Overview

A `PopupTemplate` declares what a layer's popup shows: a title, content blocks, and field formatting.

- **Problem it solves:** turning raw attributes into a readable, correctly formatted popup.
- **Who it serves:** developers presenting feature details on click.
- **Pattern it teaches:** placeholder templating + content blocks; functions only for bespoke layouts.
- **What it does NOT cover:** the click plumbing (see `arcgis-interaction`) or editing (see `arcgis-editing`).

## Quick Start

```typescript
import PopupTemplate from "@arcgis/core/PopupTemplate.js";

layer.popupTemplate = new PopupTemplate({
  title: "{NAME}",
  content: [{
    type: "fields",
    fieldInfos: [
      { fieldName: "POP", label: "Population", format: { digitSeparator: true, places: 0 } },
      { fieldName: "CREATED", label: "Created", format: { dateFormat: "short-date" } },
    ],
  }],
});
view.timeZone = "UTC"; // if your dates are stored as UTC midnights (see Pitfall 2)
```

Measured with 5.2.12: without `digitSeparator`, 7900000 shows as `7900000`; with it, `7,900,000` in an `en` locale
(`7.900.000` in `es`, measured with 5.1.27).

## Decision Tree

1. **Just fields and a title?**
   - Yes → string `title` + a `fields` content block. Placeholders fetch their own fields.

2. **Need formatting (separators, dates, decimals)?**
   - Yes → `fieldInfos[].format`; for dates also decide the time zone (`view.timeZone`).

3. **Need bespoke HTML?**
   - Yes → a `content` function returning an element, **plus** `outFields` on the template for every field it reads.

4. **Open or fill the popup from code?**
   - Yes → `arcgis-map` methods: `openPopup()`, `closePopup()`, `fetchPopupFeatures()`; with
     `popup-component-enabled`, style and control it through `popupElement` (`arcgis-popup`, beta). Not
     `view.popup` / `view.openPopup()` / `view.popupEnabled` (deprecated in 5.2).

**Default:** declarative `fields` content; reach for a function only for custom HTML.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import PopupTemplate from "@arcgis/core/PopupTemplate.js";
import FieldsContent from "@arcgis/core/popup/content/FieldsContent.js"; // one module per class
```

In 5.2 the aggregator `import { FieldsContent } from "@arcgis/core/popup/content.js"` is deprecated: import each
content class from `popup/content/<Class>.js`, or pass plain objects with `type`.

### Dynamic Imports (CDN)

```javascript
const PopupTemplate = await $arcgis.import("@arcgis/core/PopupTemplate.js");
```

### Map Components (recommended for new projects)

```html
<!-- popup-component-enabled: the map uses arcgis-popup (beta) instead of the Popup widget -->
<arcgis-map basemap="osm" popup-component-enabled></arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: Placeholders fetch their own fields

`title` and text content take `{FIELD}` placeholders. Measured: they are **case-insensitive** (`{Name}` and `{name}`
both showed `Bogotá` for a `NAME` field), an unknown field renders as empty, and on a service layer with
`outFields: ["areaname"]` a `{pop2000}` placeholder still showed `8008278`: the popup requested the field when it
opened, even though the hit-test graphic only carried `areaname` and `objectid`.

### Concept 2: Content blocks

`content` can be an array of blocks: `fields` (table), `media` (charts/images), `text` (HTML with placeholders),
`attachments` (5.2 adds `displayType: "carousel"`), `expression` (Arcade) and `relationship`. They render top to
bottom.

### Concept 3: Content functions

`content` may be a function `({ graphic }) => HTMLElement | string | Promise<...>` (measured: the argument had only
`graphic`; an async function rendered fine). The SDK cannot see which fields a function reads, so it does not fetch
them: list them in the template's `outFields`. Strings returned from functions and text content are sanitized:
measured, `<img onerror>` and `<script>` were stripped and nothing ran, while harmless tags such as `<b>` were kept,
even when they came from an attribute value.

### Concept 4: Opening popups from the map component (5.2)

5.2 deprecates the view's popup API: `view.popup` → `viewElement.popupElement` (beta, needs
`popup-component-enabled`), `view.popupEnabled` → `popupDisabled`, `view.openPopup()`/`closePopup()` → the same
methods on `arcgis-map`/`arcgis-scene`. On `arcgis-popup`, `promises` and `fetchFeatures()` were **removed**: get
features with `viewElement.fetchPopupFeatures(screenPoint | screenRect, options)`, which returns a
`Promise<AsyncGenerator>` (the view's method returns the generator directly). Measured with 5.2.12:
`popupElement` was an `arcgis-popup` already before the first open; `openPopup({ features, location })` showed
the title; `diagnostics.layerLimitExceeded` held 1 origin when a ScreenRect over the US cities returned 1000
features (the layer's cap); a `hitTestResolver` was still pending 50 ms after the call and settled once the
generator was consumed. `popupDisabled` only stops the popup on click: `openPopup()` still opened it (the docs say
it also blocks programmatic opens). New on `arcgis-popup`: `actions-start`/`actions-end` slots for Calcite actions,
`hideEmptyRelationshipContent` (default `false`) and `diagnostics`.

## Common Pitfalls (Top 3)

### Pitfall 1: A content function reading a field nobody requested

```typescript
// ❌ Anti-pattern
new FeatureLayer({ url, outFields: ["areaname"], popupTemplate: new PopupTemplate({
  content: (f: { graphic: Graphic }) => `Population: ${f.graphic.attributes.pop2000}`,
}) });
```

```typescript
// ✅ Correct
new PopupTemplate({
  outFields: ["pop2000"],
  content: (f: { graphic: Graphic }) => `Population: ${f.graphic.attributes.pop2000}`,
});
```

**Impact:** measured on a public service: `Population: undefined`; with `outFields: ["pop2000"]` on the template,
`8008278`. Declarative placeholders do not have this problem.

### Pitfall 2: Dates that show the previous day

```typescript
// ❌ Anti-pattern
{ fieldName: "CREATED", format: { dateFormat: "short-date" } } // stored as 2026-10-27T00:00Z
```

```typescript
// ✅ Correct
view.timeZone = "UTC"; // or the zone the data was captured in
```

**Impact:** measured with 5.2.12: the default `view.timeZone` is `"system"`; with `view.timeZone = "America/Bogota"`
a UTC midnight on 27/10/2026 showed `10/26/2026` (`short-date`), and with `"UTC"`, `10/27/2026`. Any browser west
of UTC on the default `"system"` shows the previous day.

### Pitfall 3: Expecting thousands separators by default

```typescript
// ❌ Anti-pattern
{ fieldName: "POP", label: "Population" } // shows 7900000
```

```typescript
// ✅ Correct
const popInfo = { fieldName: "POP", label: "Population", format: { digitSeparator: true, places: 0 } };
```

**Impact:** measured: `7900000` without a format, `7,900,000` with `digitSeparator: true` (`en` locale).

## When to Read references/

| If you need... | Read |
|---|---|
| PopupTemplate / content signatures | `references/api-detail.md` |
| Fields / media / custom examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-interaction` — the click that opens the popup
- `arcgis-layers` — set `outFields` the popup needs
- `arcgis-arcade` — expressions for popup content

## Reference Samples

- [PopupTemplate](https://developers.arcgis.com/javascript/latest/sample-code/popuptemplate-function/)
- [Popup with media](https://developers.arcgis.com/javascript/latest/sample-code/popup-multipleelements/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12 (17 checks, popups opened with `arcgis-map.openPopup`):
  the three top pitfalls hold. The caso and skill no longer use `view.openPopup` (deprecated); new Concept 4 on
  `popupElement`, `popupDisabled`, `fetchPopupFeatures` (returns a Promise on the component; `diagnostics`
  reported the 1000-feature cap) and the removal of `promises`/`fetchFeatures()` from `arcgis-popup`. Measured that
  `popupDisabled` does not block `openPopup()`. Content classes are imported one by one (`popup/content.js` is
  deprecated); added `AttachmentsContent.displayType: "carousel"` and the `actions-start`/`actions-end` slots.

- **0.2.0** (2026-10-27): SDK 5.1. Measured by opening real popups in `tests/runtime/casos/arcgis-popup-templates.ts`.
  All three old top pitfalls were false or overstated: placeholders are case-insensitive; the popup fetches the
  fields its placeholders use even if the layer's `outFields` lack them; and string HTML is sanitized (no script
  ran). New top pitfalls, measured: content functions do need `template.outFields` (`undefined` without it), UTC
  dates show the previous day under the default `view.timeZone` `"system"`, and numbers have no separators by
  default. Fixed two extended pitfalls that did not compile.
- **0.1.0** (2026-05-31): Initial release.
