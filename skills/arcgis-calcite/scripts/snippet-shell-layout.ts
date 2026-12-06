// snippet-shell-layout.ts — shell + action bar that switches panels around <arcgis-map>. Calcite 5.2.2, SDK 5.2.12.
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-panel";
import "@arcgis/map-components/components/arcgis-map";

/** Shows the panel whose data-panel matches the clicked action; one panel at a time. */
export function wirePanels(bar: HTMLCalciteActionBarElement): () => void {
  const onClick = (e: Event) => {
    const action = (e.target as HTMLElement).closest("calcite-action");
    if (!action) return;
    const name = action.dataset.panel;
    bar.querySelectorAll("calcite-action").forEach((a) => { a.active = a === action; });
    document.querySelectorAll<HTMLElement>("calcite-panel[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== name; });
  };
  bar.addEventListener("click", onClick);
  return () => bar.removeEventListener("click", onClick);
}
