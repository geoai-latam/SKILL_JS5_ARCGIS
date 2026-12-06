import ImageryLayer from "@arcgis/core/layers/ImageryLayer.js";
import ImageryTileLayer from "@arcgis/core/layers/ImageryTileLayer.js";
import RasterFunction from "@arcgis/core/layers/support/RasterFunction.js";
import * as rasterFunctionUtils from "@arcgis/core/layers/support/rasterFunctionUtils.js";
import Point from "@arcgis/core/geometry/Point.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-oriented-imagery-viewer";
import "@arcgis/map-components/components/arcgis-video-player";
import { intento } from "./_util.ts";

// Public Esri Landsat 8 service (metadata answers fast; identify/query hung >60 s on 2026-10-27).
const LANDSAT = "https://landsat2.arcgis.com/arcgis/rest/services/Landsat/MS/ImageServer";
// Public 4-band sample (Blue, Green, Red, NearInfrared; 0-based 0..3), fast identify.
const TORONTO = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Toronto/ImageServer";
const SELVA = new Point({ longitude: -79.392, latitude: 43.663 }); // Queen's Park (trees)
const RIO = new Point({ longitude: -79.37, latitude: 43.633 });    // Toronto harbour (water)

async function valor(rf: RasterFunction | undefined, p: Point) {
  const l = new ImageryLayer({ url: TORONTO, rasterFunction: rf });
  await l.load();
  const r = await l.identify({ geometry: p });
  const v = r.value as unknown;
  return Array.isArray(v) ? (v.length === 1 ? v[0] : v.join(",")) : v ?? null;
}
const ndvi = (vis: number, nir: number) => new RasterFunction({ functionName: "NDVI", functionArguments: { VisibleBandID: vis, InfraredBandID: nir } });
const f = (v: unknown) => (typeof v === "number" ? v.toFixed(3) : String(v));

