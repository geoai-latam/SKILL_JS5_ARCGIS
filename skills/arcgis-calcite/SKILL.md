---
name: arcgis-calcite
description: >
  Calcite Design System 5.2 with ArcGIS map components 5.2: version pairing (SDK 5.2 with
  Calcite ^5.2.0, 5.2.2 installed), loading, and the calcite-shell / shell-panel /
  action-bar / panel layout around arcgis-map; theming with color-scheme and light-dark()
  (calcite-mode classes deprecated in 5.2); kebab-case icon names and the
  normalize-calcite-icon-names codemod; the components deprecated in Calcite 5.2
  (Accordion, Inline Editable, Block Section, Block collapsible, Dropdown hover) and
  their replacements; accessibility including the 5.2 map focus region (Shift+Alt+O);
  and localization with the lang attribute. Use this skill whenever the user builds UI
  with calcite-* components around an ArcGIS map.
lang: en
version: 0.1.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-12-06
updated: 2026-12-06
category: widgets
tags:
  - calcite
  - design-system
  - theming
  - accessibility
  - localization
requires:
  - arcgis-core-maps
packages:
  - "@esri/calcite-components@^5.2.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Calcite Design System

> **When to use:** Activate this skill whenever the user lays out an ArcGIS map app with `calcite-*` components,
> switches light/dark theme, picks icons, upgrades Calcite to 5.2, or works on accessibility and language.

## Overview

Calcite is Esri's web-component design system; the map components are built with it (the popup, layer list and
legend render `calcite-*` inside). An app adds its own shell, panels and actions around `<arcgis-map>`.

- **Problem it solves:** an agent writes Calcite 2.x/3.x markup (`calcite-mode-dark`, accordions, `collapsible`,
  `calcite-inline-editable`) or mismatches versions with the SDK.
- **Who it serves:** developers building the UI of an ArcGIS JS 5.2 app.
- **Pattern it teaches:** one Calcite version that matches the SDK, a shell layout, `color-scheme` for theme,
  kebab-case icons, `lang` for language, and the map's focus region for keyboard users.
- **What it does NOT cover:** map widgets as components (see `arcgis-widgets-ui`) or charts (see `arcgis-charts`).

## Quick Start

```typescript
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-panel";
import "@arcgis/map-components/components/arcgis-map";
```

```html
<html lang="es">
  <body style="margin:0; color-scheme: light dark">
    <calcite-shell>
      <calcite-shell-panel slot="panel-start">
        <calcite-action-bar slot="action-bar">
          <calcite-action text="Capas" icon="layers" active></calcite-action>
          <calcite-action text="Leyenda" icon="legend"></calcite-action>
        </calcite-action-bar>
        <calcite-panel heading="Capas"><!-- arcgis-layer-list --></calcite-panel>
      </calcite-shell-panel>
      <arcgis-map item-id="…" popup-component-enabled></arcgis-map>
    </calcite-shell>
  </body>
</html>
```

Measured with Calcite 5.2.2 and map components 5.2.12: the map filled the shell's default slot next to a 305 px
shell panel and its view became ready; `lang="es"` on a container turned the action bar toggle into "Contraer".

## Decision Tree

1. **Which Calcite version?** The one `@arcgis/map-components` 5.2.12 asks for: `^5.2.2` (peer). Calcite's notes
   recommend `^5.2.0` with SDK 5.2. On the CDN, the SDK's script loads Calcite: do not add another.
2. **Theme?** `color-scheme: light | dark | light dark` on `:root` or any container; custom colors with
   `light-dark(light, dark)`. Not `calcite-mode-*` classes.
3. **Collapsible content?** `calcite-block` with `expandable` (inside `calcite-block-group` with `expand-mode`), not
   Accordion or Block Section.
4. **Edit text in place?** `calcite-input`/`-text`/`-number` with `inline-edit`, not `calcite-inline-editable`.
5. **Menu?** `calcite-dropdown` with the default `type="click"`, not `"hover"`.

