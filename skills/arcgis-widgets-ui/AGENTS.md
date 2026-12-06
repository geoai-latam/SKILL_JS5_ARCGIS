# Agent Guide: arcgis-widgets-ui

Quick-reference for core map UI on SDK 5.2. Read before adding legends, search, and the like.

## Quick Decision Tree

1. **New app?** → Map Components (`arcgis-legend`, `arcgis-layer-list`, `arcgis-search`, `arcgis-basemap-gallery`).
2. **Mid-migration 4.x?** → migrate now: 5.2 is the last release with widgets and their view models.
3. **Placement?** → nested in `<arcgis-map>` with `slot="top-right"`, or outside with `reference-element="#mapId"`.
4. **Custom legend or layer list?** → `LegendModel` / `LayerListModel` (5.2), not `*ViewModel`.

## Setup Checklist

- [ ] Import every component you render: an unimported tag stays a 0 px element with no error.
- [ ] Nest it in the map with a `slot`, or bind it with `reference-element` matching the map's id exactly.
- [ ] Never `position="..."`: it is not a property, and the component falls into the default slot.
- [ ] Prefer components over `@arcgis/core/widgets/*` (removed in 6.0).
- [ ] `LayerSearchSource.searchMode`, not `exactMatch` (deprecated in 5.2).
- [ ] `-next` components are beta; in 6.0 only the suffix changes.

## Anti-patterns (one-liner reminders)

- ❌ `@arcgis/core/widgets/Legend.js` or `LegendViewModel` in a new app.
- ❌ A component outside the map with no `reference-element` (empty, no error) or a mistyped one (empty, console error).
- ❌ `position="top-right"` instead of `slot="top-right"`.
- ❌ `exactMatch` on a `LayerSearchSource`.
- ❌ `arcgis-view-popover` (5.2, `@internal`).

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — component attributes, `-next` components, models, widget table
- `references/examples.md` — placement + binding + search sources
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-widgets.ts`
