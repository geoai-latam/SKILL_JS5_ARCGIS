// SDK 5.2: the operators are named exports (bufferExecute, geodesicBufferLoad…). The old namespace
// form (bufferOperator.execute) is deprecated; one check measures what it does at runtime.
import { bufferExecute, bufferExecuteMany } from "@arcgis/core/geometry/operators/bufferOperator.js";
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
import { geodesicBufferExecute, geodesicBufferIsLoaded, geodesicBufferLoad } from "@arcgis/core/geometry/operators/geodesicBufferOperator.js";
import { intersectionExecute } from "@arcgis/core/geometry/operators/intersectionOperator.js";
import { unionExecuteMany } from "@arcgis/core/geometry/operators/unionOperator.js";
import { containsExecute } from "@arcgis/core/geometry/operators/containsOperator.js";
import { simplifyExecute, simplifyIsSimple } from "@arcgis/core/geometry/operators/simplifyOperator.js";
import { areaExecute } from "@arcgis/core/geometry/operators/areaOperator.js";
import { geodeticAreaExecute, geodeticAreaLoad } from "@arcgis/core/geometry/operators/geodeticAreaOperator.js";
import { geodeticLengthExecute, geodeticLengthIsLoaded, geodeticLengthLoad } from "@arcgis/core/geometry/operators/geodeticLengthOperator.js";
import * as geometryEngine from "@arcgis/core/geometry/geometryEngine.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import { intento } from "./_util.ts";

const WGS = { wkid: 4326 }, WM = { wkid: 3857 };
const bog = new Point({ longitude: -74.08, latitude: 4.6 });

/** Runs fn and returns the console.warn lines it produced. */
function avisosDe(fn: () => unknown): { valor: unknown; avisos: string[] } {
  const avisos: string[] = [];
  const w = console.warn;
  console.warn = (...a: unknown[]) => { avisos.push(a.map(String).join(" ").replace(/\s+/g, " ").slice(0, 160)); w(...a); };
  try { return { valor: fn(), avisos }; } finally { console.warn = w; }
}

