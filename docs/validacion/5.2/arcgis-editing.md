# `arcgis-editing` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Todo lo medido de `applyEdits` en 5.1 da lo mismo en 5.2; faltaba la API nueva del
editor y `FeatureService.addEditOperation`. Caso `tests/runtime/casos/arcgis-editing.ts`: **14/14 en verde**.

## Lo que estaba mal

- Frontmatter, descripción y paquetes en 5.1; "measured with 5.1.27" en el Concepto 2 y en pitfalls (ahora 5.2.12).
- No avisaba de los deprecados de 5.2: `useLegacyCreateTools` del editor y
  `EditorViewModel.featureFormViewModel` (→ `formViewModel`).

## Lo que se añadió

- Editor 5.2: `activateSelectionTool()`, `startCreateFeaturesWorkflowAtFeatureEdit({ initialFeature })`,
  `useViewOptions` (beta), `formViewModel`.
- `FeatureService` (5.2): `addEditOperation(serviceEditResults, versionIdentifier?)` y los eventos `apply-edits` y
  `update-moment`. Sección nueva en `api-detail` con entrada en el índice.
- Ejemplo 4, AGENTS, evals EN/ES.

## Medido (Chromium, 5.2.12)

- Sin cambios respecto de 5.1: `addFeatureResults[0].objectId=3`; update sin OBJECTID → error en el resultado, sin
  excepción; lote mixto no transaccional (1 ok, 1 error); mayúsculas del atributo no importan; campo inexistente se
  ignora; Web Mercator en capa 4326 se reproyecta (-74.0806, 4.6000); z en capa sin z lanza; sin `refresh()` el
  layerView ve 3; `editingEnabled=false` lanza.
- Editor: `useViewOptions=false`, `useLegacyCreateTools=false`; `activateSelectionTool('rectangle')` →
  `SelectionOperation`; `startCreateFeaturesWorkflowAtFeatureEdit` → `activeWorkflow=create-features`;
  `formViewModel` es `BatchAttributeFormViewModel`.
- `FeatureService` sobre el servicio Wildfire (3 capas): `addEditOperation` emitió `apply-edits` con `layerId=0`
  sin llamar a `applyEdits` ni escribir en el servicio.

## No medido

- `update-moment` y `versionIdentifier` (hace falta un servicio versionado o con sincronización).
- Escrituras reales contra un servicio: el caso solo escribe en capas en cliente.

## Hallazgo para el inventario

- `formViewModel` del editor es un `BatchAttributeFormViewModel` incluso en un flujo de creación de una feature.

## Verificación

`check-code-blocks`: 33 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
