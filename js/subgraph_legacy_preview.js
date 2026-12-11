import { app } from "../../scripts/app.js";

// The legacy canvas loads previews of inner samplers into the subgraph node's
// `imgs`, but showCanvasImagePreview() skips subgraph nodes, so nothing is drawn.
// Nodes 2.0 renders them. Workaround for Comfy-Org/ComfyUI_frontend#9859.

const WIDGET_NAME = "subgraph_legacy_preview";
const MIN_HEIGHT = 220;
const MARGIN = 4;

function createPreviewWidget() {
  return {
    name: WIDGET_NAME,
    type: "custom",
    value: "",
    serialize: false,
    options: { serialize: false, surfaces: { canvas: "shown", vueNode: "never", panel: "never" } },
    computeLayoutSize() {
      return { minHeight: MIN_HEIGHT, minWidth: 1 };
    },
    draw(ctx, node, width, y) {
      const img = node.imgs?.[node.imageIndex ?? 0];
      if (!img?.naturalWidth) return;
      const w = width - MARGIN * 2;
      const h = (this.computedHeight ?? MIN_HEIGHT) - MARGIN * 2;
      if (w <= 0 || h <= 0) return;
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, MARGIN + (w - dw) / 2, y + MARGIN + (h - dh) / 2, dw, dh);
    },
    // Same as the built-in image preview widget: dragging the preview moves the node.
    onPointerDown(pointer, node, canvas) {
      pointer.onDragStart = () => {
        const graph = canvas.graph;
        canvas.emitBeforeChange();
        graph?.beforeChange();
        pointer.finally = () => {
          canvas.isDragging = false;
          graph?.afterChange();
          canvas.emitAfterChange();
        };
        canvas.processSelect(node, pointer.eDown);
        canvas.isDragging = true;
      };
      pointer.onDragEnd = (e) => {
        if (e.shiftKey || LiteGraph.alwaysSnapToGrid) canvas.graph?.snapToGrid(canvas.selectedItems);
        canvas.setDirty(true, true);
      };
      return true;
    },
  };
}

app.registerExtension({
  name: "Comfy.SubgraphLegacyPreview",
  nodeCreated(node) {
    if (!node.isSubgraphNode()) return;
    // onDrawBackground is only called by the legacy canvas; it loads the previews into node.imgs.
    const onDrawBackground = node.onDrawBackground;
    node.onDrawBackground = function (...args) {
      const result = onDrawBackground?.apply(this, args);
      const own = this.widgets.find((w) => w.name === WIDGET_NAME);
      // Newer frontends draw exposed previews as "$$promoted-preview-*" rows on the host; defer to them.
      if (this.widgets.some((w) => w.name.startsWith("$$"))) {
        if (own) this.removeWidget(own);
      } else if (this.imgs?.length && !own) {
        this.addCustomWidget(createPreviewWidget());
        const [w, h] = this.computeSize();
        this.setSize([Math.max(this.size[0], w), Math.max(this.size[1], h)]);
      }
      return result;
    };
  },
});