export async function run() {
  const r = [
    // Before any load(): these two must run first.
    await intento("geodeticLengthExecute (nombre 5.2) sin geodeticLengthLoad()", async () => {
      const ruta = new Polyline({ paths: [[[-74.08, 4.6], [-75.57, 6.25]]], spatialReference: WGS });
      try { const l = geodeticLengthExecute(ruta, { unit: "kilometers" }); return `isLoaded=${geodeticLengthIsLoaded()} · no lanza · ${l}`; }
      catch (e) { return `lanza: ${(e as Error).message} · isLoaded=${geodeticLengthIsLoaded()}`; }
    }),
    await intento("geodesicBufferExecute (nombre 5.2) sin geodesicBufferLoad()", async () => {
      try {
        const p = geodesicBufferExecute(bog, 1000, { unit: "meters" });
        return `isLoaded=${geodesicBufferIsLoaded()} · devuelve ${p ? "polígono" : String(p)}`;
      } catch (e) { return `lanza: ${(e as Error).message} · isLoaded=${geodesicBufferIsLoaded()}`; }
    }),
  ];
  await geodeticAreaLoad();
  r.push(
    await intento("Inicio Rápido viejo: bufferExecute (planar) sobre un punto en lon/lat con 1000 m", async () => {
      try {
        const p = bufferExecute(bog, 1000, { unit: "meters" });
        return `devuelve ${p ? "polígono" : String(p)}`;
      } catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("geodesicBufferExecute después de geodesicBufferLoad(): área del círculo de 1 km", async () => {
      await geodesicBufferLoad();
      const p = geodesicBufferExecute(bog, 1000, { unit: "meters" })!;
      return `isLoaded=${geodesicBufferIsLoaded()} · área geodésica=${geodeticAreaExecute(p, { unit: "square-kilometers" })!.toFixed(3)} km²`;
    }),
    await intento("Nombre viejo bufferOperator.execute en 5.2: ¿funciona? ¿avisa?", async () => {
      const pb = new Point({ x: -8246616, y: 512620, spatialReference: WM });
      const a = avisosDe(() => bufferOperator.execute(pb, 100));
      const b = avisosDe(() => bufferOperator.execute(pb, 100));
      const n = avisosDe(() => bufferExecute(pb, 100));
      return `funciona=${!!a.valor} · avisos 1.ª llamada=${a.avisos.length}${a.avisos[0] ? ` («${a.avisos[0]}»)` : ""} · 2.ª llamada=${b.avisos.length} · bufferExecute=${n.avisos.length}`;
    }),
    await intento("bufferExecute planar en Web Mercator a 60° de latitud (1000 m)", async () => {
      const p60 = new Point({ x: 1113195, y: 8399738, spatialReference: WM }); // ≈ 10°E, 60°N
      const planar = bufferExecute(p60, 1000, { unit: "meters" })!;
      const pb = new Point({ x: -8246616, y: 512620, spatialReference: WM }); // Bogotá
      const pbog = bufferExecute(pb, 1000, { unit: "meters" })!;
      return `a 60°N: área real=${geodeticAreaExecute(planar, { unit: "square-kilometers" })!.toFixed(3)} km² · en Bogotá: ${geodeticAreaExecute(pbog, { unit: "square-kilometers" })!.toFixed(3)} km² · esperado 3,142`;
    }),
    await intento("geometryEngine en 5.2: ¿funciona? ¿avisa deprecación?", async () => {
      const g = avisosDe(() => {
        const area = geometryEngine.geodesicBuffer(bog, 500, "meters") as Polygon;
        return [area, geometryEngine.contains(area, bog)] as const;
      });
      const [area, dentro] = g.valor as [Polygon, boolean];
      return `geometryEngine.contains=${dentro} · containsExecute=${containsExecute(area, bog)} · avisos=${g.avisos.length}${g.avisos.length ? ": " + g.avisos[0] : ""}`;
    }),
    await intento("Pitfall 2: polígono en moño (auto-intersecado)", async () => {
      const mono = new Polygon({ rings: [[[0, 0], [10, 10], [10, 0], [0, 10], [0, 0]]], spatialReference: WM });
      const caja = new Polygon({ rings: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]], spatialReference: WM });
      const simple = simplifyIsSimple(mono);
      const sin = intersectionExecute(mono, caja);
      const limpio = simplifyExecute(mono) as Polygon;
      const con = intersectionExecute(limpio, caja);
      const a = (g: unknown) => (g ? areaExecute(g as Polygon).toFixed(1) : String(g));
      return `isSimple=${simple} · área planar del moño=${a(mono)} · intersección sin simplificar=${a(sin)} · simplificado: ${limpio.rings.length} anillos, área=${a(limpio)} · intersección=${a(con)} (área real de los dos triángulos: 50)`;
    }),
    await intento("Pitfall ext. 1: intersección con referencias espaciales distintas", async () => {
      const a = geodesicBufferExecute(bog, 1000, { unit: "meters" })!; // 4326
      const bWM = bufferExecute(new Point({ x: -8246616, y: 512620, spatialReference: WM }), 1000, { unit: "meters" })!;
      try {
        const res = intersectionExecute(a, bWM);
        return `no lanza · resultado=${res ? `${res.type} vacío=${(res as Polygon).rings?.length === 0}` : String(res)}`;
      } catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("Pitfall 3: 5000 buffers con un loop vs bufferExecuteMany", async () => {
      const pts = Array.from({ length: 5000 }, (_, i) => new Point({ x: -8246616 + i * 50, y: 512620, spatialReference: WM }));
      let t = performance.now();
      pts.forEach((g) => bufferExecute(g, 100));
      const loop = performance.now() - t;
      t = performance.now();
      const many = bufferExecuteMany(pts, pts.map(() => 100));
      const tMany = performance.now() - t;
      t = performance.now();
      const u = bufferExecuteMany(pts, pts.map(() => 100), { union: true });
      const unidos = performance.now() - t;
      return `loop=${loop.toFixed(0)} ms · executeMany=${tMany.toFixed(0)} ms (${many.length}) · executeMany union=${unidos.toFixed(0)} ms (${u.length} polígono) · los dos son síncronos (bloquean el hilo)`;
    }),
    await intento("geodeticLengthExecute Bogotá → Medellín", async () => {
      await geodeticLengthLoad();
      const ruta = new Polyline({ paths: [[[-74.08, 4.6], [-75.57, 6.25]]], spatialReference: WGS });
      return `geodésica=${geodeticLengthExecute(ruta, { unit: "kilometers" })!.toFixed(1)} km`;
    }),
    await intento("unionExecuteMany", async () => {
      const a = new Polygon({ rings: [[[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]]], spatialReference: WM });
      const b = new Polygon({ rings: [[[5, 0], [5, 10], [15, 10], [15, 0], [5, 0]]], spatialReference: WM });
      const u = unionExecuteMany([a, b]);
      return `${u?.type} · área=${areaExecute(u as Polygon)}`;
    }),
  );
  return r;
}
