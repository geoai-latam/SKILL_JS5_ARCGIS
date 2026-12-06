# `arcgis-utility-networks` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0), validación parcial

**Veredicto:** aporta con arreglos. Lo que enseñaba sigue valiendo (los 7 valores de 5.1 se repiten); la 5.2 trae
mucho en el componente de trazado (subcomponentes, resultados, acciones, deprecaciones), `createTraceLocation()` y
`traverseAssociations()`, y se agregó con lo que se pudo medir sin credenciales. 11/11 comprobaciones en verde. Ningún
trazado corrió de punta a punta (el ejemplo público de Naperville pide token).

## Lo que estaba mal para 5.2

- Frontmatter, descripción y "Measured on 5.1.27" pasaron a 5.2; el mensaje del `TypeError` cambió de `n2.toJSON` a
  `a.toJSON`.
- El pitfall 3 citaba un mensaje de consola ("The property `utilityNetworks` is empty…") que en 5.2.12 ya no aparece.
- El ejemplo 3 solo escuchaba `arcgisTraceResultFeaturesReady`; ahora también `arcgisTraceResultReady`/`traceResult`
  y `arcgisError`/`traceError`, y avisa que `arcgisHideGraphicsChange` está deprecado.

## Lo que se añadió (5.2)

- `UtilityNetwork.createTraceLocation()` (Inicio rápido, snippet, pitfall 5), `traverseAssociations()` con
  `TraverseAssociationsParameters` y `NetworkElement` (ejemplo 4), `TraceResult.sourceJSON`.
- Miembros nuevos de `arcgis-utility-network-trace-analysis` (concepto 4 y tabla) y sus deprecaciones
  (`aggregatedGeometryGraphicsColor`, `label`, `arcgisHideGraphicsChange`).
- Tabla de subcomponentes de 5.2, el picker (pitfall 4), los cuatro componentes que la 5.2 quitó (pitfall 6) y
  `disable-execute-on-default-version` de `validate-network-topology`. Evals: 7 consultas nuevas.

## Medido (caso `tests/runtime/casos/arcgis-utility-networks.ts`, 11/11 en verde)

- Repetidos de 5.1: el nombre REST `traceConfigurationGlobalId` se descarta (toJSON sin configuración);
  `terminalId`/`percentAlong` `null` por defecto; servicio inexistente rechaza con `request:server`; Naperville sigue
  pendiente a los 15 s con 2 diálogos de inicio de sesión; objeto plano al trace REST: `TypeError: a.toJSON is not a
  function`; el análisis en un mapa sin web map llega a `state: "ready"` con las pestañas "Inputs"/"Results".
- Análisis antes de trazar: `aggregatedGeometryResultsGraphicsColor` `#ffff00`, tamaño 12, `traceResult` y
  `traceError` `undefined`, `hideActionBar` `false`. Poner la propiedad deprecada en `"red"` cambia la nueva a `"red"`;
  `arcgisPropertyChange` llegó para los dos colores y para `hideGraphics`.
- `arcgis-utility-network-picker` anidado en el mapa: `view` `undefined`, `state: "error"`, "No map view found."; con
  `picker.view = mapEl.view`: "No utility networks found in the map.". 2 errores en la consola.
- `createTraceLocation()` sobre una red sin cargar: punto → `terminalId: 1`; línea → `percentAlong: 0.5`; ambos con
  `globalId: ""` aunque el gráfico tenía `globalid`. Un `Graphic` sin geometría no lanza: `percentAlong: -1`.
- `TraverseAssociationsParameters`: `direction: "ascending"` (como el ejemplo de la doc) y `["ascending"]` (el tipo)
  se serializan igual; `type: ["first-containers"]` → `"firstContainers"`. Contra un servicio inexistente rechaza.

## No medido

- Un trazado real, `traverseAssociations()` contra un servicio real, los resultados de los subcomponentes, `actions` y
  `flowItems`: todo necesita una sesión en un servicio de utility network.
- `createTraceLocation()` sobre una red cargada (debería llenar el `globalId`; no se pudo comprobar).

## Hallazgos para el inventario

- `arcgis-utility-network-picker` no se enlaza solo al mapa aunque esté anidado (no tiene `referenceElement`).
- `createTraceLocation()` no lanza con un gráfico sin geometría (la doc dice que lanza) y deja `globalId` vacío si la
  red no está cargada.
- El tipo de `TraverseAssociationsParameters.direction` es un arreglo, el ejemplo de la doc usa un texto; ambos
  funcionan en ejecución, solo el arreglo compila.
- El mensaje de 5.1 sobre `utilityNetworks` vacío ya no sale en 5.2.

## Verificación

`check-code-blocks`: 29 bloques · 0 con errores · 0 con API deprecada (8 anti-patrón). `smoke`: 1/1.
`validate-skills`, `lint-frontmatter`, `bilingual-sync` y `markdownlint` en verde.
