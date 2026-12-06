// snippet-integratedmesh.ts — IntegratedMeshLayer (reality-capture city mesh). Smoke-tested.
import IntegratedMeshLayer from "@arcgis/core/layers/IntegratedMeshLayer.js";

const layer = new IntegratedMeshLayer({
  url: "https://tiles.arcgis.com/tiles/u2Q4oAfciDZpDAD8/arcgis/rest/services/Cambridge_Mesh_2023_WGS1984/SceneServer",
});

export { layer };
