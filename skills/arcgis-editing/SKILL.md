---
name: arcgis-editing
description: >
  Edit feature data with the ArcGIS Maps SDK for JavaScript 5.2: the arcgis-editor
  component for a full editing UI (5.2 selection tools, prefilled create workflow,
  view options), FeatureLayer.applyEdits for programmatic add/update/delete, which
  reports failures per edit instead of rejecting, and attachment handling. Use this skill whenever the user
  creates, updates, or deletes features, builds an editing experience, or manages
  feature attachments.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: interaction
tags:
  - editing
  - applyedits
  - editor
  - attachments
  - crud
requires:
  - arcgis-layers
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Editing

> **When to use:** Activate this skill whenever the user creates/updates/deletes features, builds
> an editing UI, or manages attachments.

## Overview

Editing persists feature changes to a service. Use the editor component for UI, or applyEdits in code.

- **Problem it solves:** create/update/delete (CRUD) on editable feature services.
- **Who it serves:** developers building data-collection and maintenance apps.
- **Pattern it teaches:** `arcgis-editor` for turnkey UI; `applyEdits` for programmatic control.
- **What it does NOT cover:** drawing geometry (see `arcgis-interaction`) or forms (see `arcgis-tables-forms`).

## Quick Start

```typescript
const result = await layer.applyEdits({ addFeatures: [graphic] });
console.log(result.addFeatureResults[0].objectId);
```

## Decision Tree

1. **Want a ready-made editing UI?**
   - Yes → `arcgis-editor` component.

2. **Need programmatic control / custom UI?**
   - Yes → `layer.applyEdits({ addFeatures, updateFeatures, deleteFeatures })`.

3. **Editing files/photos on features?**
   - Yes → `layer.addAttachment` / `queryAttachments`.

