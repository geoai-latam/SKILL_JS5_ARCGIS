// SDK 5.2: operators as named exports (projectExecute, projectLoad…), not projectOperator.execute.
import { projectExecute, projectExecuteMany, projectIsLoaded, projectLoad } from "@arcgis/core/geometry/operators/projectOperator.js";
import * as geographicTransformationUtils from "@arcgis/core/geometry/operators/support/geographicTransformationUtils.js";
import { intersectsExecute } from "@arcgis/core/geometry/operators/intersectsOperator.js";
import { geodeticDistanceExecute, geodeticDistanceLoad } from "@arcgis/core/geometry/operators/geodeticDistanceOperator.js";
import * as webMercatorUtils from "@arcgis/core/geometry/support/webMercatorUtils.js";
import SpatialReference from "@arcgis/core/geometry/SpatialReference.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import { intento } from "./_util.ts";

const sr = (wkid: number) => new SpatialReference({ wkid });
// Plaza de Bolívar, Bogotá (approx.)
const BOGOTA = { x: -74.0761, y: 4.5981 };
const p = (wkid = 4326, z?: number) => new Point({ x: BOGOTA.x, y: BOGOTA.y, ...(z !== undefined ? { z } : {}), spatialReference: sr(wkid) });
const f = (n: number | undefined, d = 2) => (n === undefined ? "—" : n.toFixed(d));

