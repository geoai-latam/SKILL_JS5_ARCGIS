---
name: arcgis-migration-5x
description: >
  Upgrade an ArcGIS Maps SDK for JavaScript app from 4.x, 5.0 or 5.1 to 5.2 and get it
  ready for 6.0 (Q1 2027): the official @arcgis/codemod (geometry-operator-renames,
  refactor-out-esri-namespace, normalize-calcite-icon-names, plus its deprecations
  audit), the exact old → new mapping for widgets, the view popup, require(), __esri,
  AMD workers, intl bundles, MapNotesLayer, arcgis-time-slider, arcgis-measurement,
  -next components, charts and AI-component factories, and which deprecations warn in
  the console (most do not). Use this skill whenever the user upgrades, migrates or
  audits an ArcGIS JS app for deprecated APIs.
lang: en
version: 0.1.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-12-06
updated: 2026-12-06
category: core
tags:
  - migration
  - upgrade
  - deprecations
  - codemod
  - sdk-6
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Migration to 5.x (and ready for 6.0)

> **When to use:** Activate this skill whenever the user upgrades an ArcGIS JS app to 5.2, asks what 6.0 will
> remove, runs `@arcgis/codemod`, or asks why an old API is struck through in the editor.

## Overview

5.2 is the **last release with widgets, the view's own popup and UI, `require()` and `__esri`**. 6.0 (Q1 2027)
removes them. Everything still runs in 5.2, so an app can upgrade in two steps: first to 5.2 with the codemod and a
clean type check, then off every `@deprecated` API before 6.0.

- **Problem it solves:** an agent upgrading by memory writes 4.x patterns (`view.popup`, `new Legend()`,
  `xOperator.execute`, `require`) that still run in 5.2 and break in 6.0, often without a warning.
- **Who it serves:** developers maintaining 4.x/5.0/5.1 apps.
- **Pattern it teaches:** bump packages → run the codemods → audit → type-check → fix by mapping → run in a browser.
- **What it does NOT cover:** building a new app (see `arcgis-starter-app`) or each topic's new 5.2 features.

## Quick Start

```sh
# 1. Same version on every @arcgis/* package; Calcite ^5.2.0 (5.2.2 is the one map-components 5.2.12 asks for).
npm install @arcgis/core@5.2 @arcgis/map-components@5.2 @esri/calcite-components@^5.2.2
# 2. Codemods: Node 24, TypeScript files only, in place (commit first).
npx @arcgis/codemod run geometry-operator-renames src
npx @arcgis/codemod run refactor-out-esri-namespace src
npx @arcgis/codemod run normalize-calcite-icon-names src
# 3. What is still deprecated, with file:line (not in the README).
npx @arcgis/codemod deprecations audit-usages src --esri-only
# 4. The compiler is the real gate.
npx tsc --noEmit
```

Measured with 5.2.12 on a fixture: the audit listed 20 usages in 5 categories (widgets, geometry engine, codemod
quick-fixes, Maps SDK, translation utils); after the three codemods 12 remained, all of them manual migrations.

## Decision Tree

1. **Where does the app come from?**
   - 4.x AMD (`require(["esri/Map"], …)`, `esri/` paths) → ESM `@arcgis/core/*.js` imports or, on the CDN,
     `$arcgis.import()`. The codemod does not do this.
   - 4.x ESM with widgets → map components (`<arcgis-map>`, `<arcgis-legend>`…), then the 5.2 list below.
   - 5.0 / 5.1 → codemods + the 5.2 mapping.
2. **TypeScript?** Yes → codemods + `tsc` + the audit. No → the codemod does nothing on `.js`; use the audit
   (it reads JS too) and the mapping table by hand.
3. **Anything beta in use** (`popupElement`, `SketchLayer`, `-next` components, AI components)? Pin exact versions.

