// snippet-project.ts — reproject geometry with projectOperator (SDK 5.2 names). Smoke-tested.
import { projectExecute, projectIsLoaded, projectLoad } from "@arcgis/core/geometry/operators/projectOperator.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";
import type Point from "@arcgis/core/geometry/Point.js";

export async function toWebMercator(geometry: Point) {
  if (!projectIsLoaded()) await projectLoad(); // load the engine once
  return projectExecute(geometry, new SpatialReference({ wkid: 3857 }));
}
