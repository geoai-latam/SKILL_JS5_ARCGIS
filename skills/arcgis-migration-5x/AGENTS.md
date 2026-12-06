# Agent Guide: arcgis-migration-5x

Quick-reference for upgrading an ArcGIS JS app to 5.2 and preparing it for 6.0 (Q1 2027).

## Quick Decision Tree

1. **4.x AMD / `require`?** → ESM imports (`@arcgis/core/*.js`) or `$arcgis.import()` on the CDN. By hand.
2. **TypeScript?** → `npx @arcgis/codemod run <name>` with `geometry-operator-renames`,
   `refactor-out-esri-namespace`, `normalize-calcite-icon-names` (Node 24).
3. **Anything left?** → `npx @arcgis/codemod deprecations audit-usages src --esri-only` + `npx tsc --noEmit`.
4. **Widgets / `view.ui` / view popup?** → components, slots, `popup-component-enabled` in the markup.
5. **Removed, not deprecated:** `arcgis-measurement`, AI-component factories, `arcgis-popup.fetchFeatures()`.

## Setup Checklist

- [ ] Every `@arcgis/*` on the same 5.2.x; `@esri/calcite-components@^5.2.2` (peer of map-components).
- [ ] Codemods run and `tsc --noEmit` clean.
- [ ] Audit reports 0 usages, or each remaining one has a ticket before 6.0.
- [ ] No `new XWidget()`, `view.ui`, `view.popup*`, `require`, `__esri`, `esriConfig.workers`, `intl` bundles.
- [ ] `<arcgis-time-slider>` → `<arcgis-time-bar>`; `<arcgis-measurement>` → per-tool components.
- [ ] Beta replacements (`popupElement`, `SketchLayer`, `-next`) pinned and re-tested.

## Anti-patterns (one-liner reminders)

- ❌ "No console warnings, so no deprecations": 9 of 13 deprecated APIs measured were silent.
- ❌ Setting `popupComponentEnabled` after `viewOnReady()`: `openPopup()` did not open (`open=false`).
- ❌ Copying `bufferOperator.Options` from the codemod README: that type never existed (TS2305 after the codemod).
- ❌ Running the codemod on `.js` or Node 22: it only edits TypeScript and asks for Node 24.
- ❌ Expecting icon names set from TS (`el.icon = "zoomInFixed"`) to be normalized: only JSX attributes are.
- ❌ `<arcgis-measurement>`: gone in 5.2; undefined on the CDN, unresolvable on npm.
- ❌ Assuming `require()` breaks on the 5.2 CDN: it still works silently; it breaks in 6.0.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — the full old → new table and the codemod CLI
- `references/examples.md` — codemod before/after, audit output, widget/popup/CDN/intl rewrites
- `references/pitfalls.md` — 10 measured pitfalls
- `scripts/snippet-popup-component.ts`, `scripts/snippet-operators.ts`, `scripts/snippet-messages.ts`
