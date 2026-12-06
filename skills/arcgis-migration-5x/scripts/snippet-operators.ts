// snippet-operators.ts — 5.2 operator names (what geometry-operator-renames writes). Run against SDK 5.2.12.
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
import { projectExecute, projectIsLoaded, projectLoad } from "@arcgis/core/geometry/operators/projectOperator.js";
import { unionExecuteMany } from "@arcgis/core/geometry/operators/unionOperator.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";
import type Polygon from "@arcgis/core/geometry/Polygon.js";
import type Polyline from "@arcgis/core/geometry/Polyline.js";

const options: BufferExecuteOptions = { unit: "meters" };

export async function corridor(line: Polyline, parcels: Polygon[]) {
  if (!projectIsLoaded()) await projectLoad();
  const projected = projectExecute(line, new SpatialReference({ wkid: 3857 })) as Polyline;
  const buffer = bufferExecute(projected, 250, options);
  const union = unionExecuteMany(parcels);
  return { buffer, union };
}
