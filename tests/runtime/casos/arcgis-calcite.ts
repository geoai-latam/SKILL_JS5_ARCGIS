// arcgis-calcite: Calcite 5.2.2 next to map components 5.2.12, measured in a real browser.
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-zoom";
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-accordion";
import "@esri/calcite-components/components/calcite-accordion-item";
import "@esri/calcite-components/components/calcite-inline-editable";
import "@esri/calcite-components/components/calcite-input";
import "@esri/calcite-components/components/calcite-block";
import "@esri/calcite-components/components/calcite-block-section";
import "@esri/calcite-components/components/calcite-dropdown";
import "@esri/calcite-components/components/calcite-dropdown-group";
import "@esri/calcite-components/components/calcite-dropdown-item";
import "@esri/calcite-components/components/calcite-button";
import "@esri/calcite-components/components/calcite-icon";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
type C = HTMLElement & { componentOnReady(): Promise<unknown> };
async function avisos<T>(fn: () => Promise<T> | T): Promise<[T, string[]]> {
  const vistos: string[] = [];
  const w = console.warn;
  console.warn = (...a: unknown[]) => { vistos.push(a.map(String).join(" ")); w(...a); };
  try { const r = await fn(); await tick(400); return [r, vistos]; } finally { console.warn = w; }
}
const dep = (v: string[]) => {
  const d = v.filter((x) => /deprecat/i.test(x));
  return `avisos=${d.length}${d.length ? " «" + d[0].replace(/%c\S+|background:[^;]*;|color:[^;]*;|border-radius:[^;]*;|padding:[^;]*;/g, "").replace(/\s+/g, " ").trim().slice(0, 150) + "»" : ""}`;
};
const alto = (el: Element | null) => Math.round(el?.getBoundingClientRect().height ?? 0);
async function pintar(container: HTMLElement, html: string, sel: string) {
  container.innerHTML = html;
  const el = container.querySelector(sel) as C;
  await el.componentOnReady();
  await tick(300);
  return el;
}
// Resolves a Calcite token to a real color by painting it on a plain div.
const color = (scope: HTMLElement, token: string) => {
  const d = document.createElement("div");
  d.style.background = `var(${token})`;
  scope.appendChild(d);
  const c = getComputedStyle(d).backgroundColor;
  d.remove();
  return c;
};

