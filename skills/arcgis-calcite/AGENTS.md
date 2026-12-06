# Agent Guide: arcgis-calcite

Quick-reference for Calcite 5.2 around ArcGIS map components 5.2.

## Quick Decision Tree

1. **Version?** `@esri/calcite-components@^5.2.2` (peer of map-components 5.2.12). On the CDN the SDK script
   already registers `calcite-*`.
2. **Layout?** `calcite-shell` > `calcite-shell-panel slot="panel-start"` > `calcite-action-bar slot="action-bar"`
   and `calcite-panel`; map in the default slot.
3. **Theme?** `color-scheme` (+ `light-dark()` for custom tokens). Not `calcite-mode-*`.
4. **Collapsible?** `calcite-block-group` + `calcite-block expandable`. Not accordion / block-section / `collapsible`.
5. **Inline edit?** `calcite-input*` with `inline-edit`. Not `calcite-inline-editable`.
6. **Icons?** kebab-case (`arrow-left-10`, `3d-glasses`).
7. **Keyboard map access?** `popup-component-enabled` → Shift+Alt+O focus region, Enter selects.

## Setup Checklist

- [ ] One Calcite version, matching the SDK.
- [ ] One import per `calcite-*` tag used (npm).
- [ ] `color-scheme` on `:root`; brand colors with `light-dark()`.
- [ ] Every `calcite-action` has `text`; icon-only buttons have `label`.
- [ ] `<html lang>` set (and `dir` for RTL); components in panels have `reference-element`.
- [ ] No deprecated Calcite 5.2 tags/props (they render silently).

## Anti-patterns (one-liner reminders)

- ❌ `class="calcite-mode-dark"`: deprecated, silent; use `color-scheme: dark`.
- ❌ `calcite-accordion`, `calcite-block-section`, `calcite-inline-editable`, dropdown `type="hover"`: render with
  no warning, deprecated.
- ❌ `calcite-block collapsible`: the one that warns; use `expandable`.
- ❌ `icon="i3dGlasses"`: fails to load; `3d-glasses` works.
- ❌ Relying on Shift+Alt+O without a popup component: the shortcut stays off.
- ❌ A second Calcite script/version next to the SDK.
- ❌ Hunting an `expandDisabled` warning in your code: it comes from the SDK's popup.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — versions, layout props, tokens, deprecations, icons, focus region, localization
- `references/examples.md` — shell with panels, theme toggle, block group, inline edit, focus region, `lang`
- `references/pitfalls.md` — 9 measured pitfalls
- `scripts/snippet-shell-layout.ts`, `scripts/snippet-theme.ts`, `scripts/snippet-focus-region.ts`
