import { createArcadeExecutor, createArcadeProfile } from "@arcgis/core/arcade.js";
import Graphic from "@arcgis/core/Graphic.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import Point from "@arcgis/core/geometry/Point.js";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import { intento, invertido } from "./_util.ts";

const FEATURE = [{ name: "$feature", type: "feature" as const }];
const tick = (ms = 50) => new Promise((r) => setTimeout(r, ms));

// One point labelled with `expr`; returns the label's dark-pixel count, red-pixel count and width in px.
async function etiqueta(container: HTMLElement, expr: string) {
  container.innerHTML = "";
  const div = document.createElement("div"); div.style.cssText = "width:400px;height:200px;background:#fff"; container.appendChild(div);
  const fl = new FeatureLayer({
    source: [new Graphic({ geometry: new Point({ longitude: -74.1, latitude: 4.6 }), attributes: { OBJECTID: 1, NOMBRE: "Bogota Norte" } })],
    objectIdField: "OBJECTID", geometryType: "point", spatialReference: { wkid: 4326 },
    fields: [{ name: "OBJECTID", type: "oid" }, { name: "NOMBRE", type: "string" }] as never,
    renderer: { type: "simple", symbol: { type: "simple-marker", size: 1, color: [0, 0, 0, 0], outline: { width: 0 } } } as never,
    labelingInfo: [{ labelExpressionInfo: { expression: expr }, labelPlacement: "center-center", symbol: { type: "text", color: "black", font: { size: 14 } } }] as never,
  });
  const view = new MapView({ container: div, map: new Map({ layers: [fl] }), extent: { xmin: -74.3, xmax: -73.9, ymin: 4.5, ymax: 4.7, spatialReference: { wkid: 4326 } } } as never);
  let fase = "when";
  const reloj = setTimeout(() => console.warn(`etiqueta: atascada en ${fase}`), 30000);
  await view.when(); fase = "updating";
  const t0 = performance.now();
  while (view.updating && performance.now() - t0 < 8000) await tick();
  fase = "screenshot"; await tick(1500);
  const { data, width } = (await view.takeScreenshot({ format: "png" })).data;
  let oscuros = 0, rojos = 0, x0 = Infinity, x1 = -1;
  for (let i = 0; i < data.length; i += 4) {
    const [r, gg, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 128) continue;
    const marcado = (r + gg + b < 300) || (r > 180 && gg < 90 && b < 90);
    if (r + gg + b < 300) oscuros++;
    if (r > 180 && gg < 90 && b < 90) rojos++;
    if (marcado) { const x = (i / 4) % width; x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  }
  clearTimeout(reloj); view.destroy();
  return { oscuros, rojos, ancho: x1 >= 0 ? x1 - x0 + 1 : 0 };
}

const g = (attrs: Record<string, unknown>, geometry?: Polygon) => new Graphic({ attributes: attrs, geometry });

export async function run(container: HTMLElement) {
  return [
    await intento("Quick Start de la skill: compila y ejecuta", async () => {
      const e = await createArcadeExecutor("Round($feature.POP / 1000) + ' k'", { variables: FEATURE });
      return `resultado=${e.execute({ $feature: g({ POP: 12345 }) })} · fieldsUsed=${e.fieldsUsed} · isAsync=${e.isAsync}`;
    }),
    await intento("Pitfall 1 de la skill: ¿$feature.pop con campo POP da null?", async () => {
      const e = await createArcadeExecutor("$feature.pop", { variables: FEATURE });
      return `$feature.pop = ${e.execute({ $feature: g({ POP: 7 }) })}`;
    }),
    await intento("Pitfall 3 de la skill: división por cero", async () => {
      const e = await createArcadeExecutor("$feature.POP / $feature.AREA", { variables: FEATURE });
      return `POP/0 = ${e.execute({ $feature: g({ POP: 7, AREA: 0 }) })}`;
    }),
    await intento("Pitfall 1 Top 3: sin declarar $feature en el perfil", async () => {
      try { const e = await createArcadeExecutor("$feature.POP", { variables: [] }); return `compiló; ejecuta=${e.execute({})}`; }
      catch (err) { return `falla al compilar: ${(err as Error).message}`; }
    }),
    await intento("createArcadeProfile('popup') trae las variables del perfil", async () => {
      const p = createArcadeProfile("popup"); return p.variables.map((v) => `${v.name}:${v.type}`).join(", ");
    }),
    await intento("createArcadeProfile('visualization') (renderer)", async () => {
      const p = createArcadeProfile("visualization"); return p.variables.map((v) => `${v.name}:${v.type}`).join(", ");
    }),
    await invertido("Script con FeatureSet ejecutado con execute() (sync) — se espera error", async () => {
      const e = await createArcadeExecutor("Count(FeatureSetByName($map, 'x'))", createArcadeProfile("popup"));
      if (!e.isAsync) throw new Error("isAsync=false?");
      e.execute({ $feature: g({}), $map: null }); return "no lanzó";
    }),
    await intento("geometryUsed / Area sin geometría", async () => {
      const e = await createArcadeExecutor("Area($feature, 'square-meters')", { variables: FEATURE });
      let sin: string; try { sin = String(e.execute({ $feature: g({ POP: 1 }) })); } catch (err) { sin = `lanza: ${(err as Error).message}`; }
      const poly = new Polygon({ rings: [[[0, 0], [0, 1000], [1000, 1000], [1000, 0], [0, 0]]], spatialReference: { wkid: 3857 } });
      return `geometryUsed=${e.geometryUsed} · sin geometría → ${sin} · con polígono 1 km² (3857) → ${e.execute({ $feature: g({}, poly) })}`;
    }),
    await intento("fieldsUsed → outFields con una capa real (ejecución con features consultados)", async () => {
      const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2" });
      const e = await createArcadeExecutor("$feature.pop2000 / 1000", { variables: FEATURE });
      const sinCampos = await layer.queryFeatures({ where: "1=1", num: 1, outFields: ["objectid"], returnGeometry: false });
      const conCampos = await layer.queryFeatures({ where: "1=1", num: 1, outFields: e.fieldsUsed, returnGeometry: false });
      let r1: string; try { r1 = String(e.execute({ $feature: sinCampos.features[0] })); } catch (err) { r1 = `lanza: ${(err as Error).message}`; }
      return `fieldsUsed=${e.fieldsUsed} · sin el campo → ${r1} · con el campo → ${e.execute({ $feature: conCampos.features[0] })}`;
    }),
    await intento("Area() planar en Web Mercator vs AreaGeodetic() a 50° S (Patagonia)", async () => {
      const ring = (lat: number) => { const d = 0.01; return [[[-70, lat], [-70, lat + d], [-70 + d, lat + d], [-70 + d, lat], [-70, lat]]]; };
      const { geographicToWebMercator } = await import("@arcgis/core/geometry/support/webMercatorUtils.js");
      const poly = geographicToWebMercator(new Polygon({ rings: ring(-50), spatialReference: { wkid: 4326 } })) as Polygon;
      const plan = await createArcadeExecutor("Area($feature, 'square-kilometers')", { variables: FEATURE });
      const geod = await createArcadeExecutor("AreaGeodetic($feature, 'square-kilometers')", { variables: FEATURE });
      const a = plan.execute({ $feature: g({}, poly) }) as number, b = geod.execute({ $feature: g({}, poly) }) as number;
      return `planar=${a.toFixed(3)} km² · geodésica=${b.toFixed(3)} km² · factor ${(a / b).toFixed(2)}`;
    }),
      await intento("5.2: perfil 'form-dynamic-choice' (DynamicChoiceInput)", async () => {
      const p = createArcadeProfile("form-dynamic-choice");
      const e = await createArcadeExecutor("return { choices: [{ name: 'Bache', code: 'bache' }] }", p);
      const r = e.execute({ $feature: g({}) } as never) as object;
      const t = await createArcadeExecutor("return Text({ choices: [{ name: 'Bache', code: 'bache' }] })", p);
      return `${p.variables.map((v) => `${v.name}:${v.type}`).join(", ")} · execute() devuelve ${r?.constructor?.name ?? typeof r} · Text() = ${String(t.execute({ $feature: g({}) } as never))}`;
    }),
    await intento("5.2: versión de Arcade que reporta GetEnvironment()", async () => {
      const e = await createArcadeExecutor("var env = GetEnvironment(); return env.version + ' · engine ' + env.engine + ' ' + env.engineVersion", { variables: [] });
      return String(e.execute({}));
    }),
    await intento("5.2: etiqueta con formatting tags — el executor devuelve las etiquetas tal cual", async () => {
      const e = await createArcadeExecutor("return `<BOL>${$feature.NOMBRE}</BOL>`", createArcadeProfile("labeling"));
      return `resultado=${e.execute({ $feature: g({ NOMBRE: "Bogota" }) })}`;
    }),
    ...(await (async () => {
      const f = (r: { oscuros: number; rojos: number; ancho: number }) => `ancho=${r.ancho} px · oscuros=${r.oscuros} · rojos=${r.rojos}`;
      const casos: [string, string][] = [
        ["texto plano", "$feature.NOMBRE"],
        ["<BOL>", "return `<BOL>${$feature.NOMBRE}</BOL>`"],
        ["<CLR> rojo", "return `<CLR red='255' green='0' blue='0'>${$feature.NOMBRE}</CLR>`"],
        ["mixto (solo 'Norte' en rojo y negrita)", "return `Bogota <CLR red='255' green='0' blue='0'><BOL>Norte</BOL></CLR>`"],
        ["[BOL] (no es tag, referencia de texto literal)", "return `[BOL]${$feature.NOMBRE}[/BOL]`"],
      ];
      const out = [];
      for (const [n, ex] of casos) out.push(await intento(`5.2: etiqueta pintada — ${n}`, async () => f(await etiqueta(container, ex))));
      return out;
    })()),
  ];
}
