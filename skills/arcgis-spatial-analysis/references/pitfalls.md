# Extended Pitfalls: Spatial Analysis

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.
> Measured with 5.2.12 against public GP services in `tests/runtime/casos/arcgis-spatial-analysis.ts`.

## Pitfall 1: Using execute on an asynchronous service

### Anti-pattern

```typescript
const r = await geoprocessor.execute(asyncGpUrl, params);
```

### Correct

```typescript
const job = await geoprocessor.submitJob(asyncGpUrl, params);
await job.waitForJobCompletion();
const out = await job.fetchResultData("Hotspot_Raster");
```

### Impact

Measured: `Error performing execute operation`.

### Diagnosis

That message on a task whose page says `esriExecutionTypeAsynchronous`.

---

## Pitfall 2: Misspelled parameter names

### Anti-pattern

```typescript
geoprocessor.execute(url, { Observation_Point: observer, Viewshed_Distance: distance }); // the tool says Input_Observation_Point
```

### Correct

```typescript
geoprocessor.execute(url, { Input_Observation_Point: observer, Viewshed_Distance: distance });
```

### Impact

Measured: `Unable to complete operation.`, the same message as a wrong type. Case did not matter on this server
(`input_observation_point` worked), spelling did.

### Diagnosis

Copy the names from `<task url>?f=json`.

---

## Pitfall 3: Statistics without outStatisticFieldName

### Anti-pattern

```typescript
q.outStatistics = [{ statisticType: "sum", onStatisticField: "POP" }];
```

### Correct

```typescript
q.outStatistics = [{ statisticType: "sum", onStatisticField: "POP", outStatisticFieldName: "total" }];
```

### Impact

Measured: the result came back as `sum_expr0`, a server-generated name.

### Diagnosis

Unknown result attribute name; always set the alias.

---

## Pitfall 4: Long jobs with no feedback and no way out

### Anti-pattern

```typescript
await job.waitForJobCompletion(); // the user sees nothing for minutes
```

### Correct

```typescript
const cancel = document.querySelector("#cancel")!;
const statusEl = document.querySelector("#status")!;
cancel.addEventListener("click", () => void job.cancelJob(), { once: true });
await job.waitForJobCompletion({
  interval: 1500,
  statusCallback: (j) => { statusEl.textContent = j.jobStatus; }, // e.g. "job-executing"
});
```

### Impact

Measured with 5.2.12: `statusCallback` reported `job-executing` while the job ran, and the promise
resolved with `jobStatus` `job-succeeded`; without the callback the app looks hung.

### Diagnosis

Users abandon long analyses; show the status and offer `cancelJob()`.

---

## Pitfall 5: Reading results by position

### Anti-pattern

```typescript
const out = (result as { results: Array<{ value: FeatureSet }> }).results[0].value; // which output?
```

### Correct

```typescript
const out = (result as { results: Array<{ paramName: string; value: FeatureSet }> }).results
  .find((p) => p.paramName === "Viewshed_Result")?.value;
```

### Impact

Measured: `execute` resolved to `{ results, messages }`, each result with `paramName`, `dataType` and `value`. A
tool with several outputs, or a republished one, breaks code that reads by index.

### Diagnosis

The wrong output on screen after a service change.

---

## Pitfall 6: `maxUrlLength: 0` on a GP call with large inputs (5.2)

### Anti-pattern

```typescript
await geoprocessor.execute(url, { Input_Features: bigFeatureSet }, undefined, { maxUrlLength: 0 }); // forces GET
```

### Correct

```typescript
await geoprocessor.execute(url, { Input_Features: bigFeatureSet }); // above 2000 characters it switches to POST
```

### Impact

Measured with 5.2.12 on the Viewshed task: an input of ~3000 characters went as `POST` by default and as `GET` with
`maxUrlLength: 0` (both 73 polygons); one of ~20000 characters with `maxUrlLength: 0` failed in 0.4 s with
`Failed to fetch` and a CORS error in the console, which hides the real cause (URL too long). By default the same
input went as `POST` and worked. The same switch applied to `submitJob` (a 2419-character `Query` went as `POST`).

### Diagnosis

`Failed to fetch` plus a CORS error only for large inputs; look for `maxUrlLength` in the request options or in
`esriConfig.request`.

---

## Pitfall 7: `num` + `distance` as "the nearest N" (5.2 fix: `outDistance`)

### Anti-pattern

```typescript
q.geometry = point; q.distance = 100; q.units = "kilometers"; q.num = 5; // 5 within 100 km, any 5
```

### Correct

```typescript
q.outDistance = new OutDistance({ returnDistance: true, order: "ascending" }); // + the lines above
```

### Impact

Measured with 5.2.12 on ArcGIS Online `USA_Major_Cities_` (208 cities within 100 km of Washington): without
`outDistance` the 5 were Washington, Accokeek, Adelphi, Annapolis, Annapolis Neck; with it Washington, Arlington,
Takoma Park, Chillum, Alexandria, with `distance` 0.020…0.091 (degrees: that service is in WGS84, so the value ranks
but is not a length; see `arcgis-layers` for units).

### Diagnosis

"Nearest" results that look alphabetical. Check `layer.capabilities.query.supportsOutDistance` (ArcGIS Server 10.91
ignores `outDistance` without error).
