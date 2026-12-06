# API Reference: Utility Networks

## Table of Contents

- [UtilityNetwork](#utilitynetwork)
- [trace](#trace)
- [TraceParameters and TraceLocation](#traceparameters-and-tracelocation)
- [TraceResult](#traceresult)
- [traverseAssociations (5.2)](#traverseassociations-52)
- [Trace analysis component](#trace-analysis-component)
- [Trace subcomponents (5.2)](#trace-subcomponents-52)
- [Other components](#other-components)

---

## UtilityNetwork

`@arcgis/core/networks/UtilityNetwork.js`

| Member | Description |
|---|---|
| `webMap.utilityNetworks` | The networks saved on a web map (the usual source) |
| `new UtilityNetwork({ layerUrl })` | Reference one by a feature service layer URL |
| `load()` | Resolve the schema; on a secured service it waits for sign-in |
| `domainNetworkNames` / `getTierNames(domain)` | The network's domains and tiers |
| `terminalConfigurations` / `getTerminalConfiguration(graphic)` | Terminals of multi-terminal devices |
| `sharedNamedTraceConfigurations` | Configurations shared with the web map (`globalId`, `title`) |
| `queryNamedTraceConfigurations(query)` | Ask the service for its configurations |
| `trace(props)` / `submitTraceJob(props)` | Run a trace; fills `gdbVersion` and `moment` from the network |
| `createTraceLocation(graphic, type)` | 5.2: a `TraceLocation` from a network feature (see below) |
| `networkServiceUrl` | The `UtilityNetworkServer` URL for the REST module |

`createTraceLocation(graphic, "starting-point" | "barrier" | "stopping-point")`: points and polygons get the first
terminal of their terminal configuration (or terminal 1), polylines get `percentAlong: 0.5`; the result is never a
filter barrier. Measured with 5.2.12 on a network that was not loaded: a point gave `terminalId: 1`, a line
`percentAlong: 0.5`, both with `globalId: ""` even though the graphic had a `globalid` attribute; a graphic with no
geometry did not throw and gave `percentAlong: -1`. Load the network first.

---

## trace

`@arcgis/core/rest/networks/trace.js`

`trace(url: string, params: TraceParameters, requestOptions?) => Promise<TraceResult>`, where `url` is the
`UtilityNetworkServer` URL and `params` is a `TraceParameters` instance.

---

## TraceParameters and TraceLocation

`@arcgis/core/rest/networks/support/TraceParameters.js`

| Property | Description |
|---|---|
| `namedTraceConfigurationGlobalId` | The named configuration (sent as REST `traceConfigurationGlobalId`) |
| `traceType` | `connected`, `upstream`, `downstream`, `isolation`, `path`, `subnetwork`, `subnetwork-controller`, `loops`, `circuit`, `shortest-path` (deprecated) |
| `traceConfiguration` | An ad hoc configuration instead of a named one |
| `traceLocations` | Starting points, stopping points, and barriers |
| `resultTypes` | What to return (elements, aggregated geometry, function results) |
| `gdbVersion` / `moment` | Version and moment (filled by `un.trace()`) |

`@arcgis/core/rest/networks/support/TraceLocation.js`: `type` (`starting-point`, `stopping-point`, `barrier`),
`globalId`, `terminalId`, `percentAlong`, `isFilterBarrier`. `terminalId` and `percentAlong` default to `null`.

---

## TraceResult

| Property | Description |
|---|---|
| `elements` | Network elements found |
| `aggregatedGeometry` | Merged geometry of the result, when requested |
| `globalFunctionResults` | Results of the configuration's functions |
| `startingPointsIgnored` | `true` when a starting point could not be used |
| `warnings` | Messages from the service |
| `sourceJSON` | 5.2: the raw JSON the service returned |

---

## traverseAssociations (5.2)

`@arcgis/core/rest/networks/traverseAssociations.js` with
`@arcgis/core/rest/networks/support/TraverseAssociationsParameters.js`.

`traverseAssociations(networkServiceUrl, params)` resolves to a `TraverseAssociationsResult` with `associations`
and `objects`.

| Parameter | Description |
|---|---|
| `elements` | The `NetworkElement`s to start from (`networkSourceId`, `globalId`) |
| `type` | An array: `["first-containers"]`, `["spatial-parents"]`, `["top-containers"]`, `["dirty-area-expansion"]`, `["errors-not-modified"]`, `["modified-objects"]` or `["unspecified"]` (custom) |
| `direction` | An array, `["ascending"]` or `["descending"]`; only for a custom (`unspecified`) traversal |
| `maxDepth` / `stopAtFirstSpatial` / `dirtyStatusFilter` / `errorStatusFilter` | Custom traversal filters |
| `gdbVersion` / `moment` | Version and moment |

The `.d.ts` example writes `direction: "ascending"`, but the type is a one-element array. Measured with 5.2.12: both
serialize as `"direction": "ascending"` and `type: ["first-containers"]` as `"firstContainers"`; strict TypeScript
accepts only the array.

---

## Trace analysis component

`arcgis-utility-network-trace-analysis` (since 5.0). The map must come from a web map that stores the network and its
named trace configurations. Not supported: proxied services or stored credentials, the `circuit` trace type.

| Member | Since | Description |
|---|---|---|
| `traceResult` / `traceError` | 5.2 | The last result, or the last error (both reset before each trace) |
| `traceResultFeatures` | 5.0 | Features of the elements in the result |
| `actions` / `hideActionBar` / `includeDefaultActionsDisabled` | 5.2 | Feature actions while selecting locations and in the results |
| `aggregatedGeometryResultsGraphicsColor` / `aggregatedGeometryResultsSize` | 5.2 | Style of the aggregated geometry (default `#FFFF00`, 12 pt) |
| `hideGraphics` / `hidePlaceholder` / `hideClearResultsCount` | 5.2 | Display switches |
| `flowItems` | 5.2 | Extra `calcite-flow-item`s for the Results tab |
| `@arcgisTraceResultReady` / `@arcgisError` / `@arcgisTriggerAction` | 5.2 | Result ready, trace failed (read `traceError`), action clicked |
| `@arcgisTraceResultFeaturesReady` / `@arcgisTraceResultClear` | 5.0 | Features ready, results cleared |
| `results` slot | 5.2 | One `arcgis-utility-network-trace-results` to customize the Results tab |

Deprecated in 5.2: `aggregatedGeometryGraphicsColor` (use `aggregatedGeometryResultsGraphicsColor`), `label` (no
effect), `@arcgisHideGraphicsChange` (use `@arcgisPropertyChange` with `detail.name === "hideGraphics"`).

---

## Trace subcomponents (5.2)

All from `@arcgis/map-components/components/<tag>`. Use them to customize the trace analysis component or to build a
trace UI without it.

| Component | Role | Key members |
|---|---|---|
| `arcgis-utility-network-picker` | Pick a network from the map | `view` (assign it in code: nested in the map it stays unbound), `selectedUtilityNetwork`, `state`, `error` |
| `arcgis-utility-network-trace-configuration-picker` | Pick a named trace configuration | `utilityNetwork`, `selectedNamedTraceConfiguration`, `traceConfiguration` |
| `arcgis-utility-network-trace-inputs` | Network, configuration and locations together | `view`/`reference-element`, `selectedUtilityNetwork`, `selectedNamedTraceConfiguration` |
| `arcgis-utility-network-trace-locations` | Starting points or barriers | `utilityNetwork`, `view`, `traceLocationType`, `traceLocations` |
| `arcgis-utility-network-trace-results` | Results of one trace | `traceResult`, `traceError`, `utilityNetwork`, `view`; `@arcgisResultsReady` |
| `arcgis-utility-network-trace-results-pane` | Several results | default slot of `-trace-results` |
| `arcgis-utility-network-trace-elements-result-item` | Elements as features | `heading`, `hideActionBar`, `actions` |
| `arcgis-utility-network-trace-functions-result-item` | Function results | `heading` |
| `arcgis-utility-network-trace-aggregated-geometry-result-item` | Aggregated geometry as graphics | `graphicsColor`, `selectionSize`, `hideGraphics` |

Removed in 5.2 (they were `@internal` in 5.1; their imports no longer resolve):
`arcgis-utility-network-aggregated-geometry`, `arcgis-utility-network-subnetwork-info`,
`arcgis-utility-network-trace-location`, `arcgis-utility-network-trace-location-list`.

---

## Other components

| Component | Status |
|---|---|
| `arcgis-utility-network-validate-network-topology` | Since 5.1; 5.2 adds `disable-execute-on-default-version` |
| `arcgis-utility-network-validate-topology` | `@deprecated since 5.1` |
| `arcgis-utility-network-trace` | `@deprecated since 5.0` |
| `@arcgis/core/widgets/UtilityNetworkTrace.js` and the other UN widgets | deprecated since 5.0; removed in 6.0 |
