# `arcgis-coding-components` contra el SDK 5.2.12 — aporta (v0.3.0)

**Veredicto:** aporta. Nada de lo que enseña está deprecado ni cambió en 5.2; los siete casos medidos dan los mismos
mensajes. Se suma lo único nuevo que toca al usuario de la skill (`FieldsDefinitionMetadata.title`) y se re-verificó
qué componentes son públicos.

## Lo que estaba mal para 5.2

- Solo versiones: frontmatter, descripción, CDN 5.1 → 5.2, "Measured with 5.1.27" y "on by default in 5.1"
  (ahora "since 5.1").

## Lo que se añadió (5.2)

- Concepto 1: una definición de `$feature` como `{ title, fields }` (`FieldsDefinitionMetadata`, 5.2), con ejemplo.
- Re-verificado en los `.d.ts` 5.2.12: `arcgis-sql-expression-editor`, `arcgis-sql-layer-editor`,
  `arcgis-code-editor`, `arcgis-code-viewer` y el nuevo `arcgis-code-editor-shell` siguen `@internal`. La única
  deprecación de 5.2 (`getTestResult()` → `testRun()`) es de métodos `@internal`: se dice que no hay forma pública
  de correr el script desde código.
- Evals: 3 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-coding-components.ts`, 9/9 en verde, Chromium)

- Iguales a 5.1.27: campo real 0 diagnósticos; `$feature.NO_EXISTE` → "Invalid property identifier, expecting objectid
  | area | state_name | …"; `1 +` → "Unexpected end of Arcade expression."; sin perfil, los dos → "'$feature' is not
  defined."; perfil `labeling` → "'FeatureSetByName' is not defined. | '$map' is not defined."; en `popup` sin `$map`
  definido → "'$map' is not defined.".
- 5.2, `$feature: { title: "Predios de prueba", fields: [state_name, pop2000] }`: `$feature.pop2000` 0 diagnósticos;
  `$feature.sub_region` → "Invalid property identifier, expecting state_name | pop2000.".
- El `title` no aparece en el DOM del editor con el panel de variables cerrado (no se abrió el panel).

## No medido

- El panel de variables abierto con el `title` (requiere interacción con la UI del editor).
- El asistente de Arcade (requiere sesión de ArcGIS Online con IA).
