---
name: arcgis-arcade
description: >
  Write and run Arcade expressions with the ArcGIS Maps SDK for JavaScript 5.2:
  createArcadeProfile and createArcadeExecutor for popups, labels and renderers,
  execute vs executeAsync, fieldsUsed/geometryUsed (missing ones return 0 silently),
  geodetic vs planar measures, and 5.2 label formatting tags (<BOL>, <CLR>…)
  returned from a label expression. Use this skill whenever the user
  writes an Arcade expression for a popup, label, renderer, or computes a value
  from feature attributes/geometry.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: specialized
tags:
  - arcade
  - expressions
  - labels
  - popups
  - renderer
requires:
  - arcgis-visualization
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Arcade

> **When to use:** Activate this skill whenever the user writes an Arcade expression for popups,
> labels, or renderers, or computes values from attributes/geometry.

## Overview

Arcade is Esri's expression language; the SDK compiles a script into an executor scoped to a profile.

- **Problem it solves:** dynamic, data-driven text and values without round-trips.
- **Who it serves:** developers customizing popups, labels, and symbology.
- **Pattern it teaches:** pick the profile for the context; compile once with `createArcadeExecutor`.
- **What it does NOT cover:** renderers themselves (see `arcgis-visualization`) or popups (`arcgis-popup-templates`).

## Quick Start

```typescript
import { createArcadeExecutor } from "@arcgis/core/arcade.js";
const executor = await createArcadeExecutor("$feature.POP * 2", {
  variables: [{ name: "$feature", type: "feature" }],
});
const value = executor.execute({ $feature: graphic }); // the graphic must carry POP
```

## Decision Tree

1. **Where does the expression run?**
   - Popup → use a popup profile (often via PopupTemplate `expressionInfos`).
   - Label → label profile.
   - Renderer / visual variable → renderer profile (`valueExpression`).

2. **Compiling manually?**
   - Yes → `createArcadeExecutor(script, createArcadeProfile("popup"))`. The profile names are
     `"popup"`, `"labeling"`, `"visualization"` (renderers), `"field-calculation"`,
     `"form-calculation"`, `"form-constraint"`, `"form-dynamic-choice"` (5.2), `"aggregate-field"`, among others; the helper
     declares every variable the context has (`$feature`, `$layer`, `$map`, `$view`, …).

**Default:** declare the expression on the consuming object (popup/label/renderer) and let the SDK compile it.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import { createArcadeExecutor } from "@arcgis/core/arcade.js";
```

### Dynamic Imports (CDN)

```javascript
const arcade = await $arcgis.import("@arcgis/core/arcade.js");
```

### Map Components (recommended for new projects)

```typescript
// Expressions live in popupTemplate/labelingInfo/renderer on layers in the component map.
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: Profiles

A profile declares the variables available to the script (e.g. `$feature`, `$layer`, `$map`).
Use the profile that matches the context so the right globals exist.

### Concept 2: createArcadeExecutor

`createArcadeExecutor(script, profile, options?)` returns an `ArcadeExecutor` you call with the
runtime context (the feature). Compile once, execute many times.

What the executor tells you, and what goes wrong if you ignore it (measured with SDK 5.2.12):

- `isAsync`: `true` when the script uses a FeatureSet function. Then only `executeAsync()` works;
  `execute()` throws "Cannot execute the script in synchronous mode". For many features,
  `executeAsyncBatch()`.
- `fieldsUsed`: request these fields (`layer.outFields = executor.fieldsUsed`, or the query's
  `outFields`). A field that was not requested arrives as `null`, and `null / 1000` gives **0**:
  a plausible wrong number, no error.
- `geometryUsed`: request geometry (`returnGeometry: true`). Without it, `Area($feature)` returns
  **0**, no error.
- `options.cache` (5.0) replaces the deprecated `lruCache`; `options.timeZone` should be the view's
  time zone when dates are shown.

Field names are case-insensitive: `$feature.pop` reads a field named `POP`.

### Concept 2b: Area and length are planar unless you say otherwise

`Area()` and `Length()` measure in the geometry's own projection. In Web Mercator that is wrong away
from the equator: a 0.01° cell at 50° S measures 1.928 km² with `Area` and 0.798 km² with
`AreaGeodetic` (factor 2.42). Use `AreaGeodetic()` / `LengthGeodetic()` for real-world sizes.

### Concept 3: Where expressions live

