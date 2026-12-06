// snippet-render-node.ts: a minimal RenderNode for SDK 5.2. Same shape as the measured runtime case.
// RenderNode is an Accessor: subclass with createSubclass, not `class extends`.
import RenderNode from "@arcgis/core/views/3d/webgl/RenderNode.js";
import type SceneView from "@arcgis/core/views/SceneView.js";

export function addOverlayNode(view: SceneView) {
  const OverlayNode = RenderNode.createSubclass({
    render() {
      const output = this.bindRenderTarget();
      // draw with this.gl (WebGL2); read this.camera here, every frame
      return output;
    },
  });
  // consumes/produces go to the constructor: in 5.2 a consumes declared in createSubclass is ignored
  return new OverlayNode({
    view,
    consumes: { required: ["composite-color"] }, // object with required/optional, not an array
    produces: "composite-color",
  }); // call .destroy() to remove it
}
