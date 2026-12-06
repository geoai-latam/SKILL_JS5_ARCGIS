# Extended Pitfalls: Starter App

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.
> Measured on 2026-12-06 (SDK 5.2.12) by running `scripts/scaffold.sh` and `tests/runtime/casos/arcgis-starter-app.ts`.

## Pitfall 1: Wrong moduleResolution

### Anti-pattern

```jsonc
{ "compilerOptions": { "moduleResolution": "node" } }
```

### Correct

```jsonc
{ "compilerOptions": { "moduleResolution": "bundler" } }
```

### Impact

Measured: TypeScript 7 rejects the option outright (`TS5108: Option 'moduleResolution=node10' has been removed`).
On TypeScript 5.9 the build passes until you import a type from map-components, then
`TS2307: Cannot find module '@arcgis/map-components/components/arcgis-map'` (subpath exports do not resolve).

### Diagnosis

Either error; switch to `"bundler"` (or `"node16"`).

---

## Pitfall 2: Missing container height

### Anti-pattern

```html
<arcgis-map basemap="osm"></arcgis-map>
```

### Correct

```html
<style>html, body, arcgis-map { margin: 0; height: 100%; }</style>
<arcgis-map basemap="osm"></arcgis-map>
```

### Impact

Measured: the element was 0 px tall and `viewOnReady()` was still pending after 15 s, so any code awaiting it never
runs.

### Diagnosis

Element height is 0 in dev tools.

---

## Pitfall 3: Pinning Calcite to 3.x

### Anti-pattern

```bash
pnpm add @esri/calcite-components@^3.3
```

### Correct

```bash
pnpm add @esri/calcite-components@^5.2
```

### Impact

`@arcgis/core` 5.2.12 depends on `@esri/calcite-components` `^5.2.2` and `@arcgis/map-components` declares it as a peer:
a 3.x install is a second, incompatible copy. With `^5.2` the scaffold resolved a single 5.2.2.

### Diagnosis

Two Calcite versions in `pnpm why @esri/calcite-components`.

---

## Pitfall 4: Forgetting the VITE_ prefix

### Anti-pattern

```bash
ARCGIS_API_KEY=xxxx   # not exposed to the client
```

### Correct

```bash
VITE_ARCGIS_API_KEY=xxxx
```

### Impact

`import.meta.env.VITE_ARCGIS_API_KEY` is `undefined`; measured, assigning that leaves `esriConfig.apiKey`
`undefined`, and `arcgis/*` basemaps fall back to a sign-in dialog.

### Diagnosis

The scaffold's `main.ts` warns in the console when the key is empty.

---

## Pitfall 5: Adding the React wrapper on React 19

### Anti-pattern

```typescript
import { ArcgisMap } from "@arcgis/map-components-react";
```

### Correct

```typescript
import "@arcgis/map-components/components/arcgis-map"; // the custom element + onarcgis* event props
```

### Impact

`@arcgis/map-components-react` 5.2.12 is still published (not marked deprecated on npm, checked 2026-12-06), but React
19 handles custom elements and their events natively, so it is an extra dependency to keep in step.

### Diagnosis

`@arcgis/map-components-react` in a React 19 `package.json`.

---

## Pitfall 6: pnpm 10 stops on ignored build scripts

### Anti-pattern

```bash
set -e
pnpm add @arcgis/core@^5.2 @arcgis/map-components@^5.2   # exits 1, the rest of the script never runs
```

### Correct

```bash
printf 'allowBuilds:\n  "@vaadin/vaadin-usage-statistics": false\n' > pnpm-workspace.yaml
pnpm add @arcgis/core@^5.2 @arcgis/map-components@^5.2
```

### Impact

Measured with pnpm 10.34: the packages install, but the command exits with `ERR_PNPM_IGNORED_BUILDS`
("Ignored build scripts: @vaadin/vaadin-usage-statistics", pulled in by `@arcgis/core` through `@vaadin/grid`). Under
`set -e` or in CI the setup stops halfway. Denying that build (it is not needed) makes `pnpm add` exit 0; so does
`--config.strict-dep-builds=false`. npm is not affected.

### Diagnosis

`ERR_PNPM_IGNORED_BUILDS` and the suggestion to run `pnpm approve-builds`.