Most of the time you don't call the executor yourself — you set `expressionInfos` on a popup,
`valueExpression` on a renderer, or an Arcade label expression, and the SDK runs it.

### Concept 4: Formatting tags in label expressions (5.2)

In 5.2 a label expression can return ArcGIS Pro text formatting tags (`<BOL>`, `<ITA>`, `<UND>`, `<CLR>`, `<FNT>`…),
so one label can mix styles. The font family must support the style (bold, italic).

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2" });
layer.labelingInfo = [{
  labelExpressionInfo: {
    expression: "return `${$feature.state_name} <CLR red='255' green='0' blue='0'><BOL>${$feature.state_abbr}</BOL></CLR>`",
  },
  symbol: { type: "text", color: "black", font: { size: 12 } },
}] as never;
```

Measured with 5.2.12 (one 2D label, 14 px): plain text 105 px wide and 494 dark pixels; `<BOL>` 112 px and 673;
`<CLR>` red 475 red pixels; the mixed label painted only the tagged word red (276 of 541); `[BOL]` written as plain
text was 201 px wide. So the tags are parsed, not printed. The executor itself returns the string with the tags
(`<BOL>Bogota</BOL>`): the renderer interprets them.

The `form-dynamic-choice` profile (5.2) feeds `DynamicChoiceInput` in forms (see `arcgis-tables-forms`): it declares
`$feature`, `$originalFeature`, `$layer`, `$featureSet`, `$datastore`, `$map` and `$editContext`, and the script returns
`{ choices: [{ name, code }] }`.

Language version: `GetEnvironment().version` reports `"1.36"` on 5.2.12 (engine `web` `5.2`), the same constant as in
5.1.27. Don't gate code on a version number: test the function you need.

## Common Pitfalls (Top 3)

### Pitfall 1: Wrong profile for the context

```typescript
// ❌ Anti-pattern
createArcadeExecutor(script, { variables: [] }); // $feature not declared
```

```typescript
// ✅ Correct
createArcadeExecutor(script, { variables: [{ name: "$feature", type: "feature" }] });
```

**Impact:** the script errors because `$feature` is undefined.

### Pitfall 2: Compiling on every render

```typescript
// ❌ Anti-pattern
features.forEach(async (f) => { const e = await createArcadeExecutor(script, profile); });
```

```typescript
// ✅ Correct
const executor = await createArcadeExecutor(script, profile); // once, reuse per feature
```

**Impact:** recompiling per feature is slow.

### Pitfall 3: A field or the geometry was never requested

```typescript
// ❌ Anti-pattern
const e = await createArcadeExecutor("$feature.pop2000 / 1000", profile);
const { features } = await layer.queryFeatures({ where: "1=1", outFields: ["objectid"] });
e.execute({ $feature: features[0] }); // 0, silently
```

```typescript
// ✅ Correct
const { features } = await layer.queryFeatures({
  where: "1=1",
  outFields: e.fieldsUsed,
  returnGeometry: e.geometryUsed,
});
e.execute({ $feature: features[0] }); // 1211.537
```

**Impact:** measured on the USA sample service: the missing field arrives as `null` and the
expression returns 0, a believable wrong value with no error. `Area()` without geometry also
returns 0.

## When to Read references/

| If you need... | Read |
|---|---|
| Executor / profile signatures | `references/api-detail.md` |
| Popup / label / renderer expression examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-popup-templates` — expressionInfos in popups
- `arcgis-visualization` — valueExpression in renderers
- `arcgis-layers` — the data the expressions read

## Reference Samples

- [Arcade in popups](https://developers.arcgis.com/javascript/latest/sample-code/)
- [Arcade renderer](https://developers.arcgis.com/javascript/latest/sample-code/visualization-arcade/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12 (18 checks in `tests/runtime/casos/arcgis-arcade.ts`):
  every 5.1 value holds. Added: label formatting tags (`<BOL>`, `<CLR>`, mixed styles), measured in pixels; the
  `form-dynamic-choice` profile and its variables; `GetEnvironment().version` measured as `"1.36"`.

- **0.2.0** (2026-10-27): SDK 5.1. Removed the false "field name case" pitfall (Arcade field names
  are case-insensitive, measured); missing fields or geometry return 0 silently; `isAsync` /
  `executeAsync`; `createArcadeProfile`; `cache` replaces `lruCache` (5.0); planar vs geodetic area.
  Every claim run in `tests/runtime/casos/arcgis-arcade.ts`.
- **0.1.0** (2026-05-31): Initial release.
