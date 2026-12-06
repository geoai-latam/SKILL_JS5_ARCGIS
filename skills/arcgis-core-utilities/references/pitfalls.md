# Extended Pitfalls: Core Utilities

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Watching before the target exists

### Anti-pattern

```typescript
reactiveUtils.watch(() => view.map.layers.length, cb); // view.map may be null early
```

### Correct

```typescript
reactiveUtils.watch(() => view.map?.layers.length, cb);
```

### Impact

Measured with 5.2.12: the getter runs immediately, so `watch()` itself throws ("Cannot read
properties of null"); code after it never runs. With `?.` it fires as soon as the map appears.

### Diagnosis

A stack trace pointing at the getter, at the line where `watch` is created.

---

## Pitfall 2: Re-creating debounced functions per render

### Anti-pattern

```typescript
function onType(q: string) {
  const search = promiseUtils.debounce(realSearch); // new debounce every call
  return search(q);
}
```

### Correct

```typescript
const search = promiseUtils.debounce(realSearch); // created once
function onType(q: string) {
  return search(q);
}
```

### Impact

Debouncing never actually happens; measured: 3 calls → 3 executions (with one shared debounce: 2).

### Diagnosis

Network tab shows one request per keystroke instead of one per pause.

---

## Pitfall 3: Forgetting `initial` when you need an immediate run

### Anti-pattern

```typescript
reactiveUtils.watch(() => layer.visible, sync); // sync never runs until it changes
```

### Correct

```typescript
reactiveUtils.watch(() => layer.visible, sync, { initial: true });
```

### Impact

Initial UI state is out of sync until the first change.

### Diagnosis

State is wrong on load but corrects after the first toggle — add `initial: true`.

---

## Pitfall 4: Holding view references after destroy

### Anti-pattern

```typescript
const handle = reactiveUtils.watch(() => view.zoom, cb);
view.destroy(); // handle still references view internals
```

### Correct

```typescript
handle.remove();
view.destroy();
```

### Impact

Retained references prevent garbage collection of the destroyed view.

### Diagnosis

Heap snapshots show detached views still reachable via watch closures.

---

## Pitfall 5: Using esriRequest for cross-origin without CORS/proxy

### Anti-pattern

```typescript
await esriRequest("https://third-party.example/data"); // CORS error
```

### Correct

```typescript
import esriConfig from "@arcgis/core/config.js";
esriConfig.request.proxyUrl = "/proxy";
await esriRequest("https://third-party.example/data");
```

### Impact

Browser blocks the response; the promise rejects with a network error.

### Diagnosis

Console shows a CORS error; configure a proxy or enable CORS on the server.

---

## Pitfall 6: `using` on a watch handle

### Anti-pattern

```typescript
// ❌ ResourceHandle is not Disposable
using handle = reactiveUtils.watch(() => view.zoom, cb);
```

### Correct

```typescript
const handle = reactiveUtils.watch(() => view.zoom, cb);
// on teardown:
handle.remove();
```

### Impact

`TS2850` at compile time; at runtime the handle has no `[Symbol.dispose]` (measured), so `using` throws a
`TypeError`. Only Accessor instances (layers, maps, views) are disposable in 5.2.

### Diagnosis

`TS2850: The initializer of a 'using' declaration must be either an object with a '[Symbol.dispose]()' method`.

---

## Pitfall 7: Configuring AMD workers in 5.2

### Anti-pattern

```typescript
// ❌ deprecated in 5.2, removed in 6.0
import esriConfig from "@arcgis/core/config.js";
esriConfig.workers.loaderConfig = { paths: { app: "/js/app" } };
```

### Correct

```typescript
import * as workers from "@arcgis/core/core/workers.js";
const connection = await workers.open(new URL("./worker.js", import.meta.url).href, { isESM: true });
```

### Impact

Measured with 5.2.12: setting `esriConfig.workers` logs nothing, so the deprecation is invisible until 6.0 removes
the AMD loader. `open()` without `isESM` does warn ("DEPRECATED - 'isESM' value: false").

### Diagnosis

Any `esriConfig.workers.*` assignment or `open()` call without `isESM: true`.
