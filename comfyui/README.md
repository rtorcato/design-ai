# ComfyUI

Workflows and notes for local image generation with [ComfyUI](https://github.com/comfyanonymous/ComfyUI) (Comfy Desktop on macOS).

- `workflows/`: exported workflow JSON (API format for scripting, UI format for editing). Name them `<task>-<model>.json`
- `models.md`: which checkpoints, LoRAs and upscalers a workflow needs, with download links. The weights themselves never go in git
- `custom-nodes.md`: the custom nodes a workflow depends on, pinned to a commit

A ComfyUI skill, once written, goes in `skills/comfyui/` so `npx skills add` finds it, and points back to this folder.