**Default:** `arcgis-editor` for standard workflows; `applyEdits` for custom logic.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
```

### Dynamic Imports (CDN)

```javascript
const FeatureLayer = await $arcgis.import("@arcgis/core/layers/FeatureLayer.js");
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-editor";
```

## Key Concepts

### Concept 1: applyEdits

`layer.applyEdits({ addFeatures, updateFeatures, deleteFeatures })` resolves to result arrays; each
item has `objectId` and `error`. Measured with 5.2.12 on a client-side layer (same results as 5.1.27):

- A bad edit **does not reject the promise**: it comes back as `error` in its result ("Identifier
  fields: OBJECTID missing", "Feature with object id 9999 missing").
- It is **not transactional**: in a batch with one valid and one invalid update, the valid one is
  applied. For a service, `applyEdits(edits, { rollbackOnFailureEnabled: true })` asks for
  all-or-nothing (not measured here).
- **Silent successes:** deleting an `objectId` that does not exist returns `ok`; an attribute whose
  name is not a field (`ESTADO`) is dropped and the update still returns `ok`. Field names are
  matched case-insensitively (`status` updated `STATUS`).
- The whole call **rejects** only for layer-level problems: `editingEnabled: false` ("Editing is
  disabled for layer") or z-values on a layer without z.
- Geometry in another spatial reference is projected for you (a 3857 point was stored in 4326 at
  `-74.0806, 4.6000`), and the layer view updates without `refresh()` (2 → 3 features; one `edits`
  event).
- Edits made outside the SDK (your own REST call, a backend): `FeatureService.addEditOperation(results)` (5.2)
  announces them as if `applyEdits` had run. Measured on a public service: it emitted `apply-edits` (`layerId: 0`)
  without sending any request.

### Concept 2: The editor component

`arcgis-editor` replaces the `Editor` widget (deprecated since 5.0). Bind it with
`reference-element`; with `layerInfos` unset it edits every editable layer of the map (measured:
`state === "ready"`). It also has `startUpdateFeaturesWorkflow`, merge and split workflows, and
the snapping grid controls (`hide-snapping-controls-elements-grid-*`, 5.1). New in 5.2, measured with 5.2.12:

- `activateSelectionTool("rectangle" | "lasso" | …)` returns a `SelectionOperation` (measured), like
  `arcgis-selection-toolbar`.
- `startCreateFeaturesWorkflowAtFeatureEdit({ initialFeature })` opens the form for a feature you prefilled
  (measured: `activeWorkflow.type === "create-features"`).
- `useViewOptions` (beta, default `false`) takes snapping, tooltips and units from `view.options`
  (see `arcgis-map-tools`). `useLegacyCreateTools` is deprecated (default `false`).
- `EditorViewModel.featureFormViewModel` is deprecated for `formViewModel`, typed
  `BatchAttributeFormViewModel | FeatureFormViewModel`. Measured: in that create workflow it was a
  `BatchAttributeFormViewModel`, so check the type before using `FeatureFormViewModel` members.

### Concept 3: Attachments

When `layer.capabilities.data.supportsAttachment` is true, use `addAttachment(feature, form)` (a
`FormData` or `<form>`) and `queryAttachments({ objectIds })`, which resolves to
`{ [objectId]: AttachmentInfo[] }`.

## Common Pitfalls (Top 3)

### Pitfall 1: Ignoring per-edit errors

```typescript
// ❌ Anti-pattern
await layer.applyEdits({ updateFeatures }); // assume success
```

```typescript
// ✅ Correct
const r = await layer.applyEdits({ updateFeatures });
r.updateFeatureResults.forEach((res) => { if (res.error) console.error(res.error); });
```

**Impact:** measured: an update with a missing id resolves normally; only its result carries the
error. A `try/catch` around `applyEdits` does not see it.

### Pitfall 2: Editing a non-editable layer

```typescript
// ❌ Anti-pattern
await layer.applyEdits({ addFeatures }); // service has no create capability
```

```typescript
// ✅ Correct
await layer.load();
if (layer.editingEnabled && layer.capabilities?.operations?.supportsAdd) await layer.applyEdits({ addFeatures });
```

**Impact:** measured on a MapServer layer: `supportsAdd`, `supportsUpdate`, `supportsEditing` and
`editingEnabled` are all `false`. With `editingEnabled: false` the call rejects with "Editing is
disabled for layer".

### Pitfall 3: Updating without the objectId

```typescript
// ❌ Anti-pattern
const g = new Graphic({ attributes: { STATUS: "done" } }); // no OBJECTID
await layer.applyEdits({ updateFeatures: [g] });
```

```typescript
// ✅ Correct
const g = new Graphic({ attributes: { [layer.objectIdField]: 42, STATUS: "done" } });
await layer.applyEdits({ updateFeatures: [g] });
```

**Impact:** measured: no exception; the result says "Identifier fields: OBJECTID missing" and no
row changes. Use `layer.objectIdField`: it is not always `OBJECTID` (`FID`, `objectid`).

## When to Read references/

| If you need... | Read |
|---|---|
| applyEdits / editor / attachments | `references/api-detail.md` |
| CRUD + attachment examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-tables-forms` — attribute forms for editing
- `arcgis-interaction` — draw geometries to edit
- `arcgis-layers` — the editable FeatureLayer

## Reference Samples

- [applyEdits](https://developers.arcgis.com/javascript/latest/sample-code/editing-applyedits/)
- [Editor component](https://developers.arcgis.com/javascript/latest/sample-code/editor-basic/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12 (14 checks in `tests/runtime/casos/arcgis-editing.ts`): all
  applyEdits results are identical to 5.1.27. Added the 5.2 editor API, measured: `activateSelectionTool`,
  `startCreateFeaturesWorkflowAtFeatureEdit`, `useViewOptions` (beta), `useLegacyCreateTools` deprecated, and
  `formViewModel` (a `BatchAttributeFormViewModel` in a create workflow) replacing `featureFormViewModel`. Added
  `FeatureService.addEditOperation` (emitted `apply-edits` without a request).

- **0.2.0** (2026-10-27): SDK 5.1. The code ran; two extended pitfalls were false: geometry in another spatial
  reference is projected for you (not misplaced or rejected) and the layer view updates without `refresh()`.
  Replaced by what does fail silently: deleting a missing id returns `ok`, unknown fields are dropped with `ok`.
  Measured that bad edits never reject the promise, that batches are not transactional, and which errors do
  reject. `objectIdField` instead of a hard-coded `OBJECTID`. Run in `tests/runtime/casos/arcgis-editing.ts`.
- **0.1.0** (2026-05-31): Initial release.