export async function run(container: HTMLElement) {
  return [
    await intento("Servicio: bandas y tipo de píxel", async () => {
      const l = new ImageryLayer({ url: LANDSAT }); await l.load();
      return `${l.serviceRasterInfo?.bandCount} bandas · ${l.serviceRasterInfo?.pixelType} · bandas: ${l.serviceRasterInfo?.keyProperties?.BandProperties?.map((b: { BandName?: string }) => b.BandName).slice(0, 6).join(", ") ?? "?"}`;
    }),
    await intento("Píxeles crudos (B, G, R, NIR) y NDVI calculado a mano", async () => {
      const raw = async (p: Point) => String(await valor(undefined, p)).split(",").map(Number);
      const [b1, g1, r1, n1] = await raw(SELVA), [, , r2, n2] = await raw(RIO);
      return `parque=${[b1, g1, r1, n1].join("/")} → (NIR−R)/(NIR+R)=${((n1 - r1) / (n1 + r1)).toFixed(3)} · agua → ${((n2 - r2) / (n2 + r2)).toFixed(3)}`;
    }),
    await intento("Ejemplo de la skill: NDVI { VisibleBandID: 2, InfraredBandID: 3 } (correcto para B,G,R,NIR)", async () => {
      return `parque=${f(await valor(ndvi(2, 3), SELVA))} · agua=${f(await valor(ndvi(2, 3), RIO))}`;
    }),
    await intento("NDVI con 3 y 4 (contando bandas desde 1)", async () => {
      try { return `parque=${f(await valor(ndvi(3, 4), SELVA))} · agua=${f(await valor(ndvi(3, 4), RIO))}`; }
      catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("NDVI con Verde=1, Rojo=2 (banda equivocada)", async () => {
      return `parque=${f(await valor(ndvi(1, 3), SELVA))} · agua=${f(await valor(ndvi(1, 3), RIO))}`;
    }),
    await intento("Pitfall 2: NDVI sin argumentos", async () => {
      const rf = new RasterFunction({ functionName: "NDVI", functionArguments: {} });
      try { return `selva=${f(await valor(rf, SELVA))} · río=${f(await valor(rf, RIO))}`; }
      catch (e) { return `lanza: ${(e as Error).message}`; }
    }),
    await intento("rasterFunctionUtils.bandArithmeticNDVI({ redBandId: 2, nirBandId: 3 })", async () => {
      const rf = rasterFunctionUtils.bandArithmeticNDVI({ redBandId: 2, nirBandId: 3 });
      return `functionName=${rf.functionName} · selva=${f(await valor(rf, SELVA))} · río=${f(await valor(rf, RIO))}`;
    }),
    await intento("renderingRule (4.x) en 5.2", async () => {
      const l = new ImageryLayer({ url: TORONTO, renderingRule: { functionName: "NDVI", functionArguments: { VisibleBandID: 2, InfraredBandID: 3 } } } as never);
      await l.load();
      const r = await l.identify({ geometry: SELVA });
      return `"renderingRule" en la capa=${"renderingRule" in l} · rasterFunction=${l.rasterFunction?.functionName ?? "null"} · identify en selva=${f(r.value?.[0] ?? r.value)}`;
    }),
    await intento("Pitfall 1: ImageryTileLayer acepta rasterFunction (procesa en el cliente)", async () => {
      const l = new ImageryTileLayer({ rasterFunction: rasterFunctionUtils.bandArithmeticNDVI({ redBandId: 2, nirBandId: 3 }) } as never);
      return `rasterFunction en ImageryTileLayer=${l.rasterFunction?.functionName ?? "ignorado"}`;
    }),
    await intento("queryRasters: consulta de escenas tipo features", async () => {
      const l = new ImageryLayer({ url: TORONTO }); await l.load();
      const fs = await l.queryRasters({ geometry: SELVA, outFields: ["*"], num: 3, returnGeometry: false } as never);
      return `${fs.features.length} escenas · primera: ${fs.features[0]?.attributes?.Name} · campos=${Object.keys(fs.features[0]?.attributes ?? {}).slice(0, 6).join(",")}`;
    }),
    await intento("5.2: RasterBandStatistics.covariances en computeStatisticsHistograms y en serviceRasterInfo", async () => {
      const l = new ImageryLayer({ url: TORONTO }); await l.load();
      const ext = new Extent({ xmin: -79.40, ymin: 43.655, xmax: -79.385, ymax: 43.668, spatialReference: { wkid: 4326 } });
      const r = await l.computeStatisticsHistograms({ geometry: ext, pixelSize: { x: 10, y: 10, spatialReference: l.spatialReference } } as never);
      const st = (r as { statistics?: Array<{ min: number; max: number; covariances?: number[] }> }).statistics ?? [];
      const info = l.serviceRasterInfo?.statistics ?? [];
      return `computeStatisticsHistograms: ${st.length} bandas · banda 0: min=${st[0]?.min} max=${st[0]?.max} covariances=${JSON.stringify(st[0]?.covariances ?? null)} · stddev=${(st[0] as { stddev?: number })?.stddev} · claves=${Object.keys(st[0] ?? {}).join(",")} · serviceRasterInfo.statistics[0].covariances=${JSON.stringify(info[0]?.covariances ?? null)}`;
    }),
    await intento("arcgis-oriented-imagery-viewer (5.2) sin capa y arcgis-video-player.followingMode", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-79.38,43.65" zoom="12" style="display:block;width:600px;height:400px"><arcgis-oriented-imagery-viewer slot="top-right"></arcgis-oriented-imagery-viewer></arcgis-map><arcgis-video-player></arcgis-video-player>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const o = container.querySelector("arcgis-oriented-imagery-viewer") as HTMLArcgisOrientedImageryViewerElement;
      const v = container.querySelector("arcgis-video-player") as HTMLArcgisVideoPlayerElement;
      await o.componentOnReady(); await v.componentOnReady(); await new Promise((ok) => setTimeout(ok, 1500));
      const quitado = !!customElements.get("arcgis-oriented-imagery-viewer-image-viewer");
      const prueba = await o.showImageByObjectId(1).then(() => "resolvió", (e: Error) => `rechaza: ${e.message?.slice(0, 90)}`);
      return `visor: state=${o.state}, layer=${String(o.layer)}, selectedFeatureObjectId=${String(o.selectedFeatureObjectId)}, showImageByObjectId(1) sin capa: ${prueba} · arcgis-oriented-imagery-viewer-image-viewer registrado=${quitado} · video-player: followingMode=${v.followingMode}`;
    }),
  ];
}
