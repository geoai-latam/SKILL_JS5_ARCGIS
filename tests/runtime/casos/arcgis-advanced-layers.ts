import CatalogLayer from "@arcgis/core/layers/CatalogLayer.js";
import MapImageLayer from "@arcgis/core/layers/MapImageLayer.js";
import WFSLayer from "@arcgis/core/layers/WFSLayer.js";
import WMSLayer from "@arcgis/core/layers/WMSLayer.js";
import OGCFeatureLayer from "@arcgis/core/layers/OGCFeatureLayer.js";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import GeospatialPDFLayer from "@arcgis/core/layers/GeospatialPDFLayer.js";
import PortalItemData from "@arcgis/core/layers/support/PortalItemData.js";
import Sublayer from "@arcgis/core/layers/support/Sublayer.js";
import DynamicWorkspaceLayer from "@arcgis/core/rest/layerSources/DynamicWorkspaceLayer.js";
import * as reactiveUtils from "@arcgis/core/core/reactiveUtils.js";
import { intento, invertido } from "./_util.ts";

const CATALOGO = "https://services3.arcgis.com/TVDq0jswpjtt1Xia/arcgis/rest/services/PNW_Forest_Fuels_Inventory_Status/FeatureServer";
const PDF_ITEM = "0d8613492b1e4598a5edb111f05be7fd"; // Esri's public sample PDF (1.5 MB), checked 2026-12-06
const USA = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer";

