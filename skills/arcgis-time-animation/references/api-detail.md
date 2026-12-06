# API Reference: Time & Animation

## Table of Contents

- [TimeExtent](#timeextent)
- [view.timeExtent and the layer](#viewtimeextent-and-the-layer)
- [arcgis-time-bar](#arcgis-time-bar)
- [arcgis-time-bar-slider](#arcgis-time-bar-slider)
- [Settings saved in a web map](#settings-saved-in-a-web-map)
- [Deprecated in 5.2](#deprecated-in-52)

---

## TimeExtent

`@arcgis/core/time/TimeExtent.js`

| Property | Type | Description |
|---|---|---|
| `start` | `Date` | Window start (`null` in `cumulative-from-start` mode) |
| `end` | `Date` | Window end (`null` in `cumulative-from-end` mode) |

Build dates with `Date.UTC(...)` or ISO strings; `new Date(y, m, d)` is local midnight.

---

## view.timeExtent and the layer

| Member | Description |
|---|---|
| `view.timeExtent` / `arcgis-map.timeExtent` | The active window; filters all time-aware layers client-side |
| `layer.timeInfo` | `startField` (and optional `endField`) that make a layer time-aware; `fullTimeExtent` once loaded |
| `layer.timeExtent` | A per-layer window; the layer shows its intersection with the view's |
| `layer.useViewTime` | `false` makes the layer ignore `view.timeExtent` |
| `layer.visibilityTimeExtent` | Shows or hides the whole layer by time instead of filtering features |

---

## arcgis-time-bar

`@arcgis/map-components/components/arcgis-time-bar` (since 5.2). Replaces `arcgis-time-slider` and the
`TimeSlider` widget.

| Member | Default | Description |
|---|---|---|
| `fullTimeExtent` | `undefined` | The total range; set it from `layer.timeInfo.fullTimeExtent` (the bar does not read it from the layers) |
| `timeExtent` | | The current window; kept in sync with the map's `timeExtent` when nested or bound with `reference-element` |
| `stops` | `{ count: 10 }` | `{ count, timeExtent? }`, `{ interval: new TimeInterval(...), timeExtent? }` or `{ dates: Date[] }` |
| `effectiveStops` | | Read-only: the dates the `stops` definition produces |
| `mode` | `"time-window"` | `"instant"`, `"cumulative-from-start"`, `"cumulative-from-end"` |
| `playRate` | `1000` | Milliseconds per step |
| `loop` / `reverseAnimation` | `false` | Restart at the end / play backwards |
| `showPlay` / `showNext` / `showPrevious` / `showTimeExtent` / `showSettings` | `false` | Every control is off by default |
| `format` | `"date"` | `"date-time"` adds hours, minutes and seconds to the labels |
| `timeZone` | the map's | Inherited from `arcgis-map`/`arcgis-scene`; `"system"` when unbound; `"unknown"` disables the controls |
| `floating` | `false` | Rounded corners and a shadow |
| `loadPersistedSettingsDisabled` | `false` | Ignore the time slider settings saved in the web map |
| `state` | | `"ready"`, `"playing"` or `"disabled"` |
| `play()` / `stop()` / `next()` / `previous()` | | Return promises |
| `applyTimeSettings(settings)` | | Apply settings from `timeUtils.getTimeSliderSettingsFromWebDocument()` |
| `@arcgisPropertyChange` | | `detail.name` is `"timeExtent"`, `"fullTimeExtent"`, `"effectiveStops"` or `"state"` |

Slots: `time-extent` (one `arcgis-time-bar-slider`, nothing else), `actions-end`, `settings`.

---

## arcgis-time-bar-slider

`@arcgis/map-components/components/arcgis-time-bar-slider` (since 5.2). Goes in the bar's `time-extent` slot and
takes its range and stops from the bar.

| Member | Default | Description |
|---|---|---|
| `showMin` / `showMax` | `false` | Start and end labels (or the `min`/`max` slots) |
| `showTicks` | `false` | Ticks; put an `arcgis-ticks` in the `content-end` slot for custom ones |
| `popoverDisplay` | `"none"` | `"always"`, `"auto"` or `"none"` for the thumb labels |
| `lockTimeWindow` / `showLockTimeWindow` | `false` | Keep the window length while dragging |

---

## Settings saved in a web map

By default the bar loads the time slider settings stored in a web map or web scene and overwrites `fullTimeExtent`,
`stops`, `mode`, `playRate`, `loop` and `timeExtent` with them. Either do not set those properties, or set
`load-persisted-settings-disabled`. To tweak the saved settings:

```typescript
import * as timeUtils from "@arcgis/core/support/timeUtils.js";

const settings = await timeUtils.getTimeSliderSettingsFromWebDocument(webMap);
if (settings) {
  settings.playRate = 2000;
  await timeBar.applyTimeSettings(settings);
}
```

---

## Deprecated in 5.2

| Deprecated | Since | Replacement |
|---|---|---|
| `arcgis-time-slider` | 5.2 | `arcgis-time-bar` (+ `arcgis-time-bar-slider`) |
| `@arcgis/core/widgets/TimeSlider.js` | 5.0 | `arcgis-time-bar` |
| `@arcgis/core/widgets/TimeSlider/TimeSliderViewModel.js` | 5.2 | `arcgis-time-bar` |

The widget goes away in 6.0 (Q1 2027) with the rest of the widgets.