**Default:** shell + shell-panel + action-bar + panel, map in the shell's default slot.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import "@esri/calcite-components/components/calcite-button"; // one import per tag used
import { setAssetPath } from "@esri/calcite-components";
// Assets (icons, translations) load from https://js.arcgis.com/<version>/… by default; self-host only if needed:
setAssetPath(new URL("/calcite/assets/", location.href));
```

### Dynamic Imports (CDN)

```html
<!-- The SDK script registers calcite-* too (lazy). Do not add a separate Calcite script. -->
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@esri/calcite-components/components/calcite-shell";
```

## Key Concepts

### Concept 1: Theme with `color-scheme` and `light-dark()`

Calcite 5.2 defines its tokens with `light-dark()` (e.g. `--calcite-color-foreground-1: light-dark(#ffffff, #2b2b2b)`)
and the `calcite-mode-light/dark/auto` classes now only set `color-scheme`. They are deprecated: set `color-scheme`
yourself. Measured: `--calcite-color-foreground-1` resolved to `rgb(255,255,255)` by default and `rgb(43,43,43)`
under both `.calcite-mode-dark` and `color-scheme: dark`; the class logged no warning. `color-scheme: light dark`
follows the OS preference (light in headless Chromium).

### Concept 2: Components and properties deprecated in Calcite 5.2

| Deprecated (removal target Calcite 7) | Use | Warns (measured) |
|---|---|---|
| `calcite-accordion`, `calcite-accordion-item` | `calcite-block-group` + `calcite-block` | no |
| `calcite-block-section` | nested `calcite-block` | no |
| `calcite-inline-editable` | `calcite-input` / `-text` / `-number` with `inline-edit` | no |
| `calcite-block` `collapsible` | `expandable` | **yes** |
| `calcite-dropdown` `type="hover"` | `type="click"` (default) | no |
| `calcite-action-bar` `expand-disabled` | `expand-toggle-disabled` | yes |
| `calcite-action-bar` `overflow-actions-disabled` | `overflow-mode="none"` | — |
| `calcite-mode-*` classes | `color-scheme` | no |

All of them still render in 5.2.2 (measured heights 32–70 px). Silence is not approval: type-check against
`customElement.d.ts`, where each carries `@deprecated in v5.2.0`.

### Concept 3: Icon names

Calcite 5.2 accepts kebab-case (`arrow-left-10`), camelCase (`arrowLeft10`) and the legacy kebab form
(`arrow-left10`, type deprecated) and draws the same icon (measured). The direction is kebab-case only (Calcite
issues 14966/14967). Write kebab-case; run `npx @arcgis/codemod run normalize-calcite-icon-names` on `.tsx`.
`i3dGlasses` (the codemod README's input) fails at runtime ("icon failed to load"); `3d-glasses` and `i3DGlasses` draw.

### Concept 4: Accessibility and the map focus region (5.2)

`arcgis-map`, `arcgis-scene` and `arcgis-link-chart` have a **focus region**: a centered square that keyboard users
move the map under and then press Enter/Space to open the popup for what is inside. Show it with
`Shift`+`Alt`/`Option`+`O` or `focusRegionVisible`; read `focusRegion` (screen rect); listen to
`arcgisViewFocusRegionSelect`; style with `--arcgis-focus-region-outer-border-color`, `-inner-border-color`,
`-border-width`. The shortcut is on by default only when a popup component is in use
(`popup-component-enabled`) and `popupDisabled` is false; `focus-region-shortcut-enabled` forces it. Measured: without
the popup component the shortcut did nothing; with it, it showed a 250×250 region in a 500×360 map, and Enter fired
`arcgisViewFocusRegionSelect`. Calcite components handle their own focus and ARIA; give every `calcite-action` a
`text` and every icon-only button a `label`.

### Concept 5: Localization

Calcite components pick their language from the nearest `lang` attribute (the element's ancestors, then `<html>`)
and load their own translations; the SDK reads its locale from `<html lang>` (or `intl.setLocale()`). Measured:
`lang="es"` on a wrapping `div` gave "Contraer"; without it, "Collapse". For your own strings use `fetch()` or an
i18n library: the SDK's `intl` message bundles are deprecated in 5.2 (see `arcgis-migration-5x`). Set `dir="rtl"`
for right-to-left languages.

## Common Pitfalls (Top 3)

### Pitfall 1: Dark mode with the old class

```html
<!-- ❌ Anti-pattern: deprecated in Calcite 5.2, silent -->
<calcite-shell class="calcite-mode-dark">…</calcite-shell>
```

```css
/* ✅ Correct */
:root { color-scheme: light dark; }
.night { color-scheme: dark; }
:root { --calcite-color-brand: light-dark(#007ac2, #009af2); }
```

**Impact:** both give the same dark tokens today (measured `rgb(43,43,43)`); the class disappears in a later major
and logs nothing before then.

### Pitfall 2: Accordion and `collapsible` from older examples

```html
<!-- ❌ Anti-pattern -->
<calcite-accordion><calcite-accordion-item heading="Filtros">…</calcite-accordion-item></calcite-accordion>
<calcite-block heading="Capas" collapsible>…</calcite-block>
```

```html
<!-- ✅ Correct -->
<calcite-block-group expand-mode="single">
  <calcite-block heading="Filtros" expandable>…</calcite-block>
  <calcite-block heading="Capas" expandable expanded>…</calcite-block>
</calcite-block-group>
```

**Impact:** measured: the accordion rendered (70 px) with no warning; only `collapsible` warned
(`[block] - The [collapsible] property is deprecated…`). Listen to `calciteBlockExpand`/`calciteBlockCollapse`, not
`calciteBlockOpen`/`Close` (deprecated).

### Pitfall 3: A second Calcite next to the SDK

```html
<!-- ❌ Anti-pattern: Calcite 5.1 CDN next to SDK 5.2 -->
<script type="module" src="https://js.arcgis.com/calcite-components/5.1.1/calcite.esm.js"></script>
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

```sh
# ✅ Correct (npm): one Calcite, the one map-components 5.2.12 declares
npm install @arcgis/map-components@5.2 @esri/calcite-components@^5.2.2
```

**Impact:** custom elements register once per tag name; whichever loads first wins for every `calcite-*` on the page,
including the ones inside the SDK's popup and layer list. Not measured with two copies; the version pairing comes from
the peer dependency and Calcite's 5.2 release notes.

## When to Read references/

| If you need... | Read |
|---|---|
| Shell/panel/action-bar props, deprecations with types, tokens, focus-region API | `references/api-detail.md` |
| Full layout with action switching, theme toggle, inline edit, block group, `lang` | `references/examples.md` |
| More pitfalls (9, measured) | `references/pitfalls.md` |

## Related Skills

- `arcgis-core-maps` — the `<arcgis-map>` the shell wraps
- `arcgis-widgets-ui` — legend, layer list, search as components inside panels
- `arcgis-starter-app` — a project with Calcite wired in
- `arcgis-migration-5x` — codemods and the SDK 5.2 deprecations
- `arcgis-popup-templates` — the popup the focus region opens

## Reference Samples

- [Calcite 5.2 release notes](https://developers.arcgis.com/calcite-design-system/releases/v5-2/)
- [Calcite components](https://developers.arcgis.com/calcite-design-system/components/)
- [arcgis-map focusRegion](https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-map/#focusRegion)

## Changelog

- **0.1.0** (2026-12-06): Initial release, Calcite 5.2.2 with map components 5.2.12. Every claim verified against
  the installed `.d.ts`; `tests/runtime/casos/arcgis-calcite.ts` measures theme tokens (class vs `color-scheme`),
  that the five deprecated components still render and only `collapsible` warns, icon-name forms (`i3dGlasses`
  fails), `lang` on a container, the shell layout, and the focus region (shortcut needs the popup component, Enter
  fires the select event).