export async function run(container: HTMLElement) {
  return [
    await intento("CatalogLayer sobre un FeatureServer de catálogo carga y trae footprintLayer", async () => {
      const l = new CatalogLayer({ url: CATALOGO }); await l.load();
      return `${l.title} · footprint=${l.footprintLayer?.type} · dynamicGroup=${l.dynamicGroupLayer?.type}`;
    }),
    await invertido("CatalogLayer sobre un MapServer (lo que enseñaba la skill) — se espera rechazo", async () => {
      const l = new CatalogLayer({ url: USA }); await l.load(); return "cargó";
    }),
    await intento("MapImageLayer USA: findSublayerById(1) y toggle", async () => {
      const l = new MapImageLayer({ url: USA, sublayers: [{ id: 2, visible: true }, { id: 1, visible: false }] });
      await l.load(); const s = l.findSublayerById(1); if (!s) throw new Error("sin sublayer 1");
      s.visible = true;
      const todo = new MapImageLayer({ url: USA }); await todo.load();
      return `con sublayers declarados: ${l.sublayers?.length} · sin declararlos: ${todo.sublayers?.length} · 1.visible=${s.visible}`;
    }),
    await intento("MapImageLayer: ¿el servicio admite capas dinámicas (renderer por sublayer)?", async () => {
      const l = new MapImageLayer({ url: USA }); await l.load();
      return `capabilities.exportMap.supportsDynamicLayers=${l.capabilities?.exportMap?.supportsDynamicLayers}`;
    }),
    await intento("WFSLayer 2.0 + GeoJSON (MapServer demo, ms:cities) carga y consulta", async () => {
      const l = new WFSLayer({ url: "https://demo.mapserver.org/cgi-bin/wfs", name: "ms:cities" });
      await l.load(); const n = await l.queryFeatureCount(); return `${l.title} · ${n} features · sr=${l.spatialReference?.wkid}`;
    }),
    await intento("WFSLayer con nombre sin prefijo ('cities'): depende del servidor (MapServer lo acepta)", async () => {
      const l = new WFSLayer({ url: "https://demo.mapserver.org/cgi-bin/wfs", name: "cities" }); await l.load(); return `cargó: ${l.name}`;
    }),
    await intento("WMSLayer (MapServer demo, cities) carga y lista sublayers", async () => {
      const l = new WMSLayer({ url: "https://demo.mapserver.org/cgi-bin/wms", sublayers: [{ name: "cities" }] });
      await l.load(); return `${l.title} · version ${l.version} · ${l.allSublayers.length} sublayers · featureInfoFormat=${l.featureInfoFormat}`;
    }),
    await intento("WMSLayer sin sublayers declarados lista los nombres reales del GetCapabilities", async () => {
      const l = new WMSLayer({ url: "https://demo.mapserver.org/cgi-bin/wms" }); await l.load();
      return l.allSublayers.map((x) => x.name).join(", ");
    }),
    await intento("WMSLayer con un nombre que no existe: ¿avisa?", async () => {
      const l = new WMSLayer({ url: "https://demo.mapserver.org/cgi-bin/wms", sublayers: [{ name: "no_existe" }] });
      await l.load(); return `load() resuelve · sublayers=${l.sublayers?.map((x) => x.name).join(",")} · loadError=${l.loadError}`;
    }),
    await intento("5.2 CatalogLayer.reload(): antes y después de load()", async () => {
      const l = new CatalogLayer({ url: CATALOGO });
      const antes = await l.reload();
      await l.load();
      const p = l.reload();
      const durante = l.reloading;
      const despues = await p;
      return `reload() sin load()=${antes} · reloading durante=${durante} · reload() cargada=${despues} · reloading después=${l.reloading}`;
    }),
    await intento("5.2 GeospatialPDFLayer (beta) con la URL /data del ítem de Esri", async () => {
      const l = new GeospatialPDFLayer({ data: `https://www.arcgis.com/sharing/rest/content/items/${PDF_ITEM}/data`, clippedToNeatline: true });
      const t0 = performance.now(); await l.load();
      const e = l.fullExtent;
      return `type=${l.type} · SR=${l.spatialReference?.wkid ?? l.spatialReference?.wkt?.slice(0, 40)} · extent=${e ? `${e.width.toFixed(0)}×${e.height.toFixed(0)}` : "null"} · tileInfo=${l.tileInfo ? "sí" : "no"} · ${Math.round(performance.now() - t0)} ms`;
    }),
    await intento("5.2 GeospatialPDFLayer con PortalItemData", async () => {
      const l = new GeospatialPDFLayer({ data: new PortalItemData({ portalItem: { id: PDF_ITEM } }) });
      await l.load(); return `title=${l.title} · SR=${l.spatialReference?.wkid ?? "wkt"} · extent=${l.fullExtent ? "sí" : "null"}`;
    }),
    await intento("5.2 GeospatialPDFLayer con un PDF sin georreferencia: ¿avisa?", async () => {
      const l = new GeospatialPDFLayer({ data: "/arcgis-advanced-layers/sin-georreferencia.pdf" });
      try { await l.load(); return `load() resuelve · loadError=${l.loadError} · extent=${l.fullExtent ? JSON.stringify(l.fullExtent.toJSON()).slice(0, 120) : "null"} · SR=${l.spatialReference?.wkid}`; }
      catch (e) { return `rechaza: ${(e as Error).message}`; }
    }),
    await intento("5.2 GeospatialPDFLayer con una URL de ítem sin /data (la página JSON del ítem)", async () => {
      const l = new GeospatialPDFLayer({ data: `https://www.arcgis.com/sharing/rest/content/items/${PDF_ITEM}` });
      try { await l.load(); return `load() resuelve · extent=${l.fullExtent ? "sí" : "null"}`; }
      catch (e) { return `rechaza: ${(e as Error).message}`; }
    }),
    await intento("5.2 DynamicWorkspaceLayer como source de un Sublayer: JSON que se manda al servidor", async () => {
      const sub = new Sublayer({ id: 10, source: new DynamicWorkspaceLayer({ workspaceId: "lyrx_folder", layerId: "WorldCities.lyrx" }) });
      return JSON.stringify(sub.source?.toJSON());
    }),
    await intento("OGCFeatureLayer (OGC API Features, pygeoapi lakes) carga y consulta", async () => {
      const l = new OGCFeatureLayer({ url: "https://demo.pygeoapi.io/master", collectionId: "lakes" });
      await l.load(); return `${l.title} · campos=${l.fields?.length} · geometría=${l.geometryType}`;
    }),
    await intento("OGCFeatureLayer: queryFeatures desde su layer view (lo que enseña la skill)", async () => {
      const lakes = new OGCFeatureLayer({ url: "https://demo.pygeoapi.io/master", collectionId: "lakes" });
      const view = new MapView({ map: new Map({ layers: [lakes] }), container, center: [0, 20], zoom: 1 });
      const lv = await view.whenLayerView(lakes);
      await reactiveUtils.whenOnce(() => !lv.updating);
      const n = (await lv.queryFeatures()).features.length; view.destroy(); return `${n} lagos desde el layer view`;
    }),
  ];
}
