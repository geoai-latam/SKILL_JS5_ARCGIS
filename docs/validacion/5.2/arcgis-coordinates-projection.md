# `arcgis-coordinates-projection` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Todas las mediciones de 5.1 se repiten en 5.2.12. Lo que cambió es el nombre de
las funciones de `projectOperator` (deprecadas en 5.2) y lo nuevo de transformaciones (`returnUnusable`, `isUsable`,
`isTransformationUsable()`), que trae una trampa silenciosa medida.

## Lo que estaba mal para 5.2

- La prosa, el árbol, el import de ejemplo (`import * as projectOperator`), la tabla de `api-detail.md` y el
  checklist de `AGENTS.md` enseñaban `projectOperator.load()/execute`, deprecados en 5.2. El caso de runtime también.
- El mensaje medido de "execute antes de load" cambió: `p is not a function` (5.1.27) → `l is not a function`.

## Lo que se añadió (5.2)

- Concepto 2 con los nombres `projectLoad`/`projectIsLoaded`/`projectExecute`/`projectExecuteMany`, el aviso de
  deprecación y el codemod `geometry-operator-renames`.
- Concepto 3: `returnUnusable` en `getTransformation(s)`, `GeographicTransformation.isUsable` e
  `isTransformationUsable()`. Pitfall extendido 6 con el filtro correcto. Evals: 4 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-coordinates-projection.ts`, 15/15 en verde, Chromium)

- `projectExecute` antes de `projectLoad()`: lanza `l is not a function`, `projectIsLoaded()=false`.
- `geographicTransformationUtils.getTransformations` antes de su `load()`: lanza `c is not a function`.
- Sin cambios respecto de 5.1.27: 4326 → 3116 = 1000156.23, 1000210.06; → 9377 = 4880680.62, 2066175.14. Bogotá
  1975: transformación por defecto 1125 (con y sin AOI), 27 candidatas, hasta 22,3 m entre ellas, 492 m por
  reetiquetar. NAD27 sin opción = con `getTransformation` (Δ 0,0 m). `intersectsExecute` 4326 vs 3857 = `false`.
  `canProject(4686→3857)=false` pero convierte. Ejes al revés sin error. Polos: lat 90 → 103 676 511. Mismo SR:
  objeto nuevo, igual. Z=2600 pasa. `projectExecuteMany` con SR mezclados: `null`.
- **5.2, transformaciones no usables.** Bogotá 1975 → WGS84: 27 usables y 27 con `returnUnusable` (todas por
  ecuación). NAD27 → WGS84: 37 usables (todas con `isUsable=true`), 216 con `returnUnusable` (179 no usables); la de
  defecto pasa de 1172 a 1693, con `isTransformationUsable=false`. Con AOI de EE. UU.: 16 / 168 / 152, defecto
  1173 → 15851. **Proyectar con una no usable no lanza: devuelve (-100, 40) sin correr**, a 38,1 m (sin AOI) y
  35,7 m (con AOI) del resultado con la usable por defecto.

## No medido

- El codemod (Node 24 y dependencias no instaladas; ver `arcgis-geometry-operations`).

## Hallazgos para el inventario

- `projectExecute` con una transformación por grilla (`isTransformationUsable=false`, obtenida con
  `returnUnusable: true`) no da error: devuelve las coordenadas sin aplicar el cambio de datum (38 m en NAD27).
