// snippet-scenelayer.ts — 3D object/building SceneLayer. Smoke-tested.
import SceneLayer from "@arcgis/core/layers/SceneLayer.js";

const layer = new SceneLayer({
  url: "https://tiles.arcgis.com/tiles/P3ePLMYs2RVChkJx/arcgis/rest/services/Buildings_NewYork_17/SceneServer",
  popupEnabled: true,
});

export { layer };
