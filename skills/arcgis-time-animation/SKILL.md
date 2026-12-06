---
name: arcgis-time-animation
description: >
  Visualize temporal data with the ArcGIS Maps SDK for JavaScript 5.2: the
  arcgis-time-bar component (new in 5.2, replacing the deprecated
  arcgis-time-slider) with arcgis-time-bar-slider, which does not pick up a
  layer's range by itself and shows no controls until asked; view.timeExtent for
  filtering time-aware layers client-side, timeInfo (a misspelled field filters
  nothing, silently), useViewTime, time zones, and building dates in UTC. Use
  this skill whenever the user animates data over time, filters a time-enabled
  layer, or builds a temporal playback experience.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: specialized
tags:
  - time
  - timeslider
  - timeextent
  - animation
  - temporal
requires:
  - arcgis-layers
packages:
  - "@arcgis/map-components@^5.2"
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Time & Animation

> **When to use:** Activate this skill whenever the user animates data over time, filters a
> time-aware layer, or builds temporal playback.

## Overview

Time-aware layers filter to the view's `timeExtent`; the time bar moves that window for playback.

- **Problem it solves:** showing how data changes over time.
- **Who it serves:** developers building temporal dashboards and playback.
- **Pattern it teaches:** `arcgis-time-bar` → `view.timeExtent` → time-aware layers, with the range set explicitly.
- **What it does NOT cover:** the layers themselves (see `arcgis-layers`) or 3D weather (see
  `arcgis-scene-environment`).

> ⚠️ 5.2 deprecates `arcgis-time-slider` (and `TimeSliderViewModel`); the `TimeSlider` widget was deprecated in 5.0.
> Use `arcgis-time-bar`, new in 5.2, with an `arcgis-time-bar-slider` in its `time-extent` slot.

## Quick Start

```html
<arcgis-map basemap="osm" center="-60,25" zoom="3">
  <arcgis-time-bar slot="bottom-left" show-play show-next show-previous show-time-extent>
    <arcgis-time-bar-slider slot="time-extent" show-min show-max></arcgis-time-bar-slider>
  </arcgis-time-bar>
</arcgis-map>
```

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-time-bar";
import "@arcgis/map-components/components/arcgis-time-bar-slider";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import TimeInterval from "@arcgis/core/time/TimeInterval.js";

const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady();
const hurricanes = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Hurricanes/MapServer/0" }); // time-enabled, Aug–Oct 2000
mapEl.map?.add(hurricanes);
await hurricanes.load();

const timeBar = document.querySelector("arcgis-time-bar")!;
timeBar.fullTimeExtent = hurricanes.timeInfo?.fullTimeExtent ?? undefined; // the bar does not find it by itself
timeBar.stops = { interval: new TimeInterval({ value: 1, unit: "days" }) };
```

Measured with 5.2.12: once `fullTimeExtent` is set, the bar sets `view.timeExtent` to its first step and moves it one
step per `next()`. With the default `stops` (`{ count: 10 }`) the 2000 season gave 11 `effectiveStops` and a first
window of about 8 days; with a daily `TimeInterval`, 80.

## Decision Tree

1. **Does the layer have `timeInfo`?**
   - Yes (the service is time-enabled) → it filters to `view.timeExtent`.
   - No → set `layer.timeInfo = { startField }` with a field name that exists.

2. **Need playback UI?**
   - Yes → `arcgis-time-bar` in the map, with `fullTimeExtent`, `stops`, and the `show-*` controls you want.
   - Draggable range → an `arcgis-time-bar-slider` in its `time-extent` slot.

3. **Programmatic animation or a fixed window?**
   - Yes → assign `view.timeExtent`; it filters client-side, with no request per step.

4. **One layer should ignore the window?**
   - Yes → `layer.useViewTime = false`.

**Default:** the time bar drives `view.timeExtent`, with its range taken from `layer.timeInfo.fullTimeExtent`.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import TimeExtent from "@arcgis/core/time/TimeExtent.js";
```

### Dynamic Imports (CDN)

```javascript
const TimeExtent = await $arcgis.import("@arcgis/core/time/TimeExtent.js");
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-time-bar";
```

## Key Concepts

### Concept 1: Time-aware layers

A layer with `timeInfo` filters to the current `view.timeExtent`. Without `timeInfo` the window does nothing: in a
measured layer of 12 monthly points, a January window left all 12 visible, and with `timeInfo` it left 1.

### Concept 2: The window is applied in the client

Changing `view.timeExtent` re-filters what the layer already has. Measured on the hurricanes layer: 10 weekly steps
made 0 requests to `/query`.

### Concept 3: The time bar

`arcgis-time-bar` holds the range (`fullTimeExtent`), the steps (`stops`, read back as `effectiveStops`), the
`mode` (`"time-window"` by default) and `playRate` (1000 ms). `play()`, `stop()`, `next()` and `previous()` return
promises; `state` is `"ready"`, `"playing"` or `"disabled"`. Measured with 5.2.12: at `playRate` 200, `play()` moved the
window 7 times in 1.6 s, and after `stop()` the state was back to `ready`. Nested in the map it binds by itself;
elsewhere it needs `reference-element`. Its `timeZone` comes from the map (`"system"` by default); a map with
`time-zone="unknown"` turns the bar to `state: "disabled"` (measured). In a web map, the bar loads the saved time
slider settings unless `load-persisted-settings-disabled` is set.

