import Map from "@arcgis/core/Map.js";
import SceneView from "@arcgis/core/views/SceneView.js";
import MapView from "@arcgis/core/views/MapView.js";
import Camera from "@arcgis/core/Camera.js";
import Point from "@arcgis/core/geometry/Point.js";
import Graphic from "@arcgis/core/Graphic.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import Slide from "@arcgis/core/webscene/Slide.js";
import { createBox } from "@arcgis/core/geometry/support/meshUtils.js";
import MeshMaterialMetallicRoughness from "@arcgis/core/geometry/support/MeshMaterialMetallicRoughness.js";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
async function escena(container: HTMLElement, props: Record<string, unknown> = {}) {
  container.innerHTML = "";
  const d = document.createElement("div"); d.style.cssText = "width:400px;height:300px"; container.appendChild(d);
  const v = new SceneView({ container: d, map: new Map({ basemap: "osm" }), camera: { position: { longitude: -74.08, latitude: 4.6, z: 3000 }, tilt: 60 }, ...props });
  await v.when();
  return v;
}

// 5.2: average brightness of a screenshot and the color of its center pixel.
let etapa = "";
async function foto(v: SceneView) {
  etapa = "esperando updating";
  const fin = Date.now() + 8000;
  await tick(300); while (v.updating && Date.now() < fin) await tick(); await tick(500);
  etapa = "takeScreenshot";
  const t0 = performance.now();
  const s = await Promise.race([v.takeScreenshot({ format: "png" }), new Promise<never>((_, no) => setTimeout(() => no(new Error(`takeScreenshot >15 s (updating=${v.updating})`)), 15000))]);
  etapa = "";
  const ms = Math.round(performance.now() - t0);
  const d = s.data.data; let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
  const c = ((s.data.height >> 1) * s.data.width + (s.data.width >> 1)) * 4;
  return { media: Math.round((sum / (d.length / 4)) * 10) / 10, centro: `rgb(${d[c]},${d[c + 1]},${d[c + 2]})`, ms };
}

export async function run(container: HTMLElement) {
  return [
    await intento("GI shot false", async () => {
      const v = await escena(container, { environment: { lighting: { type: "virtual", globalIllumination: false } } });
      await tick(3000);
      const t0 = performance.now();
      const r = await Promise.race([v.takeScreenshot({ format: "png", width: 200, height: 150 }).then(() => "ok"), tick(30000).then(() => "sin terminar")]);
      const ms = Math.round(performance.now() - t0);
      v.destroy();
      return `${r} en ${ms} ms`;
    }),
    await intento("GI shot true", async () => {
      const v = await escena(container, { environment: { lighting: { type: "virtual", globalIllumination: true } } });
      await tick(3000);
      const t0 = performance.now();
      const r = await Promise.race([v.takeScreenshot({ format: "png", width: 200, height: 150 }).then(() => "ok"), tick(30000).then(() => "sin terminar")]);
      const ms = Math.round(performance.now() - t0);
      v.destroy();
      return `${r} en ${ms} ms`;
    }),
  ];
}
