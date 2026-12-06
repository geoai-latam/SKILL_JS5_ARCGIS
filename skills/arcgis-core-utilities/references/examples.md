# Examples: Core Utilities

## Example 1: Watch a property and clean up

**Use case:** log the center whenever the user stops panning.

```typescript
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import type MapView from "@arcgis/core/views/MapView.js";

export function watchCenter(view: MapView) {
  const handle = reactiveUtils.when(
    () => view.stationary,
    () => console.log("center", view.center?.longitude, view.center?.latitude),
  );
  return () => handle.remove();
}
```

**Notes:**

- Return the remover so the caller can clean up on unmount.
- `view.stationary` is `true` when the user is not interacting.

---

## Example 2: Debounced, cancellable search

**Use case:** typeahead that cancels superseded requests.

```typescript
import * as promiseUtils from "@arcgis/core/core/promiseUtils.js";

const search = promiseUtils.debounce(async (q: string) => {
  const res = await fetch(`/search?q=${encodeURIComponent(q)}`);
  return res.json();
});

export async function onInput(q: string) {
  try {
    return await search(q);
  } catch (e) {
    if (!promiseUtils.isAbortError(e)) throw e;
  }
}
```

**Notes:**

- Measured: a burst of three calls runs the first and the third; the second rejects with an abort error.
- Always ignore abort errors so the UI stays quiet between keystrokes.

---

## Example 3: REST call with esriRequest

**Use case:** read a service's JSON metadata.

```typescript
import esriRequest from "@arcgis/core/request.js";

export async function getServiceInfo(url: string) {
  const { data } = await esriRequest(url, { responseType: "json", query: { f: "json" } });
  return data;
}
```

**Notes:**

- `esriRequest` respects `esriConfig.request` interceptors and auth.
- Prefer it over raw `fetch` so identity/token handling is consistent.

---

## Example 4: A temporary layer with `using` (5.2)

**Use case:** query a service once without leaving a layer object behind.

```typescript
/// <reference lib="esnext.disposable" />
// Or add "ESNext.Disposable" to compilerOptions.lib in tsconfig.json.
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

export async function countCities(url: string): Promise<number> {
  using layer = new FeatureLayer({ url });
  return await layer.queryFeatureCount(); // await: without it, destroy() runs before the query ends
}
```

**Notes:**

- `return await`, not `return`: measured, without `await` the query rejected with "Aborted" (the layer was
  disposed at the `return`); with it, 3557.
- Works for any Accessor; watch handles are not disposable, keep `handle.remove()`.
- `using` on a `Map` or a view destroys the map's layers too.

---

## Example 5: An ES module worker (5.2)

**Use case:** run a CPU-heavy function off the main thread.

```typescript
import * as workers from "@arcgis/core/core/workers.js";

// public/max-worker.js:  export function getMaxNumber(numbers) { return Math.max(...numbers); }
const connection = await workers.open(new URL("/max-worker.js", location.href).href, { isESM: true });
try {
  const max = await connection.invoke("getMaxNumber", [0, 1, 2, 3, 4]); // 4 (measured)
  console.log(max);
} finally {
  connection.close();
}
```

**Notes:**

- `isESM: true` replaces the deprecated AMD loader config in `esriConfig.workers`.
- Without it the module still ran in 5.2.12 but logged a deprecation warning; 6.0 makes ESM the default.
