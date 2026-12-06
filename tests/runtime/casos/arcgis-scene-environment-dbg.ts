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
    await intento("5.2: globalIllumination (beta) — valores por defecto", async () => {
      const v0 = await escena(container);
      const def = `sun.globalIllumination=${(v0.environment.lighting as unknown as { globalIllumination: boolean }).globalIllumination}`;
      v0.environment.lighting = { type: "virtual" } as never;
      const defV = `virtual.globalIllumination=${(v0.environment.lighting as unknown as { globalIllumination: boolean }).globalIllumination}`;
      v0.environment.lighting = { type: "virtual", globalIllumination: true } as never;
      const on = `asignado true → ${(v0.environment.lighting as unknown as { globalIllumination: boolean }).globalIllumination}`;
      v0.destroy();
      return `${def} · ${defV} · ${on}`;
    }),
    await intento("5.2: globalIllumination=false sobre una caja blanca (brillo medio y tiempo de takeScreenshot)", async () => {
      try {
        const v = await escena(container, { environment: { lighting: { type: "virtual", globalIllumination: false } } });
        const gl = new GraphicsLayer();
        v.map?.add(gl);
        const base = new Point({ longitude: -74.08, latitude: 4.62, z: 0 });
        const box = createBox(base, { size: { width: 200, depth: 200, height: 400 }, material: { color: "#ffffff" } });
        gl.add(new Graphic({ geometry: box, symbol: { type: "mesh-3d", symbolLayers: [{ type: "fill" }] } as never }));
        etapa = "goTo";
        await v.goTo({ target: base, zoom: 15, tilt: 65 }, { animate: false });
        const f = await foto(v);
        v.destroy();
        return `brillo medio=${f.media} · takeScreenshot=${f.ms} ms`;
      } catch (e) { throw new Error(`${(e as Error).message} (etapa: ${etapa})`); }
    }),
    await intento("5.2: globalIllumination=true sobre una caja blanca (brillo medio y tiempo de takeScreenshot)", async () => {
      try {
        const v = await escena(container, { environment: { lighting: { type: "virtual", globalIllumination: true } } });
        const gl = new GraphicsLayer();
        v.map?.add(gl);
        const base = new Point({ longitude: -74.08, latitude: 4.62, z: 0 });
        const box = createBox(base, { size: { width: 200, depth: 200, height: 400 }, material: { color: "#ffffff" } });
        gl.add(new Graphic({ geometry: box, symbol: { type: "mesh-3d", symbolLayers: [{ type: "fill" }] } as never }));
        etapa = "goTo";
        await v.goTo({ target: base, zoom: 15, tilt: 65 }, { animate: false });
        const f = await foto(v);
        v.destroy();
        return `brillo medio=${f.media} · takeScreenshot=${f.ms} ms`;
      } catch (e) { throw new Error(`${(e as Error).message} (etapa: ${etapa})`); }
    }),
    await intento("5.2: SceneView.timeZone y arcgis-scene time-zone — ¿mueven la fecha del sol?", async () => {
      const v = await escena(container, { environment: { lighting: { type: "sun", date: new Date(Date.UTC(2026, 5, 21, 17)), cameraTrackingEnabled: false } } });
      const def = v.timeZone;
      v.timeZone = "Asia/Tokyo";
      await tick(300);
      const l = v.environment.lighting;
      const r = `por defecto=${def} · tras "Asia/Tokyo": view.timeZone=${v.timeZone} · lighting.date=${l.type === "sun" ? l.date.toISOString() : "-"}`;
      const slide = new Slide({ viewpoint: v.viewpoint.clone(), timeZone: "Europe/Madrid" } as never);
      await slide.applyTo(v, { animate: false });
      const tzSlide = v.timeZone;
      const sinTz = new Slide({ viewpoint: v.viewpoint.clone() } as never);
      await sinTz.applyTo(v, { animate: false });
      const tzSin = v.timeZone;
      const creada = await Slide.createFrom(v);
      v.destroy();
      await import("@arcgis/map-components/components/arcgis-scene");
      container.innerHTML = `<arcgis-scene basemap="osm" time-zone="America/Bogota" style="display:block;width:300px;height:200px"></arcgis-scene>`;
      const el = container.querySelector("arcgis-scene") as HTMLArcgisSceneElement;
      await el.viewOnReady();
      const comp = `arcgis-scene time-zone="America/Bogota" → el.timeZone=${el.timeZone} · view.timeZone=${el.view.timeZone}`;
      return `${r} · slide con Europe/Madrid → ${tzSlide} · slide sin timeZone → ${tzSin} · Slide.createFrom guarda timeZone=${creada.timeZone} · ${comp}`;
    }),
    await intento("5.2: MeshMaterialMetallicRoughness.unlit de noche", async () => {
      const ver = async (unlit: boolean) => {
        const v = await escena(container, { environment: { lighting: { type: "sun", date: new Date(Date.UTC(2026, 5, 21, 5)), cameraTrackingEnabled: false }, atmosphereEnabled: false, starsEnabled: false } });
        const gl = new GraphicsLayer();
        v.map?.add(gl);
        const base = new Point({ longitude: -74.08, latitude: 4.62, z: 0 });
        const box = createBox(base, { size: 3000, material: new MeshMaterialMetallicRoughness({ color: "#ff0000", unlit }) as never });
        gl.add(new Graphic({ geometry: box, symbol: { type: "mesh-3d", symbolLayers: [{ type: "fill" }] } as never }));
        etapa = "goTo";
        await v.goTo({ target: box, tilt: 0 }, { animate: false });
        const f = await foto(v);
        v.destroy();
        return f.centro;
      };
      return `sol a las 05:00Z sobre Bogotá (00:00 local) · caja roja lit=${await ver(false)} · unlit=${await ver(true)}`;
    }),
    await intento("Componentes arcgis-daylight y arcgis-weather", async () => {
      await import("@arcgis/map-components/components/arcgis-daylight");
      await import("@arcgis/map-components/components/arcgis-weather");
      return `daylight=${!!customElements.get("arcgis-daylight")} · weather=${!!customElements.get("arcgis-weather")}`;
    }),
  ];
}
