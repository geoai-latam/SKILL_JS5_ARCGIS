# API Reference: Core Utilities

## Table of Contents

- [reactiveUtils](#reactiveutils)
- [promiseUtils](#promiseutils)
- [esriRequest](#esrirequest)
- [Collection](#collection)
- [Disposal (`using`)](#disposal-using)
- [workers](#workers)
- [Deprecated in 5.2](#deprecated-in-52)

---

## reactiveUtils

`@arcgis/core/core/reactiveUtils.js`

| Function | Returns | Description |
|---|---|---|
| `watch(getValue, callback, options?)` | `WatchHandle` | Run callback when the tracked value changes |
| `when(getValue, callback, options?)` | `WatchHandle` | Run callback **every time** the value becomes truthy |
| `whenOnce(getValue, options?)` | `Promise<T>` | Resolve the first time the value is truthy |
| `on(getTarget, eventName, callback)` | `WatchHandle` | Listen to an event on a reactive target |

`options`: `initial` (also run with the current value), `sync` (one call per change instead of one
batched, asynchronous call), `once` (stop after the first call), `equals` (custom comparison). Every
handle has `.remove()`.

---

## promiseUtils

`@arcgis/core/core/promiseUtils.js`

| Function | Returns | Description |
|---|---|---|
| `debounce(fn)` | debounced fn | One call at a time: a burst runs the first and the last, the ones in between reject with an abort error |
| `isAbortError(error)` | `boolean` | True if the error is an abort/cancel |
| `eachAlways(promises)` | `Promise<EachAlwaysResult[]>` | Settle all, never reject |

---

## esriRequest

`@arcgis/core/request.js` (default export)

`esriRequest(url, options?) => Promise<{ data, requestOptions, ssl, url }>`

| Option | Type | Description |
|---|---|---|
| `responseType` | `"json" \| "text" \| "blob" \| ...` | Expected response type |
| `query` | `object` | Query parameters |
| `method` | `"get" \| "post"` | HTTP method |
| `signal` | `AbortSignal` | Cancellation |
| `maxUrlLength` | `number` | 5.2: GET URLs longer than this switch to POST; `0` skips the check (default from `esriConfig.request.maxUrlLength`) |

---

## Collection

`@arcgis/core/core/Collection.js`

| Member | Description |
|---|---|
| `new Collection<T>(items?)` | Create an observable collection |
| `add(item, index?)` / `addMany(items)` | Insert items (emits `change`) |
| `removeAt(index)` / `remove(item)` | Remove items |
| `getItemAt(index)` | Item by index (there is no `[index]`) |
| `filter(fn)` / `map(fn)` | Return new `Collection`s |
| `find(fn)` / `findLast(fn)` | First / last matching item (`findLast` since 5.2) |
| `findIndex(fn)` / `findLastIndex(fn)` | Index of first / last match, `-1` if none (`findLastIndex` since 5.2) |
| `on("change", e => e.added / e.removed)` | Batched per tick |
| `toArray()` | Plain array copy |

---

## Disposal (`using`)

`Accessor[Symbol.dispose]()` (5.2) calls `destroy()`. Any Accessor works with `using`:

| Target | Disposable? | Measured with 5.2.12 |
|---|---|---|
| Layer, Graphic, Map, view (any Accessor) | yes | `destroyed === true` after the block; a `Map` also destroys its layers |
| `reactiveUtils.watch/when/on` handle (`ResourceHandle`) | **no** | no `[Symbol.dispose]`; `using` on it is `TS2850` |

TypeScript: add `"ESNext.Disposable"` (or `"ESNext"`) to `compilerOptions.lib`; without it, `TS2318: Cannot find
global type 'Disposable'`.

---

## workers

`@arcgis/core/core/workers.js`

| Member | Description |
|---|---|
| `open(modulePath, options?)` | `Promise<Connection>`; `modulePath` is a full URL (`new URL("./w.js", import.meta.url).href`) |
| `options.isESM` | `true` for ES module workers (5.2; temporary, ESM becomes the default in 6.0) |
| `options.strategy` | `"distributed"` (default) or `"dedicated"`; `"local"` is deprecated in 5.2 |
| `options.client` | Object whose methods the worker calls via `this.remoteClient.invoke(...)` |
| `connection.invoke(name, data)` | Call an exported function of the module |
| `connection.close()` | Release the connection |

Inside an ES module worker, load SDK modules with `import` (npm) or `$arcgis.import()` (CDN); no DOM.

---

## Deprecated in 5.2

| Deprecated | Replacement |
|---|---|
| `esriConfig.workers` (`loaderUrl`, `workerPath`, `loaderConfig`) | ES module workers + `workers.open(url, { isESM: true })` |
| `workers.open()` without `isESM` (AMD custom worker) | `isESM: true`; measured: still works and logs a "DEPRECATED" warning |
| `intl.fetchMessageBundle`, `registerMessageBundleLoader`, `createJSONLoader`, `normalizeMessageBundleLocale` | `fetch()` your own JSON or an i18n library |
