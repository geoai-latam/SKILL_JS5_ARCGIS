---
name: arcgis-core-utilities
description: >
  Use the ArcGIS Maps SDK for JavaScript 5.2 core utilities: reactiveUtils for
  watching Accessor properties, promiseUtils for cancellable async work,
  esriRequest for REST calls, Collection for observable arrays (findLast), using
  and Symbol.dispose for cleanup, and ESM custom workers. Use this skill whenever
  the user needs to react to view/layer state changes, debounce or cancel
  requests, call a REST endpoint, work with Collection, or run custom workers.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: core
tags:
  - reactiveutils
  - promiseutils
  - esrirequest
  - collection
  - accessor
  - workers
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Core Utilities

> **When to use:** Activate this skill whenever the user watches SDK property changes, needs
> cancellable/debounced async, calls a REST endpoint with esriRequest, or uses a Collection.

## Overview

Most SDK classes extend **Accessor**, which makes their properties observable. The core utilities
are how you react to and orchestrate that reactive, async world.

- **Problem it solves:** correctly observing state, managing async, and calling services.
- **Who it serves:** developers wiring app logic around map/layer/view state.
- **Pattern it teaches:** watch-and-clean-up handles, cancellable promises, observable collections.
- **What it does NOT cover:** rendering (see `arcgis-core-maps`) or specific REST services (`arcgis-rest-services`).

## Quick Start

```typescript
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
// Re-run whenever view.stationary becomes true
const handle = reactiveUtils.when(
  () => view.stationary,
  () => console.log("center:", view.center),
);
// handle.remove() when done
```

## Decision Tree

1. **Reacting to a property changing over time?**
   - Yes → `reactiveUtils.watch`.
   - **Every time** a condition becomes truthy → `reactiveUtils.when` (it is not one-shot).
   - **Once** → `await reactiveUtils.whenOnce(...)` or `when(..., { once: true })`.

2. **Async that may be superseded (typeahead, rapid pans)?**
   - Yes → one `promiseUtils.debounce` created once, and ignore `promiseUtils.isAbortError`.

3. **Calling a REST endpoint?**
   - Yes → `esriRequest`.

4. **Heavy computation off the main thread?**
   - Yes → an ES module worker with `workers.open(url, { isESM: true })`. `esriConfig.workers` (AMD loader
     config) is deprecated in 5.2.

**Default:** `reactiveUtils`. The `.watch()` instance method still exists in 5.2 but is deprecated
since 4.32 (the SDK logs a deprecation warning).

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import esriRequest from "@arcgis/core/request.js";
```

### Dynamic Imports (CDN)

```javascript
const reactiveUtils = await $arcgis.import("@arcgis/core/core/reactiveUtils.js");
```

### Map Components (recommended for new projects)

```typescript
// Components expose the same view objects: await el.viewOnReady(), then watch el.view.
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: Accessor and watching

Accessor-based classes expose observable properties. `reactiveUtils.watch(getValue, callback)`
returns a handle; call `handle.remove()` to stop watching and free memory.

Callbacks are **asynchronous and batched** by default (measured with 5.2.12): three assignments in a
row produce zero calls right away and **one** call afterwards, with the last value. Pass
`{ sync: true }` to get every change (3 calls), `{ initial: true }` to also run with the current
value, `{ once: true }` to stop after the first call. The getter runs immediately: if it throws
(`() => map.basemap.title` with no basemap), **`watch()` itself throws**; guard with `?.`.

### Concept 2: Cancellable async

`promiseUtils.debounce(fn)` lets one call run at a time: measured, three calls in a row run the
first, reject the second with an abort error and run the third (2 executions, not 1). Detect the
rejection with `promiseUtils.isAbortError(err)` and swallow it. `esriRequest` takes a `signal`; an
aborted request also passes `isAbortError`. A debounced function created inside the handler
debounces nothing (3 calls → 3 executions).

### Concept 3: Collection

`Collection<T>` is the SDK's observable array (used for `map.layers`, `graphics`, etc.). It emits
`change` events (batched: `add`, `addMany` and `removeAt` in one tick arrive as one event with
`added`/`removed`) and offers `add`, `addMany`, `getItemAt`, `filter`, `map`, `toArray` and, new in 5.2,
`findLast`/`findLastIndex` (measured: with layers a, b visible and c hidden, `findLast(visible)` is b and
`findLastIndex` 1). It has no index access: `collection[0]` is not an item.

### Concept 4: `using` and `Symbol.dispose` (5.2)

Every Accessor (layers, maps, views, graphics) implements `[Symbol.dispose]()`, which calls `destroy()`, so
`using layer = new GraphicsLayer()` destroys it when the block ends (measured: `destroyed === true`). Four
catches, all measured:

