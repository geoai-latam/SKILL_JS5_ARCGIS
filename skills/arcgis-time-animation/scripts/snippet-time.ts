// snippet-time.ts — drive a time-enabled layer with the time bar component (5.2).
// Runtime-checked on SDK 5.2.12 (tests/runtime/casos/arcgis-time-animation.ts).
import "@arcgis/map-components/components/arcgis-time-bar";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import TimeInterval from "@arcgis/core/time/TimeInterval.js";
import TimeExtent from "@arcgis/core/time/TimeExtent.js";

// Atlantic hurricanes of 2000, a public time-enabled layer.
const hurricanes = new FeatureLayer({
  url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Hurricanes/MapServer/0",
});

// UTC dates: new Date(2000, 7, 1) would be local midnight.
const august = new TimeExtent({
  start: new Date(Date.UTC(2000, 7, 1)),
  end: new Date(Date.UTC(2000, 8, 1)),
});

export async function bindTimeBar(timeBar: HTMLArcgisTimeBarElement) {
  await hurricanes.load();
  timeBar.fullTimeExtent = hurricanes.timeInfo?.fullTimeExtent ?? undefined; // the bar does not read it from the layer
  timeBar.stops = { interval: new TimeInterval({ value: 1, unit: "days" }) };
  // every show-* control is off by default
  timeBar.showPlay = true;
  timeBar.showNext = true;
  timeBar.showPrevious = true;
}

export { hurricanes, august };
