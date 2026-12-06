# Agent Guide: arcgis-map-tools

Quick-reference for interactive tools (SDK 5.2). Read before adding sketch/measure/snap.

## Quick Decision Tree

1. **Draw/edit?** → `arcgis-sketch` (adds its own "Sketch Layer").
2. **Measure?** → 2D: `*-measurement-2d`; 3D: `direct-line`/`area` `*-3d`; several: `arcgis-exploratory-analysis`
   (beta); code: measurement analyses. `arcgis-measurement` no longer exists (removed in 5.2).
3. **Snap?** → `snappingControls.snappingOptions = sketch.snappingOptions` + `featureSources`; or (5.2, beta)
   `view.options.snapping` + `useViewOptions = true` on sketch/editor.

## Setup Checklist

- [ ] The map has a basemap or a layer (an empty map never gets ready).
- [ ] Share one `SnappingOptions` between sketch and snapping controls.
- [ ] Add `FeatureSnappingLayerSource` for feature snapping.
- [ ] Match the measurement variant to the view; set `unit` explicitly if reports read it.
- [ ] Persist sketch output with `applyEdits` if needed.

## Anti-patterns (one-liner reminders)

- ❌ Assuming snapping controls drive the sketch (separate objects, measured).
- ❌ 3D measurement on a 2D map (`state: "unsupported"`).
- ❌ Assuming sketch saves to the service.
- ❌ `arcgis-measurement` (removed in 5.2: the import breaks the build).
- ❌ Setting `view.options` and forgetting `useViewOptions` (default `false`).

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — components, analyses, snapping defaults
- `references/examples.md` — snapping, fixed units, measure in code
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-tools.ts`