- TypeScript needs the `ESNext.Disposable` lib (or `ESNext`). With the `lib` of the Vite template (`ES2023`) or of
  Esri's template (`ES2024`), `using` fails with `TS2318: Cannot find global type 'Disposable'`.
- Watch handles are **not** disposable: `using h = reactiveUtils.watch(...)` is `TS2850`, and the handle has no
  `[Symbol.dispose]` at runtime. Keep `handle.remove()`.
- Disposing a `Map` or a view is `destroy()`: it takes the map's layers with it.
- In an `async` function, `return layer.queryFeatureCount()` disposes the layer before the query ends: it
  rejected with "Aborted"; `return await …` resolved (3557).

### Concept 5: Workers and i18n (deprecated in 5.2)

`esriConfig.workers` (`loaderUrl`, `workerPath`, `loaderConfig`) and AMD custom workers are deprecated (removed in
6.0). Write the worker as an ES module and open it with `workers.open(url, { isESM: true })`. Measured: it ran
(`invoke("getMaxNumber", [0,1,2,3,4])` → 4). Without `isESM`, the same module still ran but logged
"🛑 DEPRECATED - 'isESM' value: false". Touching `esriConfig.workers` logs nothing. The `intl` message-bundle
functions (`fetchMessageBundle`, `registerMessageBundleLoader`, `createJSONLoader`) are deprecated too: they
translate widgets, which leave in 6.0; load your own strings with `fetch()` or an i18n library.

## Common Pitfalls (Top 3)

### Pitfall 1: Leaking watch handles

```typescript
// ❌ Anti-pattern
reactiveUtils.watch(() => view.zoom, (z) => doStuff(z)); // never removed
```

```typescript
// ✅ Correct
const handle = reactiveUtils.watch(() => view.zoom, (z) => doStuff(z));
// later: handle.remove();
```

**Impact:** callbacks pile up across re-renders; memory grows and stale logic fires.

### Pitfall 2: Treating abort errors as failures

```typescript
// ❌ Anti-pattern
try { await search(q); } catch (e) { showError(e); } // shows error on every keystroke
```

```typescript
// ✅ Correct
import * as promiseUtils from "@arcgis/core/core/promiseUtils.js";
try { await search(q); } catch (e) { if (!promiseUtils.isAbortError(e)) showError(e); }
```

**Impact:** spurious error toasts whenever a newer request supersedes an older one.

### Pitfall 3: Mutating a Collection like a plain array

```typescript
// ❌ Anti-pattern
map.layers[0] = newLayer; // index assignment does not notify watchers
```

```typescript
// ✅ Correct
map.layers.removeAt(0);
map.layers.add(newLayer, 0);
```

**Impact:** measured: the assignment is ignored. `length` stays 1, `getItemAt(0)` is still the old
layer and no `change` event fires. In TypeScript, `Collection` has no index signature.

## When to Read references/

| If you need... | Read |
|---|---|
| Full utility signatures | `references/api-detail.md` |
| Debounce / watch / request examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-core-maps` — the views whose state you watch
- `arcgis-rest-services` — higher-level service helpers over esriRequest
- `arcgis-performance` — cleanup patterns to avoid leaks

## Reference Samples

- [reactiveUtils](https://developers.arcgis.com/javascript/latest/api-reference/esri-core-reactiveUtils.html)
- [esriRequest](https://developers.arcgis.com/javascript/latest/api-reference/esri-request.html)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. Re-measured with 5.2.12, same numbers: `watch` batches (3 → 1 call, 3 with
  `sync`), `when` 3/3, a throwing getter makes `watch()` throw, `debounce` runs 2 of 3, index assignment ignored.
  New: `Collection.findLast`/`findLastIndex`; `using`/`Symbol.dispose` (destroys the object; needs the
  `ESNext.Disposable` lib, which neither the Vite nor the Esri template has; watch handles are not disposable;
  `return` without `await` aborts the query);
  ESM workers with `workers.open(url, { isESM: true })` (ran; without `isESM` it runs and warns) replacing
  `esriConfig.workers`; `intl` message bundles deprecated.
- **0.2.0** (2026-10-27): SDK 5.1. Measured: `when` fires every time the value turns truthy (the tree called it
  one-time); `watch` callbacks are asynchronous and batched (3 changes → 1 call) unless `sync: true`; a getter that
  throws makes `watch()` throw (it does not "silently stop"); `debounce` runs the first and the last of a burst;
  index assignment on a Collection is ignored; `.watch()` deprecated. Run in `tests/runtime/casos/arcgis-core-utilities.ts`.
- **0.1.0** (2026-05-31): Initial release.
