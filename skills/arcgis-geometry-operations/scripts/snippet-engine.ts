// snippet-engine.ts: geometryEngine is deprecated since 4.32. This is the same analysis it used to do,
// written with operators (SDK 5.2 named exports). Smoke-tested.
import { containsExecute } from "@arcgis/core/geometry/operators/containsOperator.js";
import { geodesicBufferExecute, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
import type Polygon from "@arcgis/core/geometry/Polygon.js";
import type Point from "@arcgis/core/geometry/Point.js";

export async function analyze(area: Polygon, candidate: Point) {
  await geodesicBufferLoad(); // geodesic operators throw before load()
  const contains = containsExecute(area, candidate);
  const buffered = geodesicBufferExecute(candidate, 500, { unit: "meters" });
  return { contains, buffered };
}
