# Agent Guide: arcgis-utility-networks

Quick-reference for utility networks on SDK 5.2. Read before tracing.

## Quick Decision Tree

1. **Turnkey UI?** → `arcgis-utility-network-trace-analysis` in a map loaded from a web map that stores the network.
2. **Custom logic?** → `un.trace({ namedTraceConfigurationGlobalId, traceLocations })` on a loaded network.
3. **Only a service URL?** → REST `trace(url, new TraceParameters({...}))`, never a plain object.
4. **Custom trace UI?** → the 5.2 subcomponents (`-trace-inputs`, `-trace-results`, `-picker`…).
5. **Containers or structures of a feature?** → `traverseAssociations(url, new TraverseAssociationsParameters(...))`
   (5.2).
6. **Trace type?** → connected / upstream / downstream / isolation / path (`shortest-path` is deprecated).

## Setup Checklist

- [ ] Sign in before loading: a secured service leaves `load()` pending behind a sign-in dialog.
- [ ] Take the network and its configurations from the web map (`utilityNetworks`, `sharedNamedTraceConfigurations`).
- [ ] Use `namedTraceConfigurationGlobalId`, the JS name; `traceConfigurationGlobalId` is dropped silently.
- [ ] Give `terminalId` on multi-terminal devices and `percentAlong` on lines, or use `un.createTraceLocation()`
  (5.2) on a loaded network.
- [ ] Assign `view` to an `arcgis-utility-network-picker`; it does not bind by itself.
- [ ] Check `result.startingPointsIgnored` and `result.warnings` after the trace.

## Anti-patterns (one-liner reminders)

- ❌ `arcgis-utility-network-trace` (deprecated since 5.0).
- ❌ The trace analysis component in a map without a utility network web map.
- ❌ `traceConfigurationGlobalId` in `TraceParameters` (the REST name).
- ❌ A plain object as the REST trace parameters (`TypeError: a.toJSON is not a function`).
- ❌ `aggregatedGeometryGraphicsColor`, `label`, `@arcgisHideGraphicsChange` on the trace analysis (deprecated in 5.2).
- ❌ `arcgis-utility-network-trace-location(-list)`, `-aggregated-geometry`, `-subnetwork-info` (removed in 5.2).

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — UtilityNetwork / trace / traverseAssociations / 5.2 subcomponents
- `references/examples.md` — load, trace, component, associations
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-utility-network.ts`
