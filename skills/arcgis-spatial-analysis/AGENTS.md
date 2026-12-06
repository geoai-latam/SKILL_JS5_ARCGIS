# Agent Guide: arcgis-spatial-analysis

Quick-reference for server-side analysis (SDK 5.2). Read before running GP/statistics.

## Quick Decision Tree

1. **Read `<task url>?f=json`**: execution type, parameter names, data types.
2. **Synchronous?** → `geoprocessor.execute(url, params)`.
3. **Asynchronous?** → `geoprocessor.submitJob` + `waitForJobCompletion` (in `try`) + `fetchResultData`.
4. **Aggregates?** → `query.outStatistics` on the layer.
5. **N nearest features?** → `query.outDistance` (5.2) + `num`, if `supportsOutDistance`.
6. **Interactive 3D viewshed / line of sight?** → `ViewshedAnalysis`/`LineOfSightAnalysis`, not GP; 5.2 adds no
   1.5 m on placement (pass `place({ elevationInfo })`).

## Setup Checklist

- [ ] `FeatureSet` for feature inputs, `LinearUnit` for distances.
- [ ] Exact parameter spelling (the error does not say which one is wrong).
- [ ] `try/catch` around `waitForJobCompletion()`: failures reject with the JobInfo.
- [ ] Find outputs by `paramName`.
- [ ] Statistics queries, never client-side sums.
- [ ] Leave `maxUrlLength` at its default for GP calls with feature inputs (long ones switch to POST).

## Anti-patterns (one-liner reminders)

- ❌ Summing downloaded features (capped at 1000 rows: a wrong total).
- ❌ A number for a `GPLinearUnit`, a `Graphic` for a feature set.
- ❌ Checking `jobStatus` after `await waitForJobCompletion()` instead of catching.
- ❌ `execute` on an async GP service.
- ❌ `maxUrlLength: 0` on a GP call with a large `FeatureSet` (`Failed to fetch`).
- ❌ `num` + `distance` as "nearest" without `outDistance` (not sorted by distance).

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — geoprocessor / input types / statistics
- `references/examples.md` — GP + statistics
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-geoprocessor.ts`
