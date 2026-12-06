# Extended Pitfalls: Utility Networks

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis. Measured on SDK 5.2.12 with
> `tests/runtime/casos/arcgis-utility-networks.ts`, without credentials; pitfall 3 is from the SDK types, not
> measured.

## Pitfall 1: Loading a secured network without signing in

### Anti-pattern

```typescript
const un = new UtilityNetwork({ layerUrl: securedUrl });
await un.load(); // waits for a sign-in that never comes
```

### Correct

```typescript
// Register OAuth (see arcgis-authentication) before loading; then:
const un = new UtilityNetwork({ layerUrl: securedUrl });
await un.load();
```

### Impact

Measured with 5.2.12 on Esri's Naperville sample ("Token Required"): `load()` was still pending at 15 s, `loadStatus`
stayed `"loading"`, and a sign-in dialog was added to the page. No error reaches the code.

### Diagnosis

A spinner forever and a dialog the user did not expect; configure authentication.

---

## Pitfall 2: The trace analysis component without a utility network web map

### Anti-pattern

```html
<arcgis-map basemap="osm">
  <arcgis-utility-network-trace-analysis slot="top-right"></arcgis-utility-network-trace-analysis>
</arcgis-map>
```

### Correct

```html
<arcgis-map item-id="YOUR_UN_WEBMAP_ID">
  <arcgis-utility-network-trace-analysis slot="top-right"></arcgis-utility-network-trace-analysis>
</arcgis-map>
```

### Impact

Measured with 5.2.12: the component reports `state: "ready"` and shows its Inputs and Results tabs, but there is nothing
to trace, and the console says "The property `utilityNetworks` is empty but must have at least one element".

### Diagnosis

An empty network selector; check that the map comes from a web map with `utilityNetworks`.

---

## Pitfall 3: Ignoring terminals and ignored starting points

### Anti-pattern

```typescript
const traceLocations = [{ type: "starting-point" as const, globalId: transformerId }]; // no terminalId
```

### Correct

```typescript
const terminals = un.getTerminalConfiguration(transformerGraphic)?.terminals ?? [];
const traceLocations = [{ type: "starting-point" as const, globalId: transformerId, terminalId: terminals[1]?.id }];
// after the trace: if (result.startingPointsIgnored) inspect result.warnings
```

### Impact

On a multi-terminal device, the terminal decides which side of it the trace follows. `terminalId` defaults to
`null` (measured), and a location the network cannot use is reported in `startingPointsIgnored`, not as an error.

### Diagnosis

A trace that returns the wrong side of a device, or almost nothing; check the terminal and `startingPointsIgnored`.

---

## Pitfall 4: Nesting the network picker and expecting it to bind

### Anti-pattern

```html
<arcgis-map item-id="YOUR_UN_WEBMAP_ID">
  <arcgis-utility-network-picker slot="top-right"></arcgis-utility-network-picker>
</arcgis-map>
```

### Correct

```typescript
import "@arcgis/map-components/components/arcgis-utility-network-picker";

const mapEl = document.querySelector("arcgis-map")!;
const picker = document.querySelector("arcgis-utility-network-picker")!;
await mapEl.viewOnReady();
picker.view = mapEl.view; // the picker has no reference-element and does not find the map by itself
picker.addEventListener("arcgisPropertyChange", () => console.log(picker.selectedUtilityNetwork?.title));
```

### Impact

Measured with 5.2.12: nested in the map, the picker had `view: undefined`, `state: "error"` and `error: "No map view
found."`, logged to the console. With `view` set it read the map (in a basemap-only map: "No utility networks found
in the map.").

### Diagnosis

An empty picker with a console error from `[arcgis-utility-network-picker]`; assign `view`.

---

## Pitfall 5: createTraceLocation on a network that is not loaded

### Anti-pattern

```typescript
const un = webMap.utilityNetworks?.at(0)!;
const start = un.createTraceLocation(feature, "starting-point"); // before un.load()
```

### Correct

```typescript
const un = webMap.utilityNetworks?.at(0)!;
await un.load();
const start = un.createTraceLocation(feature, "starting-point");
```

### Impact

Measured with 5.2.12 on an unloaded network: the trace location came back with `globalId: ""` even though the
graphic carried a `globalid` attribute (a point got `terminalId: 1`, a line `percentAlong: 0.5`). A graphic with no
geometry did not throw: it gave `percentAlong: -1`. Nothing fails until the trace ignores the location.

### Diagnosis

`result.startingPointsIgnored` is `true`, or the trace finds nothing; check `start.globalId`.

---

## Pitfall 6: Importing a trace subcomponent that 5.2 removed

### Anti-pattern

```typescript
import "@arcgis/map-components/components/arcgis-utility-network-trace-location-list"; // removed in 5.2
```

### Correct

```typescript
import "@arcgis/map-components/components/arcgis-utility-network-trace-locations";
```

### Impact

`arcgis-utility-network-aggregated-geometry`, `-subnetwork-info`, `-trace-location` and `-trace-location-list` were
`@internal` in 5.1 and are gone from the 5.2.12 package, so their imports no longer resolve. 5.2 publishes
`-trace-locations`, `-trace-inputs`, `-trace-results` and the result items instead.

### Diagnosis

"Failed to resolve import" after the upgrade; use the 5.2 subcomponents listed in `api-detail.md`.
