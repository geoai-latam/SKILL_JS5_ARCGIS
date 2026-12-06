// snippet-tools.ts — sketch with shared snapping, and a measurement analysis (SDK 5.2). Smoke-tested.
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-sketch";
import "@arcgis/map-components/components/arcgis-snapping-controls";
import "@arcgis/map-components/components/arcgis-exploratory-analysis"; // beta; arcgis-measurement was removed in 5.2
import "@arcgis/map-components/components/arcgis-distance-measurement-2d";
import DistanceMeasurementAnalysis from "@arcgis/core/analysis/DistanceMeasurementAnalysis.js";
import type Polyline from "@arcgis/core/geometry/Polyline.js";
import type MapView from "@arcgis/core/views/MapView.js";

// The two components hold separate SnappingOptions until you share one.
export async function shareSnapping() {
  const sketch = document.querySelector("arcgis-sketch");
  const controls = document.querySelector("arcgis-snapping-controls");
  if (!sketch || !controls) return;
  await sketch.componentOnReady();
  controls.snappingOptions = sketch.snappingOptions;
}

// 5.2 (beta): one snapping configuration on the view; the sketch opts in.
export async function useViewSnapping() {
  const viewElement = document.querySelector("arcgis-map");
  const sketch = document.querySelector("arcgis-sketch");
  const controls = document.querySelector("arcgis-snapping-controls");
  if (!viewElement || !sketch || !controls) return;
  await viewElement.viewOnReady();
  controls.snappingOptions = viewElement.view.options.snapping;
  sketch.useViewOptions = true;
}

export async function measure(view: MapView, line: Polyline) {
  const analysis = new DistanceMeasurementAnalysis({ geometry: line });
  view.analyses.add(analysis);
  const analysisView = await view.whenAnalysisView(analysis);
  return analysisView.type === "distance-measurement-view-2d" ? analysisView.result?.length : undefined;
}
