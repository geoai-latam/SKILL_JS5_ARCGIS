import * as geoprocessor from "@arcgis/core/rest/geoprocessor.js";
import FeatureSet from "@arcgis/core/rest/support/FeatureSet.js";
import LinearUnit from "@arcgis/core/rest/support/LinearUnit.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import OutDistance from "@arcgis/core/rest/support/OutDistance.js";
import esriConfig from "@arcgis/core/config.js";
import { intento } from "./_util.ts";

// Public sample GP services: Viewshed is synchronous, 911 Calls Hotspot asynchronous.
const VIEWSHED = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Elevation/ESRI_Elevation_World/GPServer/Viewshed";
const HOTSPOT = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/911CallsHotspot/GPServer/911%20Calls%20Hotspot";
const CIUDADES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0";
// ArcGIS Online hosted layer (SR 4326) that advertises supportsOutDistance (5.2 Query.outDistance).
const CIUDADES_AGOL = "https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/USA_Major_Cities_/FeatureServer/0";
const espera = (ms = 300) => new Promise((ok) => setTimeout(ok, ms));
// GET requests carry the parameters in the URL, so a marker in a parameter shows up in Resource Timing; a POST does not.
const porGet = (marca: string) => performance.getEntriesByType("resource").some((e) => e.name.includes("GPServer") && e.name.includes(marca));
const obsLargo = (marca: string, n: number) => new FeatureSet({ features: [new Graphic({ geometry: new Point({ longitude: -122.42, latitude: 37.77 }), attributes: { nota: `${marca}${"x".repeat(n)}` } })] });
const obs = () => new FeatureSet({ features: [new Graphic({ geometry: new Point({ longitude: -122.42, latitude: 37.77 }) })] });
const fallo = (e: unknown) => { const x = e as { name?: string; message?: string; details?: { messages?: unknown[] } }; return `${x.name}: ${x.message?.slice(0, 120)}`; };
type Res = { results: Array<{ paramName: string; dataType: string; value: { features?: unknown[] } }>; messages: unknown[] };

