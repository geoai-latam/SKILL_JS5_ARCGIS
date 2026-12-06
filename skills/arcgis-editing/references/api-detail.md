# API Reference: Editing

## Table of Contents

- [FeatureLayer.applyEdits](#featurelayerapplyedits)
- [arcgis-editor](#arcgis-editor)
- [FeatureService (service-level edits)](#featureservice-service-level-edits)
- [Attachments](#attachments)

---

## FeatureLayer.applyEdits

`applyEdits(edits, options?) => Promise<EditsResult>`

| Edit bucket | Type | Description |
|---|---|---|
| `addFeatures` | `Graphic[]` | New features (no OBJECTID) |
| `updateFeatures` | `Graphic[]` | Existing features (need OBJECTID) |
| `deleteFeatures` | `Graphic[] \| { objectId }[]` | Features to delete |

Result: `addFeatureResults`, `updateFeatureResults`, `deleteFeatureResults` (and the attachment
equivalents): each item has `objectId` and `error`. A bad edit is reported there, not by rejecting.

Options (`EditOptions`): `rollbackOnFailureEnabled` (all-or-nothing on a service) and `gdbVersion`.

The layer emits `edits` after each successful call; the layer view updates on its own.

Check `layer.editingEnabled` and `layer.capabilities.operations.supportsAdd/Update/Delete` first.

---

## arcgis-editor

`@arcgis/map-components/components/arcgis-editor` (replaces the deprecated `Editor` widget)

| Property | Type | Description |
|---|---|---|
| `reference-element` | `string` | The map element it edits |
| `layerInfos` | `array` | Per-layer editing config; unset = every editable layer |
| `snapping-options` | `SnappingOptions` | Snapping (5.1 adds grid controls) |
| `use-view-options` | `boolean` | 5.2, beta: snapping/tooltips/units from `view.options` (default `false`) |
| `startUpdateFeaturesWorkflow(features)` | method | Open the update workflow programmatically |
| `startCreateFeaturesWorkflowAtFeatureEdit({ initialFeature })` | method | 5.2: open the create form with a prefilled feature |
| `activateSelectionTool(name)` / `cancelSelectionTool()` | method | 5.2: start a selection tool; returns a `SelectionOperation` |
| `useLegacyCreateTools` | `boolean` | Deprecated in 5.2 |

On the view model (`viewModel` of the component), `formViewModel` replaces the deprecated `featureFormViewModel`;
it can be a `BatchAttributeFormViewModel` (measured in a create workflow) or a `FeatureFormViewModel`.

---

## FeatureService (service-level edits)

`@arcgis/core/rest/featureService/FeatureService.js`

| Member | Description |
|---|---|
| `applyEdits(serviceEdits[], options?)` | Edits across several layers of one service in one call |
| `addEditOperation(serviceEditResults[], versionIdentifier?)` | 5.2: register results of edits done elsewhere and emit `apply-edits` (measured: emitted, no request) |
| `on("apply-edits")` / `on("update-moment")` | 5.2 event payloads `FeatureServiceApplyEditsEvent` / `FeatureServiceUpdateMomentEvent` |

---

## Attachments

| Method | Description |
|---|---|
| `addAttachment(feature, formData)` | Upload a file/photo |
| `updateAttachment(feature, id, formData)` | Replace an attachment |
| `deleteAttachments(feature, ids)` | Remove attachments |
| `queryAttachments({ objectIds })` | `{ [objectId]: AttachmentInfo[] }` |

Requires `layer.capabilities.data.supportsAttachment === true`.
