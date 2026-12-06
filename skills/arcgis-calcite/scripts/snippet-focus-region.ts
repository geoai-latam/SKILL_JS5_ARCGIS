// snippet-focus-region.ts — the 5.2 keyboard focus region on <arcgis-map>. SDK 5.2.12.
// Shift+Alt+O is on by default only with a popup component (measured: off without popup-component-enabled).
// focusRegionShortcutEnabled = true forces it (documented; not measured here).
import "@arcgis/map-components/components/arcgis-map";

export async function enableFocusRegion(el: HTMLArcgisMapElement, onSelect: (rect: unknown) => void): Promise<void> {
  await el.viewOnReady();
  if (!el.popupComponentEnabled && el.focusRegionShortcutEnabled === undefined) el.focusRegionShortcutEnabled = true;
  el.style.setProperty("--arcgis-focus-region-border-width", "3px");
  el.addEventListener("arcgisViewFocusRegionSelect", () => onSelect(el.focusRegion));
}