export async function run() {
  const r = [
    await intento("projectExecute ANTES de projectLoad()", async () => {
      const antes = projectIsLoaded();
      try { const g = projectExecute(p(), sr(3116)) as Point; return `isLoaded=${antes} · no lanza · resultado=${g ? `${f(g.x)}, ${f(g.y)}` : g}`; }
      catch (e) { return `isLoaded=${antes} · lanza: ${(e as Error).message}`; }
    }),
    await intento("geographicTransformationUtils.getTransformations ANTES de su load()", async () => {
      const antes = geographicTransformationUtils.isLoaded();
      try { const n = geographicTransformationUtils.getTransformations(sr(4218), sr(4326)).length; return `isLoaded=${antes} · no lanza · ${n} transformaciones`; }
      catch (e) { return `isLoaded=${antes} · lanza: ${(e as Error).message}`; }
    }),
  ];
  await projectLoad();
  await geographicTransformationUtils.load();
  await geodeticDistanceLoad();
  r.push(
    await intento("4326 → 3116 (MAGNA-SIRGAS / Colombia Bogota zone) y → 9377 (Origen Nacional)", async () => {
      const a = projectExecute(p(), sr(3116)) as Point;
      const b = projectExecute(p(), sr(9377)) as Point;
      return `3116: ${f(a?.x)}, ${f(a?.y)} · 9377: ${f(b?.x)}, ${f(b?.y)}`;
    }),
    await intento("Datum Bogotá 1975 (4218) → WGS84 sin transformación vs. con getTransformation", async () => {
      const sin = projectExecute(p(4218), sr(4326)) as Point;
      const t = geographicTransformationUtils.getTransformation(sr(4218), sr(4326));
      const con = projectExecute(p(4218), sr(4326), { geographicTransformation: t }) as Point;
      const d = geodeticDistanceExecute(sin, con, { unit: "meters" });
      const lista = geographicTransformationUtils.getTransformations(sr(4218), sr(4326)).length;
      return `transformación por defecto: ${t ? t.steps.map((s) => s.wkid).join("+") : "ninguna"} (${lista} disponibles) · diferencia entre sin y con: ${f(d, 1)} m`;
    }),
    await intento("Bogotá 1975: tratar sus coordenadas como WGS84 (solo cambiar la etiqueta) — ¿cuánto se corre?", async () => {
      const bien = projectExecute(p(4218), sr(4326)) as Point;
      const relabel = p(4326);
      const ts = geographicTransformationUtils.getTransformations(sr(4218), sr(4326));
      const ds = ts.map((t) => geodeticDistanceExecute(bien, projectExecute(p(4218), sr(4326), { geographicTransformation: t }) as Point, { unit: "meters" }) ?? 0);
      return `corrimiento por reetiquetar: ${f(geodeticDistanceExecute(bien, relabel, { unit: "meters" }), 0)} m · entre las ${ts.length} transformaciones: hasta ${f(Math.max(...ds), 1)} m`;
    }),
    await intento("Bogotá 1975 con areaOfInterestExtent de Colombia", async () => {
      const aoi = new Polygon({ rings: [[[-79, -4.3], [-66.8, -4.3], [-66.8, 12.5], [-79, 12.5], [-79, -4.3]]], spatialReference: sr(4326) }).extent;
      const t = geographicTransformationUtils.getTransformation(sr(4218), sr(4326), aoi);
      return `por defecto con AOI: ${t?.steps.map((s) => s.wkid).join("+")}`;
    }),
    await intento("NAD27 (4267) → WGS84: ¿execute elige solo una transformación?", async () => {
      const q = new Point({ x: -100, y: 40, spatialReference: sr(4267) });
      const sin = projectExecute(q, sr(4326)) as Point;
      const t = geographicTransformationUtils.getTransformation(sr(4267), sr(4326), null);
      const con = projectExecute(q, sr(4326), { geographicTransformation: t }) as Point;
      return `sin opción: ${f(sin.x, 6)}, ${f(sin.y, 6)} · con getTransformation: ${f(con.x, 6)}, ${f(con.y, 6)} · Δ=${f(geodeticDistanceExecute(sin, con, { unit: "meters" }), 1)} m`;
    }),
    await intento("intersectsOperator con geometrías en SR distintos (4326 vs 3857)", async () => {
      const a = new Polygon({ rings: [[[-75, 4], [-73, 4], [-73, 5], [-75, 5], [-75, 4]]], spatialReference: sr(4326) });
      const b = webMercatorUtils.geographicToWebMercator(a) as Polygon;
      try { return `devuelve ${intersectsExecute(a, b)} (son el mismo polígono)`; }
      catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("webMercatorUtils con MAGNA-SIRGAS geográfico (4686)", async () => {
      const ok = webMercatorUtils.canProject(sr(4686), sr(3857));
      const g = webMercatorUtils.geographicToWebMercator(p(4686));
      return `canProject(4686→3857)=${ok} · geographicToWebMercator devuelve SR ${g?.spatialReference?.wkid}`;
    }),
    await intento("Ejes al revés: Point({ x: lat, y: lon })", async () => {
      const g = webMercatorUtils.geographicToWebMercator(new Point({ x: BOGOTA.y, y: BOGOTA.x, spatialReference: sr(4326) })) as Point;
      const bien = webMercatorUtils.geographicToWebMercator(p()) as Point;
      return `al revés: ${f(g.x, 0)}, ${f(g.y, 0)} · bien: ${f(bien.x, 0)}, ${f(bien.y, 0)} · sin error`;
    }),
    await intento("webMercator cerca del polo: lat 85.06, 89.9 y 90", async () => {
      return [85.06, 89.9, 90].map((lat) => {
        const g = webMercatorUtils.geographicToWebMercator(new Point({ x: 0, y: lat, spatialReference: sr(4326) })) as Point;
        return `${lat}→${f(g.y, 0)}`;
      }).join(" · ");
    }),
    await intento("Pitfall 4: execute al mismo SR — ¿devuelve el mismo objeto?", async () => {
      const g = p();
      const out = projectExecute(g, sr(4326));
      return `mismo objeto=${out === g} · igual=${out?.equals(g)}`;
    }),
    await intento("Z: 4326 con z=2600 → 3116", async () => {
      const g = projectExecute(p(4326, 2600), sr(3116)) as Point;
      return `hasZ=${g.hasZ} · z=${g.z}`;
    }),
    await intento("executeMany con SR mezclados en el arreglo", async () => {
      try { const out = projectExecuteMany([p(4326), webMercatorUtils.geographicToWebMercator(p()) as Point], sr(3116)) as Point[]; return out.map((g) => `${f(g?.x)}, ${f(g?.y)}`).join(" | "); }
      catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("5.2: isUsable / isTransformationUsable / returnUnusable (Bogotá 1975 y NAD27 → WGS84)", async () => {
      const out: string[] = [];
      for (const [wkid, aoi] of [[4218, null], [4267, null], [4267, new Polygon({ rings: [[[-125, 24], [-66, 24], [-66, 49], [-125, 49], [-125, 24]]], spatialReference: sr(4267) }).extent]] as const) {
        const usables = geographicTransformationUtils.getTransformations(sr(wkid), sr(4326), aoi);
        const todas = geographicTransformationUtils.getTransformations(sr(wkid), sr(4326), aoi, true);
        const noUsables = todas.filter((t) => !geographicTransformationUtils.isTransformationUsable(t));
        const def = geographicTransformationUtils.getTransformation(sr(wkid), sr(4326), aoi);
        const defTodas = geographicTransformationUtils.getTransformation(sr(wkid), sr(4326), aoi, true);
        const props = [...new Set(usables.map((t) => String(t.isUsable)))].join("/");
        out.push(`${wkid}${aoi ? "+AOI" : ""}: usables=${usables.length} (isUsable=${props}) · con returnUnusable=${todas.length} (no usables=${noUsables.length}) · por defecto=${def?.steps.map((s) => s.wkid).join("+")} · por defecto con returnUnusable=${defTodas?.steps.map((s) => s.wkid).join("+")} usable=${defTodas ? geographicTransformationUtils.isTransformationUsable(defTodas) : "-"}`);
        if (noUsables[0]) {
          try {
            const q = new Point({ x: -100, y: 40, spatialReference: sr(wkid) });
            const g = projectExecute(q, sr(4326), { geographicTransformation: noUsables[0] }) as Point;
            const bien = projectExecute(q, sr(4326), { geographicTransformation: def }) as Point;
            out.push(`  proyectar con una no usable (${noUsables[0].steps.map((s) => s.wkid).join("+")}): ${g ? `${f(g.x, 6)}, ${f(g.y, 6)} · a ${f(geodeticDistanceExecute(g, bien, { unit: "meters" }), 1)} m de la usable por defecto` : String(g)}`);
          }
          catch (e) { out.push(`  proyectar con una no usable lanza: ${(e as Error).message}`); }
        }
      }
      return out.join(" · ");
    }),
  );
  return r;
}
