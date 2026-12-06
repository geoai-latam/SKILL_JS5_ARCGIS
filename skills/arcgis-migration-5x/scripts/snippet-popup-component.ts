// snippet-popup-component.ts — the 5.2 replacement for view.popup / view.openPopup(). Run against SDK 5.2.12.
// Markup: <arcgis-map popup-component-enabled basemap="osm" center="-74.08,4.6" zoom="11"></arcgis-map>
// The attribute must be there when the view is created: set as a property after viewOnReady(), openPopup()
// left the popup closed (measured).
import "@arcgis/map-components/components/arcgis-map";

export async function openAtCenter(el: HTMLArcgisMapElement, title: string, content: string): Promise<boolean> {
  await el.viewOnReady();
  if (!el.popupComponentEnabled) throw new Error("Add popup-component-enabled to <arcgis-map> in the markup");
  el.popupDisabled = false; // replaces view.popupEnabled = true
  await el.openPopup({ title, content, location: el.view.center }); // replaces view.openPopup()
  return el.popupElement?.open ?? false; // replaces view.popup
}