## Common Pitfalls (Top 3)

### Pitfall 1: Using the deprecated time slider

```html
<!-- ❌ Anti-pattern: deprecated since 5.2, removed in 6.0 -->
<arcgis-map basemap="osm"><arcgis-time-slider slot="bottom-left"></arcgis-time-slider></arcgis-map>
```

```html
<!-- ✅ Correct -->
<arcgis-map basemap="osm">
  <arcgis-time-bar slot="bottom-left" show-play show-time-extent>
    <arcgis-time-bar-slider slot="time-extent"></arcgis-time-bar-slider>
  </arcgis-time-bar>
</arcgis-map>
```

**Impact:** measured with 5.2.12: the slider still works (it set `view.timeExtent` once given `fullTimeExtent`) but
logs `[arcgis-time-slider]: Deprecated since 5.2. Use the arcgis-time-bar component instead.`; 6.0 removes it.

### Pitfall 2: Expecting the bar to read the layer's range and show its buttons

```html
<!-- ❌ Anti-pattern: a time-aware layer in the map and a bare bar -->
<arcgis-map basemap="osm"><arcgis-time-bar slot="bottom-left"></arcgis-time-bar></arcgis-map>
```

```typescript
// ✅ Correct (with show-play, show-next… on the element)
await hurricanes.load();
timeBar.fullTimeExtent = hurricanes.timeInfo?.fullTimeExtent ?? undefined;
```

**Impact:** measured with 5.2.12: with only the layer in the map, the bar's `fullTimeExtent` stayed `undefined`, its
`state` was `"disabled"` and `view.timeExtent` `null`, so nothing was filtered. Every `show-*` control is `false` by
default: the bare bar was an 89×48 px box with 1 action; with `show-play show-next show-previous show-time-extent` it
was 320×48 px with 3.

### Pitfall 3: Building dates in local time

```typescript
// ❌ Anti-pattern: midnight in the browser's zone, not in UTC
new TimeExtent({ start: new Date(2020, 0, 1), end: new Date(2020, 0, 31) });
```

```typescript
// ✅ Correct (a date-only ISO string is UTC as well)
new TimeExtent({ start: new Date(Date.UTC(2020, 0, 1)), end: new Date(Date.UTC(2020, 0, 31)) });
```

**Impact:** measured with 5.2.12 in America/Bogota with data stamped at 00:00 UTC: the local window starts 5 h late and
showed 0 of 1 January records; `Date.UTC` and `new Date("2020-01-01")` showed 1 of 1.

## When to Read references/

| If you need... | Read |
|---|---|
| TimeExtent / time-bar / time-bar-slider members, saved settings | `references/api-detail.md` |
| Playback / filter examples | `references/examples.md` |
| More pitfalls (timeInfo field, binding outside the map, re-querying) | `references/pitfalls.md` |

## Related Skills

- `arcgis-layers` — the time-aware layers
- `arcgis-core-maps` — the view holding `timeExtent`
- `arcgis-widgets-ui` — other UI components

## Reference Samples

- [Time Bar
  component](https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/)
- [Time visualization](https://developers.arcgis.com/javascript/latest/sample-code/visualization-update-data/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. `arcgis-time-slider` is deprecated in 5.2: the skill now teaches `arcgis-time-bar`
  and `arcgis-time-bar-slider` (new in 5.2). Re-ran `tests/runtime/casos/arcgis-time-animation.ts` on 5.2.12 in
  America/Bogota (12/12). Measured for the bar: it does not read the layer's range (`fullTimeExtent` undefined,
  `state: "disabled"`), every `show-*` control is off by default, 11 `effectiveStops` with the default
  `{ count: 10 }` and 80 with a daily interval, `next()` moves `view.timeExtent` one step, `play()` at 200 ms moved it
  7 times in 1.6 s, it binds outside the map only with `reference-element`, and a map with `time-zone="unknown"`
  disables it. The deprecated slider still works and logs a deprecation warning. The 5.1 values held (5 h shift
  in Bogotá, 0 requests in 10 steps, misspelled field silent). Added the saved web map settings
  (`load-persisted-settings-disabled`, `applyTimeSettings`).
- **0.2.0** (2026-10-27): SDK 5.1. Runtime checks in `tests/runtime/casos/arcgis-time-animation.ts`. The time-zone
  pitfall used a false anti-pattern: `new Date("2020-01-01")` is already UTC; the local trap is
  `new Date(2020, 0, 1)` (measured: 0 of 1 records in Bogotá). New top pitfall: the slider does not pick up the
  layer's range (`fullTimeExtent` stays null). A misspelled `timeInfo` field is now measured (silent, no filtering).
  Measured that `view.timeExtent` filters client-side (0 requests in 10 steps), plus `useViewTime` and the
  `layer.timeExtent` intersection. Replaced the comment-only pitfalls and the placeholder web map with a public
  time-enabled layer. `stops.interval` is now a `TimeInterval` (a plain object fails strict TS).
- **0.1.0** (2026-05-31): Initial release.
