// snippet-operators.ts: buffer + intersection with operators, for projected geometry (SDK 5.2 named exports).
// The planar bufferExecute throws on lon/lat input with a linear unit; use geodesicBufferExecute there.
import { bufferExecute } from "@arcgis/core/geometry/operators/bufferOperator.js";
import { intersectionExecute } from "@arcgis/core/geometry/operators/intersectionOperator.js";
import Point from "@arcgis/core/geometry/Point.js";

export function bufferAndIntersect(a: Point, b: Point) {
  const bufA = bufferExecute(a, 1000, { unit: "meters" });
  const bufB = bufferExecute(b, 1000, { unit: "meters" });
  if (!bufA || !bufB) return null;
  return intersectionExecute(bufA, bufB); // null if the spatial references differ
}
