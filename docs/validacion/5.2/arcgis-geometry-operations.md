# `arcgis-geometry-operations` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. El tema central de la skill (los operadores) es justo lo que 5.2 renombró: todo
`xOperator.execute/load/isLoaded/…` está deprecado en favor de exports con nombre propio (`bufferExecute`,
`geodesicBufferLoad`…). Un agente que escribe de memoria usa los nombres de 5.1; la skill ahora enseña los de 5.2 y
el codemod que migra.

## Lo que estaba mal para 5.2

- Los bloques de código ya estaban convertidos mecánicamente, pero la prosa, el árbol de decisión, la tabla de
  operadores y la de migración de `geometryEngine` (`api-detail.md`), el checklist de `AGENTS.md` ("importa los
  operadores como namespace", `await op.load()`) y el caso de runtime seguían con los nombres viejos.
- Afirmaba que `geometryEngine` "no escribe ningún aviso en tiempo de ejecución": en 5.2.12 sí lo escribe.
- Frontmatter, descripción y "Measured with 5.1.27" pasaron a 5.2.

## Lo que se añadió (5.2)

- Concepto 1 reescrito: exports con nombre, tipos `BufferExecuteOptions`/`AreaOptions`, `xIsLoaded`/`xLoad`.
- Concepto 2 nuevo: los nombres de 5.1 están deprecados, qué avisan en consola y
  `npx @arcgis/codemod run geometry-operator-renames` (solo `.ts`/`.tsx`, Node 24, bajo git).
- `api-detail.md`: tabla de renombres 5.1 → 5.2 y la de `geometryEngine` con los nombres de 5.2.
- Pitfall extendido 6 (nombres de 5.1 en código 5.2). Evals: 4 consultas nuevas (EN y ES).

## Medido (caso `tests/runtime/casos/arcgis-geometry-operations.ts`, 12/12 en verde, Chromium)

- `geodeticLengthExecute` sin `geodeticLengthLoad()` lanza "l is not a function"; `geodesicBufferExecute` sin
  `geodesicBufferLoad()` lanza "d is not a function" (en 5.1.27 era "m is not a function"): la letra cambia con el
  build y nunca dice "load". `xIsLoaded()` da `false`.
- `bufferExecute` planar sobre lon/lat con metros sigue lanzando "Unable to convert from a linear unit to an angular
  unit."
- Nombre viejo `bufferOperator.execute`: funciona y la primera llamada escribe `🛑 DEPRECATED - execute is deprecated.
  Refactor using @arcgis/codemod or manually replace usages with bufferExecute instead.`; la segunda, nada;
  `bufferExecute`, nada. El aviso es uno por función (en el caso de proyección salieron por `isLoaded`, `load`,
  `execute` y `executeMany`).
- `geometryEngine` funciona (`contains` = `true`, igual que `containsExecute`) y al cargarse escribe
  `🛑 DEPRECATED - Module: @arcgis/core/geometry/geometryEngine ⚙️ Version: 4.32`.
- Áreas sin cambios: buffer geodésico 3,138 km²; planar en Web Mercator 3,099 km² en Bogotá y 0,787 km² a 60°N.
  Moño: `isSimple=false`, área 0, simplificado 2 anillos y 50; intersección 50 en los dos casos. SR distintos: `null`
  sin lanzar. Unión de dos cuadrados: 150. Bogotá → Medellín: 246,1 km.
- Tiempos (5.000 buffers): loop 941 ms, `bufferExecuteMany` 297 ms, con `union: true` 7083 ms. Más lentos que en
  5.1 (150/113/2900 ms) porque la máquina corría varias validaciones a la vez; la conclusión (los dos son síncronos)
  no cambia.

## No medido

- El codemod: pide Node 24 (aquí hay 22) y sus dependencias (`@arcgis/toolkit`) no están instaladas; la regla de esta
  ronda es no instalar paquetes. Lo que la skill dice de él sale del README de `@arcgis/codemod` 5.2.12.

## Hallazgos para el inventario

- En 5.2.12 los nombres viejos de operadores escriben un aviso `🛑 DEPRECATED` en consola la primera vez que se llama
  cada función, y `geometryEngine` escribe uno al cargarse (en 5.1.27 no avisaba nada).