export async function run() {
  return [
    await intento("execute (síncrono) con FeatureSet y LinearUnit", async () => {
      const r = (await geoprocessor.execute(VIEWSHED, { Input_Observation_Point: obs(), Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }) })) as Res;
      const v = r.results[0];
      return `claves del resultado=${Object.keys(r).join(",")} · results[0]=${v.paramName}/${v.dataType} · polígonos=${v.value.features?.length} · value es FeatureSet=${v.value instanceof FeatureSet}`;
    }),
    await intento("Viewshed_Distance como número suelto (lo que enseñaba la skill)", async () =>
      geoprocessor.execute(VIEWSHED, { Input_Observation_Point: obs(), Viewshed_Distance: 5000 }).then((r) => `resolvió: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo)),
    await intento("Pitfall ext. 2: un Graphic suelto en vez de FeatureSet", async () =>
      geoprocessor.execute(VIEWSHED, { Input_Observation_Point: new Graphic({ geometry: new Point({ longitude: -122.42, latitude: 37.77 }) }), Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }) }).then((r) => `resolvió: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo)),
    await intento("Pitfall ext. 2: featureSet.toJSON() (lo que enseñaba como correcto)", async () =>
      geoprocessor.execute(VIEWSHED, { Input_Observation_Point: obs().toJSON(), Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }) }).then((r) => `resolvió: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo)),
    await intento("Pitfall 2: nombre de parámetro en minúsculas", async () =>
      geoprocessor.execute(VIEWSHED, { input_observation_point: obs(), viewshed_distance: new LinearUnit({ distance: 5, units: "kilometers" }) }).then((r) => `resolvió: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo)),
    await intento("Pitfall 1: execute sobre un servicio asíncrono", async () =>
      geoprocessor.execute(HOTSPOT, { Query: "(\"DATE\" > date '1998-01-01 00:00:00' AND \"DATE\" < date '1998-01-31 00:00:00')" }).then(() => "resolvió", fallo)),
    await intento("submitJob + waitForJobCompletion + fetchResultData", async () => {
      const estados: string[] = [];
      const job = await geoprocessor.submitJob(HOTSPOT, { Query: "(\"DATE\" > date '1998-01-01 00:00:00' AND \"DATE\" < date '1998-01-31 00:00:00')" });
      const fin = await job.waitForJobCompletion({ interval: 1500, statusCallback: (j) => { if (estados.at(-1) !== j.jobStatus) estados.push(j.jobStatus); } });
      const out = await fin.fetchResultData("Hotspot_Raster").then((p) => `${p.paramName}/${p.dataType}`, fallo);
      return `estados=${estados.join(">")} · final=${fin.jobStatus} · salida=${out}`;
    }),
    await intento("Pitfall ext. 1: un trabajo que falla ¿resuelve o rechaza?", async () => {
      const job = await geoprocessor.submitJob(HOTSPOT, { Query: "esto no es SQL" });
      return job.waitForJobCompletion({ interval: 1500 }).then((j) => `resolvió con jobStatus=${j.jobStatus}`, (e) => `rechazó con ${Object.prototype.toString.call(e)} · claves=${Object.keys(e ?? {}).join(",")} · jobStatus del rechazo=${(e as { jobStatus?: string })?.jobStatus} · mensajes=${JSON.stringify((e as { messages?: Array<{ description: string }> })?.messages?.map((m) => m.description).slice(-2))}`);
    }),
    await intento("Pitfall 3: estadísticas en el servidor vs bajar features", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      const q = l.createQuery();
      q.outStatistics = [{ statisticType: "sum", onStatisticField: "pop2000", outStatisticFieldName: "total" }] as never;
      const s = await l.queryFeatures(q);
      const todos = await l.queryFeatures({ where: "1=1", outFields: ["pop2000"] } as never);
      const suma = todos.features.reduce((a, f) => a + (f.attributes.pop2000 as number), 0);
      return `estadística total=${s.features[0].attributes.total} · bajando features: ${todos.features.length} filas, suma=${suma} · exceededTransferLimit=${todos.exceededTransferLimit}`;
    }),
    await intento("Pitfall ext. 3: outStatistics sin outStatisticFieldName", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      const q = l.createQuery();
      q.outStatistics = [{ statisticType: "sum", onStatisticField: "pop2000" }] as never;
      const s = await l.queryFeatures(q).then((r) => `atributos=${JSON.stringify(r.features[0]?.attributes)}`, fallo);
      return s;
    }),
    await intento("groupByFieldsForStatistics", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      const q = l.createQuery();
      q.outStatistics = [{ statisticType: "count", onStatisticField: "objectid", outStatisticFieldName: "n" }] as never;
      q.groupByFieldsForStatistics = ["st"];
      q.orderByFields = ["n DESC"];
      const r = await l.queryFeatures(q);
      return `grupos=${r.features.length} · 1.º=${JSON.stringify(r.features[0]?.attributes)} · geometría=${r.features[0]?.geometry ?? "null"}`;
    }),
    await intento("Nombre de parámetro mal escrito", async () =>
      geoprocessor.execute(VIEWSHED, { Observation_Point: obs().toJSON(), Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }) }).then((r) => `resolvió: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo)),
    await intento("Repetición: execute con la instancia FeatureSet (en caliente)", async () => {
      const t = performance.now();
      return geoprocessor.execute(VIEWSHED, { Input_Observation_Point: obs(), Viewshed_Distance: new LinearUnit({ distance: 5, units: "kilometers" }) }).then((r) => `resolvió en ${Math.round(performance.now() - t)} ms: polígonos=${(r as Res).results[0]?.value.features?.length}`, fallo);
    }),
    await intento("5.2 maxUrlLength en GP: ¿execute va por GET o POST? (entrada corta y entrada de ~3000 caracteres)", async () => {
      performance.setResourceTimingBufferSize(10000); performance.clearResourceTimings();
      const km = new LinearUnit({ distance: 5, units: "kilometers" });
      const corre = async (marca: string, n: number, ro?: object) => {
        const t = performance.now();
        const r = await geoprocessor.execute(VIEWSHED, { Input_Observation_Point: obsLargo(marca, n), Viewshed_Distance: km }, undefined, ro as never)
          .then((x) => `${(x as Res).results[0]?.value.features?.length} polígonos`, fallo);
        await espera();
        return `${r} · ${porGet(marca) ? "GET" : "POST"} · ${Math.round(performance.now() - t)} ms`;
      };
      return [
        `esriConfig.request.maxUrlLength=${esriConfig.request.maxUrlLength}`,
        `corta por defecto: ${await corre("gpAcorta", 10)}`,
        `~3000 por defecto: ${await corre("gpBlarga", 3000)}`,
        `~3000 con maxUrlLength 0: ${await corre("gpClarga", 3000, { maxUrlLength: 0 })}`,
        `~20000 con maxUrlLength 0: ${await corre("gpDenorme", 20000, { maxUrlLength: 0 })}`,
        `~20000 por defecto: ${await corre("gpEenorme", 20000)}`,
      ].join(" · ");
    }),
    await intento("5.2 maxUrlLength en submitJob: Query de más de 2000 caracteres", async () => {
      performance.setResourceTimingBufferSize(10000);
      const corta = "(\"DATE\" > date '1998-01-01 00:00:00' AND \"DATE\" < date '1998-01-31 00:00:00')";
      // Same filter, padded with OR clauses that match nothing, so the result does not change.
      const larga = `${corta} OR (${Array.from({ length: 60 }, (_, i) => `"DATE" = date '1901-01-${String((i % 28) + 1).padStart(2, "0")} 00:00:00'`).join(" OR ")})`;
      const corre = async (query: string, ro?: object) => {
        performance.clearResourceTimings();
        const job = await geoprocessor.submitJob(HOTSPOT, { Query: query }, undefined, ro as never);
        await espera();
        const metodo = performance.getEntriesByType("resource").some((e) => e.name.includes("/submitJob?")) ? "GET" : "POST";
        const fin = await job.waitForJobCompletion({ interval: 1500 }).then((j) => j.jobStatus, (e) => `rechazó: ${(e as { jobStatus?: string }).jobStatus}`);
        return `${metodo} · ${fin}`;
      };
      return `larga (${larga.length}) por defecto: ${await corre(larga)}`;
    }),
    await intento("5.2 maxUrlLength 0 en submitJob con la misma Query larga", async () => {
      performance.setResourceTimingBufferSize(10000); performance.clearResourceTimings();
      const corta = "(\"DATE\" > date '1998-01-01 00:00:00' AND \"DATE\" < date '1998-01-31 00:00:00')";
      const larga = `${corta} OR (${Array.from({ length: 60 }, (_, i) => `"DATE" = date '1901-01-${String((i % 28) + 1).padStart(2, "0")} 00:00:00'`).join(" OR ")})`;
      const job = await geoprocessor.submitJob(HOTSPOT, { Query: larga }, undefined, { maxUrlLength: 0 });
      await espera();
      const metodo = performance.getEntriesByType("resource").some((e) => e.name.includes("/submitJob?")) ? "GET" : "POST";
      const fin = await job.waitForJobCompletion({ interval: 1500 }).then((j) => j.jobStatus, (e) => `rechazó: ${(e as { jobStatus?: string }).jobStatus}`);
      return `${metodo} · ${fin}`;
    }),
    await intento("5.2 los 5 más cercanos: num + distance sin outDistance vs con Query.outDistance", async () => {
      const l = new FeatureLayer({ url: CIUDADES_AGOL });
      const centro = new Point({ longitude: -77.0369, latitude: 38.9072 });
      const base = () => { const q = l.createQuery(); q.geometry = centro; q.distance = 100; q.units = "kilometers"; q.outFields = ["NAME"]; q.returnGeometry = false; q.num = 5; return q; };
      const ingenua = await l.queryFeatures(base());
      const q = base();
      q.outDistance = new OutDistance({ returnDistance: true, order: "ascending" });
      const cercanas = await l.queryFeatures(q);
      const todas = base(); todas.num = 2000;
      todas.outDistance = new OutDistance({ returnDistance: true, order: "ascending" });
      const n = (await l.queryFeatures(todas)).features.length;
      const nombres = (fs: { features: Array<{ attributes: Record<string, unknown> }> }) => fs.features.map((f) => f.attributes.NAME).join(", ");
      return `en 100 km hay ${n} ciudades · sin outDistance: ${nombres(ingenua)} · con outDistance: ${nombres(cercanas)} · distance=${cercanas.features.map((f) => f.distance?.toFixed(3)).join(",")} (grados: servicio 4326) · ordenado=${cercanas.features.every((f, i, a) => i === 0 || (a[i - 1].distance ?? 0) <= (f.distance ?? 0))}`;
    }),
  ];
}
