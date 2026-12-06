# Agent Guide: arcgis-editing

Quick-reference for editing features (SDK 5.2). Read before CRUD work.

## Quick Decision Tree

1. **Turnkey UI?** → `arcgis-editor` component.
2. **Programmatic CRUD?** → `layer.applyEdits({ addFeatures, updateFeatures, deleteFeatures })`.
3. **Attachments?** → `addAttachment` / `queryAttachments` (if supported).
4. **Prefilled create form (5.2)?** →
   `editor.startCreateFeaturesWorkflowAtFeatureEdit({ initialFeature })`.
5. **Edits done outside the SDK (5.2)?** → `FeatureService.addEditOperation(results)` emits `apply-edits`.

## Setup Checklist

- [ ] `await layer.load()` and check `editingEnabled` + `capabilities.operations` before editing.
- [ ] Updates/deletes must include `OBJECTID`.
- [ ] Inspect `result.*FeatureResults[].error` for partial failures.
- [ ] Use `arcgis-editor` (not the deprecated `Editor` widget) for new apps.

## Anti-patterns (one-liner reminders)

- ❌ Ignoring per-edit `error` fields.
- ❌ Editing a layer without checking capabilities.
- ❌ Updates without the `objectIdField` value.
- ❌ Trusting `ok` on deletes of ids that may not exist, or on unknown field names.
- ❌ `EditorViewModel.featureFormViewModel` and `useLegacyCreateTools` (deprecated in 5.2).

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — applyEdits / editor / attachments
- `references/examples.md` — CRUD + attachments
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-apply-edits.ts`, `snippet-editor-component.ts`
