# comfyui-subgraph-legacy-preview

Shows live sampler previews (KSampler, KSampler (Advanced), etc.) on subgraph nodes in the classic (non Nodes 2.0) canvas.

Workaround for [Comfy-Org/ComfyUI_frontend#9859](https://github.com/Comfy-Org/ComfyUI_frontend/issues/9859): Nodes 2.0 shows these previews on the subgraph node, but the classic canvas does not.

## Installation

Clone this repository into `ComfyUI/custom_nodes` and restart ComfyUI:

```
cd ComfyUI/custom_nodes
git clone https://github.com/Columba1198/comfyui-subgraph-legacy-preview
```

Or use ComfyUI-Manager's "Install via Git URL". Reload the browser page after restarting.

## Notes

- Frontend only. It does not change workflows or saved data.
- Has no effect in Nodes 2.0.
- Shows the latest preview from any sampler inside the subgraph.
- If the frontend draws its own preview rows on the subgraph node (as proposed in [Comfy-Org/ComfyUI_frontend#19827](https://github.com/Comfy-Org/ComfyUI_frontend/pull/19827)), this extension hides its preview to avoid duplicates. You can uninstall it once the issue is fixed.
- Tested with `comfyui-frontend-package` 1.59.15.

## License

MIT