**Default:** fix every `@deprecated` the compiler reports; do not wait for console warnings.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
import type Geometry from "@arcgis/core/geometry/Geometry.js"; // instead of __esri.Geometry
import SketchLayer from "@arcgis/core/layers/SketchLayer.js"; // instead of MapNotesLayer (beta)
```

### Dynamic Imports (CDN)

```javascript
// Instead of require(["esri/Map", "esri/views/MapView"], (Map, MapView) => { … })
const [Map, FeatureLayer] = await $arcgis.import([
  "@arcgis/core/Map.js",
  "@arcgis/core/layers/FeatureLayer.js",
]);
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend"; // replaces new Legend({ view })
import "@arcgis/map-components/components/arcgis-time-bar"; // replaces arcgis-time-slider
```

## Key Concepts

### Concept 1: What changes in 5.2 and what 6.0 removes

| Old (still runs in 5.2) | New | Warns in console? (5.2.12) |
|---|---|---|
| `new Legend({ view })` and other widgets | `<arcgis-legend>` etc. | yes, once per widget |
| `view.popup`, `view.popupEnabled` | `el.popupElement` (beta, needs `popup-component-enabled`), `el.popupDisabled` | no |
| `view.openPopup()` / `closePopup()` | `el.openPopup()` / `el.closePopup()` | no |
| `view.ui.add()`, `widthBreakpoint` | slots on the component; `ResizeObserver` | no |
| `xOperator.execute/executeMany/load/isLoaded` | `xExecute`, `xExecuteMany`, `xLoad`, `xIsLoaded` | yes |
| `__esri.X` | `import type X from "@arcgis/core/…"` | compile-time only |
| `require([...])` on the CDN | `$arcgis.import()` | no |
| `esriConfig.workers.*` (AMD) | ESM worker + `workers.open(url, { isESM: true })` | no |
| `intl.createJSONLoader/fetchMessageBundle` | `fetch()` or an i18n library | no |
| `MapNotesLayer` | `SketchLayer` (beta) | yes |
| `<arcgis-time-slider>` | `<arcgis-time-bar>` + `<arcgis-time-bar-slider>` | yes |
| `<arcgis-measurement>` | per-tool components or `<arcgis-exploratory-analysis>` (beta) | **removed**: tag never upgrades |

Charts renames, `-next` components and AI-component classes are in `references/api-detail.md`.

### Concept 2: The codemod, measured

`@arcgis/codemod` 5.2.12 has three codemods and a `deprecations` command the README does not mention
(`audit-usages`, `audit-definitions`). It needs **Node 24**, edits **`.ts`/`.tsx` only**, honors `.gitignore`, has
no dry run, and writes imports **without** the `.js` extension (`@arcgis/core/geometry/Geometry`): add it back if
your house style or Node resolution needs it. What it did on a fixture is in `references/examples.md`.

### Concept 3: Finding deprecations

Three sources, from most to least complete: the **type checker** (`@deprecated` tags: struck through in the editor,
listed by `deprecations audit-usages`), the **codemod audit** (also reads plain JS), and the **console**
(`🛑 DEPRECATED - …` from core, `[arcgis-time-slider]: Deprecated since 5.2…` from components). Measured: of 13
deprecated runtime APIs exercised, only 4 warned. A clean console proves nothing.

### Concept 4: Beta replacements

`popupElement`, `SketchLayer`, `arcgis-exploratory-analysis`, the `-next` components and all of
`@arcgis/ai-components` are `@beta`: they may change in 6.0. Pin `5.2.12` and re-test on upgrade.

## Common Pitfalls (Top 3)

### Pitfall 1: Trusting a clean console

```typescript
// ❌ Anti-pattern: "no warnings, so nothing to migrate"
view.popupEnabled = false;
view.popup?.close();
view.ui.add("panel", "top-right");
```

```typescript
// ✅ Correct: the component owns the popup and the UI slots
const el = document.querySelector("arcgis-map")!;
el.popupDisabled = true;
await el.closePopup();
```

**Impact:** measured with 5.2.12: `popupEnabled`, `view.popup`, `view.openPopup()`, `view.ui`, `widthBreakpoint`,
`esriConfig.workers`, `intl` bundles and CDN `require()` all ran **without any deprecation warning**. Only the
compiler and the audit see them.

### Pitfall 2: Turning on the popup component after the view is ready

```typescript
// ❌ Anti-pattern
const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
el.popupComponentEnabled = true; // too late
await el.openPopup({ title: "Lote 7", location: el.view.center });
```

```html
<!-- ✅ Correct: the attribute is there when the view is created -->
<arcgis-map popup-component-enabled item-id="…"></arcgis-map>
```

**Impact:** measured: set as a property after `viewOnReady()`, `popupElement` existed but `openPopup()` left it
`open=false`; with the attribute in the markup it opened (`open=true`). Without either, `popupElement` is `null`.

### Pitfall 3: Expecting the codemod to finish the job

```typescript
// ❌ Anti-pattern: README example; bufferOperator has no `Options` type
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: bufferOperator.Options = { unit: "meters" };
```

```typescript
// ✅ Correct: what the codemod writes when the source used the real type name (ExecuteOptions)
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: BufferExecuteOptions = { unit: "meters" };
```

**Impact:** measured: from the README's input the codemod emitted `import { type Options, … }`, which fails with
TS2305. It did not touch widgets, popup, workers, intl, `MapNotesLayer` or calcite icons set from TS
(`el.icon = "zoomInFixed"`, `setAttribute`, template strings): only JSX attributes. Always run `tsc` and the audit after.

## Upgrade Checklist

- [ ] Commit; same `5.2.x` on every `@arcgis/*` package; `@esri/calcite-components@^5.2.2`; Node 24 for the codemod.
- [ ] Run the three codemods, then `npx tsc --noEmit` and fix what they broke.
- [ ] `npx @arcgis/codemod deprecations audit-usages --esri-only`: work the list down to zero.
- [ ] Widgets → components; `view.ui` → slots; view popup → `popup-component-enabled` + component methods.
- [ ] `require` → `$arcgis.import`; AMD workers → ESM; `intl` bundles → `fetch()`.
- [ ] `<arcgis-time-slider>` → `<arcgis-time-bar>`; `<arcgis-measurement>` → per-tool components.
- [ ] Run the app in a real browser and read the console; check the beta APIs you adopted.

## When to Read references/

| If you need... | Read |
|---|---|
| The full old → new table (charts, `-next`, AI components, intl, workers, sketch options) | `references/api-detail.md` |
| Before/after of each codemod, an AMD → ESM rewrite, widget → component rewrites | `references/examples.md` |
| More pitfalls (10, measured) | `references/pitfalls.md` |

## Related Skills

- `arcgis-core-maps` — the `<arcgis-map>` component the migrated app is built on
- `arcgis-geometry-operations` — the renamed operators in depth
- `arcgis-widgets-ui` — component equivalents of the widgets
- `arcgis-time-animation` — the time bar component
- `arcgis-map-tools` — the per-tool measurement components
- `arcgis-charts` — charts renames
- `arcgis-ai-components` — AI components (factories → classes)
- `arcgis-calcite` — Calcite 5.2 deprecations and icon names
- `arcgis-ai-dev-tooling` — docs MCP and validation workflow for an agent doing the upgrade

## Reference Samples

- [Release notes 5.2](https://developers.arcgis.com/javascript/latest/release-notes/)
- [@arcgis/codemod on npm](https://www.npmjs.com/package/@arcgis/codemod)
- [Components transition plan](https://developers.arcgis.com/javascript/latest/components-transition-plan/)

## Changelog

- **0.1.0** (2026-12-06): Initial release, SDK 5.2.12. Codemod 5.2.12 run on a TypeScript fixture (before/after
  recorded, audit 20 → 12 usages); `tests/runtime/casos/arcgis-migration-5x.ts` measures which deprecated APIs warn
  in the console (4 of 13), the popup component attribute timing, and the 5.2 CDN (`require` silent,
  `arcgis-measurement` undefined).
