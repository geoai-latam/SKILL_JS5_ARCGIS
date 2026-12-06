# API Reference: Calcite Design System

> Checked against `@esri/calcite-components` 5.2.2 (`dist/components/<tag>/customElement.d.ts`) and
> `@arcgis/map-components` 5.2.12. "Measured" = `tests/runtime/casos/arcgis-calcite.ts`.

## Table of Contents

- [Versions and loading](#versions-and-loading)
- [Layout components](#layout-components)
- [Theming tokens](#theming-tokens)
- [Deprecated in Calcite 5.2](#deprecated-in-calcite-52)
- [New in Calcite 5.2 worth using](#new-in-calcite-52-worth-using)
- [Icons](#icons)
- [Map focus region](#map-focus-region)
- [Localization](#localization)

---

## Versions and loading

| SDK | Calcite | Source |
|---|---|---|
| 5.2.x | `^5.2.0`; map-components 5.2.12 has peer `@esri/calcite-components: ^5.2.2` | Calcite 5.2 release notes, `package.json` |
| 5.1.x | `^5.1.1` | Calcite 5.2 release notes |

- npm: `import "@esri/calcite-components/components/<tag>"` (export `./components/*` →
  `dist/components/*/index.js`). One import per tag; nested tags you use need their own import.
- Assets (icons JSON, `t9n` messages) load from `https://js.arcgis.com/<version>/…` by default;
  `setAssetPath(path)` from `@esri/calcite-components` to self-host (copy `dist/cdn/assets`).
- Global CSS: `@esri/calcite-components/main.css` (export `./main.css`). Measured: with map components and Calcite
  components imported, `--calcite-color-foreground-1` already resolved before importing it.
- CDN: `https://js.arcgis.com/5.2/` registers `calcite-*` along with the map components.

## Layout components

| Tag | Key props / slots |
|---|---|
| `calcite-shell` | slots: default (the map), `header`, `footer`, `panel-start`, `panel-end`, `panel-top`, `panel-bottom`, `dialogs`, `alerts`, `sheets` |
| `calcite-shell-panel` | `collapsed`, `display-mode`, `position` (`start`/`end`), `resizable`, `width`, `layout`; slot `action-bar` |
| `calcite-action-bar` | `expanded`, `expand-toggle-disabled` (5.2), `overflow-mode` (`collapse`/`wrap`/`none`, 5.2), `layout`, `position` |
| `calcite-action` | `text` (required for a11y), `icon`, `active`, `indicator`, `disabled` |
| `calcite-panel` | `heading`, `description`, `closable`, `closed`, `collapsible`, `collapsed`, `collapse-direction` (5.2), `loading` |
| `calcite-block-group` | `expand-mode` (`single`/`single-persist`/`multiple`, 5.2) |
| `calcite-block` | `heading`, `description`, `expandable` (5.2), `expanded`, `icon-start`; events `calciteBlockExpand`, `calciteBlockCollapse` |
| `calcite-input` / `-text` / `-number` | `inline-edit` (`true` or `"controls-disabled"`, 5.2), `inline-editing`, `inlineEditingBeforeConfirm` |

5.2 also adds a dialog role and focus trap to `calcite-panel`/`calcite-flow-item` when `closable`.

## Theming tokens

`:root { color-scheme: light; --calcite-color-surface-1: light-dark(#f7f7f7, #212121); … }` in `main.css`.

| Token (sample) | Light | Dark |
|---|---|---|
| `--calcite-color-foreground-1` | `#ffffff` | `#2b2b2b` (measured `rgb(43,43,43)`) |
| `--calcite-color-surface-1` | `#f7f7f7` | `#212121` |
| `--calcite-color-brand` | override with `light-dark()` | |

`.calcite-mode-auto { color-scheme: light dark }`, `.calcite-mode-dark { color-scheme: dark }`,
`.calcite-mode-light { color-scheme: light }`: these three rules are all the classes do in 5.2.

## Deprecated in Calcite 5.2

| Item | Tag in `.d.ts` | Replacement |
|---|---|---|
| `calcite-accordion` | `@deprecated in v5.2.0, removal target v7.0.0` | `calcite-block-group` |
| `calcite-accordion-item` | same | `calcite-block` |
| `calcite-block-section` | same | `calcite-block` |
| `calcite-inline-editable` (+ 9 CSS props) | same | `calcite-input*` with `inline-edit` |
| `calcite-block.collapsible` | same | `expandable` |
| `--calcite-block-collapsible-icon-color(-hover)`, `--calcite-block-…` background | same | `--calcite-block-expandable-icon-color(-hover)`, `--calcite-block-background-color` |
| `calcite-dropdown` `type="hover"` | "[Deprecated] The `"hover"` value is deprecated in 5.2.0" | `"click"` |
| `calcite-action-bar.expandDisabled` | `removal target v6.0.0` | `expandToggleDisabled` |
| `calcite-action-bar` overflow-actions-disabled | `removal target v7.0.0` | `overflowMode="none"` |
| `calcite-segmented-control.appearance` | `removal target v6.0.0` | `selectionAppearance` (coming in 6.0) |
| `LegacyKebabCaseIcon` type | `removal target v7.0.0` | `KebabCaseIcon` / `CamelCaseIcon` |
| `calcite-mode-*` classes | release notes | `color-scheme`, `light-dark()` |

Older deprecations still around (removal v6): `calciteBlockOpen/Close/BeforeOpen/BeforeClose` → `calciteBlockExpand`
/`calciteBlockCollapse`; `calcite-block-section.open` → `expanded`.

Runtime warnings (measured): only `collapsible` and `expandDisabled` logged
(`[block] - The [collapsible] property is deprecated and will be removed in v7. Use "expandable" instead.`). The
`expandDisabled` warning appeared from the SDK's own popup after `view.openPopup()`, not from app code.

## New in Calcite 5.2 worth using

`inline-edit` on inputs, `scale` on `calcite-menu`/`-menu-item`, `overflow-mode` and `expand-toggle-disabled` on the
action bar, `expand-mode` on block groups with nested blocks, `collapse-direction` on panel/flow item, keyboard
interaction on `calcite-tile` with `href`, RTL fixes (slider, input time picker), high-contrast switch.

## Icons

`icon` props are typed `IconName = LegacyKebabCaseIcon | KebabCaseIcon | CamelCaseIcon` (from `@esri/calcite-ui-icons`).
Asset files are camelCase (`arrowLeft1016.json`, `i3DGlasses24.json`).

| Written | Measured in 5.2.2 |
|---|---|
| `arrow-left-10` (kebab) | draws |
| `arrowLeft10` (camel) | draws |
| `arrow-left10` (legacy kebab) | draws |
| `3d-glasses` / `i3DGlasses` | draws |
| `i3dGlasses` | "icon failed to load" (console error) |

## Map focus region

On `arcgis-map`, `arcgis-scene`, `arcgis-link-chart` (since 5.2, not beta):

| Member | Type |
|---|---|
| `focusRegion` (read-only) | `ScreenRect \| null`, `null` while hidden (measured) |
| `focusRegionVisible` | `boolean` |
| `focusRegionShortcutEnabled` | `boolean \| undefined`; `undefined` = on only with a popup component and `popupDisabled` false |
| `arcgisViewFocusRegionSelect` | event (`FocusRegionSelectEvent`); `preventDefault()` stops the popup from opening |
| `--arcgis-focus-region-outer-border-color`, `--arcgis-focus-region-inner-border-color`, `--arcgis-focus-region-border-width` | CSS |

Keys: `Shift`+`Alt`/`Option`+`O` toggles; `Shift`+`Alt`+Up/Down resizes; Enter/Space selects. While visible, the
popup is docked with the dock button hidden.

## Localization

- Calcite: nearest `lang` attribute; translations from `assets/<component>/t9n/messages.<lang>.json`
  (e.g. action-bar `es`: `{"expand":"Expandir","collapse":"Contraer",…}`); per-instance `messageOverrides`.
- SDK: `<html lang>` or `intl.setLocale()`; `intl.fetchMessageBundle` and friends are deprecated in 5.2 for app strings.
- RTL: `dir="rtl"` on `<html>` or a container.
