# API Reference: Spatial Analysis

## Table of Contents

- [geoprocessor](#geoprocessor)
- [GP input types](#gp-input-types)
- [Statistics queries](#statistics-queries)
- [Request options on GP calls](#request-options-on-gp-calls)
- [Nearest features (5.2)](#nearest-features-52)

---

## geoprocessor

`@arcgis/core/rest/geoprocessor.js`

| Function | Returns | Use |
|---|---|---|
| `execute(url, params?, options?, requestOptions?)` | `Promise<object>` (`{ results, messages }`) | Synchronous GP task |
| `submitJob(url, params?, options?, requestOptions?)` | `Promise<JobInfo>` | Asynchronous GP task |

`JobInfo` (`rest/support/JobInfo.js`): `jobId`, `jobStatus`, `messages`, `waitForJobCompletion({ interval,
statusCallback })`, `fetchResultData(name)`, `cancelJob()`. `waitForJobCompletion()` **rejects with the JobInfo**
when the job fails (measured: `jobStatus` `job-failed`).

---

## GP input types

Read each parameter's `dataType` from `<task url>?f=json`:

| `dataType` | Pass |
|---|---|
| `GPFeatureRecordSetLayer` | `FeatureSet` (or its `toJSON()`); a single `Graphic` fails |
| `GPLinearUnit` | `new LinearUnit({ distance, units })`; a bare number fails |
| `GPString` / `GPDouble` / `GPLong` / `GPBoolean` | Plain values |
| `GPRasterDataLayer` (output) | Fetched with `fetchResultData(name)` |

---

## Statistics queries

`query.outStatistics` is an array of `StatisticDefinition`:

| Property | Type | Description |
|---|---|---|
| `statisticType` | `"count" \| "sum" \| "avg" \| "min" \| "max" \| "stddev"` | Aggregate |
| `onStatisticField` | `string` | Field to aggregate |
| `outStatisticFieldName` | `string` | Output alias (else the server names it, e.g. `sum_expr0`) |

Combine with `query.groupByFieldsForStatistics` for grouped results (one feature per group, geometry `null`; measured
51 groups for US states). Run via `layer.queryFeatures(query)`.

---

## Request options on GP calls

The 4th argument of `execute`/`submitJob` is a `RequestOptions` (`@arcgis/core/request/types.js`):

| Option | Type | Use on GP calls |
|---|---|---|
| `signal` | `AbortSignal` | Cancel the HTTP request (for a running job use `job.cancelJob()`) |
| `maxUrlLength` | `number` | 5.2. Above it a `GET` becomes a `POST`; default `esriConfig.request.maxUrlLength` (2000); `0` skips the check (forces `GET`) |
| `timeout` | `number` | Milliseconds before the request is rejected |

Measured with 5.2.12: Viewshed with a short input → `GET`; ~3000 characters → `POST`; ~20000 with `maxUrlLength: 0`
→ `Failed to fetch`.

---

## Nearest features (5.2)

`Query.outDistance` (`@arcgis/core/rest/support/OutDistance.js`):

| Property | Type | Description |
|---|---|---|
| `returnDistance` | `boolean` | Fill `Graphic.distance` (5.2) on each result |
| `order` | `"ascending" \| "descending"` | Sort by distance |
| `outDistanceUnit` | `"meters" \| "kilometers" \| "feet" \| "miles" \| "nautical-miles" \| "us-nautical-miles"` | Rejected by services stored in decimal degrees |
| `referenceGeometry` | geometry | Measure from it instead of `query.geometry` |

Requires `layer.capabilities.query.supportsOutDistance` (ArcGIS Online: `true`; ArcGIS Server 10.91: `false`, and
the parameter is ignored silently). Details and measured units: `arcgis-layers`.