export async function run(container: HTMLElement) {
  return [
    await intento("Tokens de color sin y con main.css", async () => {
      container.innerHTML = `<div id="a"></div>`;
      const antes = color(container.querySelector("#a")!, "--calcite-color-foreground-1");
      await import("@esri/calcite-components/main.css");
      await tick(300);
      return `--calcite-color-foreground-1 antes de importar main.css=${antes || "(vacío)"} · después=${color(container.querySelector("#a")!, "--calcite-color-foreground-1")}`;
    }),
    await intento("Tema: clase calcite-mode-dark (deprecada) vs color-scheme: dark", async () => {
      container.innerHTML = `<div id="claro"></div><div id="clase" class="calcite-mode-dark"></div><div id="cs" style="color-scheme: dark"></div><div id="auto" style="color-scheme: light dark"></div>`;
      const q = (s: string) => container.querySelector(s) as HTMLElement;
      const [, v] = await avisos(async () => { container.insertAdjacentHTML("beforeend", `<calcite-button class="calcite-mode-dark">x</calcite-button>`); await (container.querySelector("calcite-button") as C).componentOnReady(); });
      return `foreground-1: claro=${color(q("#claro"), "--calcite-color-foreground-1")} · .calcite-mode-dark=${color(q("#clase"), "--calcite-color-foreground-1")} · color-scheme:dark=${color(q("#cs"), "--calcite-color-foreground-1")} · color-scheme:light dark (prefers-color-scheme del navegador)=${color(q("#auto"), "--calcite-color-foreground-1")} · aviso de la clase: ${dep(v)}`;
    }),
    await intento("Layout: calcite-shell + shell-panel + action-bar alrededor de arcgis-map", async () => {
      container.innerHTML = `<calcite-shell style="width:700px;height:420px;position:relative">
        <calcite-shell-panel slot="panel-start" id="sp"><calcite-action-bar slot="action-bar"><calcite-action text="Capas" icon="layers" active></calcite-action></calcite-action-bar>
          <calcite-panel heading="Capas"><div style="padding:8px">…</div></calcite-panel></calcite-shell-panel>
        <arcgis-map basemap="osm" center="-74.08,4.6" zoom="11"><arcgis-zoom slot="top-left"></arcgis-zoom></arcgis-map></calcite-shell>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      await tick(500);
      const r = m.getBoundingClientRect(), p = (container.querySelector("#sp") as HTMLElement).getBoundingClientRect();
      return `mapa ${Math.round(r.width)}×${Math.round(r.height)} px a la derecha del panel (${Math.round(p.width)} px) · view.ready=${m.view.ready}`;
    }),
    await intento("Componentes deprecados en Calcite 5.2: ¿se pintan y avisan?", async () => {
      const out: string[] = [];
      const casos: Array<[string, string, string]> = [
        ["accordion", `<calcite-accordion><calcite-accordion-item heading="A" expanded>contenido</calcite-accordion-item></calcite-accordion>`, "calcite-accordion"],
        ["inline-editable", `<calcite-inline-editable><calcite-input value="Lote 7"></calcite-input></calcite-inline-editable>`, "calcite-inline-editable"],
        ["block-section", `<calcite-block heading="B" expanded><calcite-block-section text="S" expanded>contenido</calcite-block-section></calcite-block>`, "calcite-block-section"],
        ["block collapsible", `<calcite-block heading="B" collapsible>contenido</calcite-block>`, "calcite-block"],
        ["dropdown type=hover", `<calcite-dropdown type="hover"><calcite-button slot="trigger">Menú</calcite-button><calcite-dropdown-group><calcite-dropdown-item>1</calcite-dropdown-item></calcite-dropdown-group></calcite-dropdown>`, "calcite-dropdown"],
      ];
      for (const [n, html, sel] of casos) {
        const [el, v] = await avisos(() => pintar(container, html, sel));
        out.push(`${n}: alto=${alto(el)} px, ${dep(v)}`);
      }
      return out.join(" · ");
    }),
    await intento("Reemplazos: block expandable, input inline-edit, dropdown click", async () => {
      const out: string[] = [];
      const casos: Array<[string, string, string]> = [
        ["block expandable", `<calcite-block heading="B" expandable>contenido</calcite-block>`, "calcite-block"],
        ["input inline-edit", `<calcite-input inline-edit value="Lote 7"></calcite-input>`, "calcite-input"],
        ["dropdown click", `<calcite-dropdown><calcite-button slot="trigger">Menú</calcite-button><calcite-dropdown-group><calcite-dropdown-item>1</calcite-dropdown-item></calcite-dropdown-group></calcite-dropdown>`, "calcite-dropdown"],
      ];
      for (const [n, html, sel] of casos) {
        const [el, v] = await avisos(() => pintar(container, html, sel));
        out.push(`${n}: alto=${alto(el)} px, ${dep(v)}`);
      }
      const b = container.querySelector("calcite-block") as (C & { expandable?: boolean; collapsible?: boolean }) | null;
      return out.join(" · ") + (b ? ` · expandable=${b.expandable}` : "");
    }),
    await intento("Nombres de ícono: kebab, camelCase y kebab legado", async () => {
      const out: string[] = [];
      for (const icon of ["arrow-left-10", "arrowLeft10", "arrow-left10", "3d-glasses", "i3DGlasses", "i3dGlasses", "no-existe-xyz"]) {
        const errores: string[] = [];
        const er = console.error;
        console.error = (...a: unknown[]) => { errores.push(a.map(String).join(" ")); er(...a); };
        try {
          const el = await pintar(container, `<calcite-icon icon="${icon}" scale="m"></calcite-icon>`, "calcite-icon");
          await tick(1500);
          const d = [...(el.shadowRoot?.querySelectorAll("path") ?? [])].map((x) => x.getAttribute("d") ?? "").join("").length;
          out.push(`${icon}→${errores.some((e) => /failed to load/.test(e)) ? "falla («icon failed to load»)" : `dibuja (d=${d} car.)`}`);
        } finally { console.error = er; }
      }
      return out.join(" · ");
    }),
    await intento("Localización: lang=\"es\" en un contenedor vs. la página", async () => {
      container.innerHTML = `<div lang="es"><calcite-action-bar id="es" expanded><calcite-action text="Capas" icon="layers"></calcite-action></calcite-action-bar></div><calcite-action-bar id="en" expanded><calcite-action text="Capas" icon="layers"></calcite-action></calcite-action-bar>`;
      const txt = async (id: string) => {
        const ab = container.querySelector(`#${id}`) as C;
        await ab.componentOnReady();
        await tick(2000);
        const a = ab.shadowRoot?.querySelector("calcite-action") as (HTMLElement & { text?: string; label?: string }) | null;
        return `${a?.text ?? a?.label ?? "?"}`;
      };
      return `<html lang="${document.documentElement.lang || "(sin lang)"}"> · toggle con lang="es" en el contenedor="${await txt("es")}" · toggle sin lang="${await txt("en")}"`;
    }),
    await intento("focusRegion de arcgis-map (5.2): propiedad, atajo Shift+Alt+O, Enter y variables CSS", async () => {
      const tecla = (el: HTMLElement, key: string, code: string, mods: KeyboardEventInit = {}) => {
        for (const t of ["keydown", "keyup"]) el.dispatchEvent(new KeyboardEvent(t, { key, code, bubbles: true, composed: true, ...mods }));
      };
      const probar = async (attrs: string) => {
        container.innerHTML = `<arcgis-map ${attrs} basemap="osm" center="-74.08,4.6" zoom="11" style="display:block;width:500px;height:360px;--arcgis-focus-region-border-width:6px;--arcgis-focus-region-outer-border-color:#ff0000"></arcgis-map>`;
        const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
        await m.viewOnReady();
        await tick(500);
        const sup = (m.view.surface ?? m) as HTMLElement;
        sup.focus();
        tecla(sup, "O", "KeyO", { shiftKey: true, altKey: true });
        await tick(800);
        return { m, sup, visible: m.focusRegionVisible };
      };
      const a = await probar("");
      const r0 = `sin popup: inicial focusRegion=${JSON.stringify(a.m.focusRegion)}, shortcutEnabled=${a.m.focusRegionShortcutEnabled}, tras Shift+Alt+O visible=${a.visible}`;
      const b = await probar("popup-component-enabled");
      const r1 = `con popup-component-enabled: tras Shift+Alt+O visible=${b.visible}`;
      b.m.focusRegionVisible = true;
      await tick(800);
      const fr = b.m.focusRegion as unknown as { x?: number; y?: number; width?: number; height?: number } | null;
      let ev = "sin evento";
      b.m.addEventListener("arcgisViewFocusRegionSelect", () => { ev = "arcgisViewFocusRegionSelect emitido"; }, { once: true });
      b.sup.focus();
      tecla(b.sup, "Enter", "Enter");
      await tick(1500);
      return `${r0} · ${r1} · focusRegion=${fr ? `${fr.width}×${fr.height} en (${fr.x},${fr.y})` : "null"} · Enter: ${ev}`;
    }),
  ];
}
