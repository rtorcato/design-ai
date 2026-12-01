---
name: comfyui
description: Generate images with a local ComfyUI server. Use when the user asks to generate or render an image with ComfyUI, run a ComfyUI workflow, or make a text-to-image render locally. Submits an API-format workflow to the server, waits for it, and saves the image under output/.
requires: needs ComfyUI running
---

Run an API-format ComfyUI workflow against the local server and save the result. Workflows, model notes and custom-node notes live in [`comfyui/`](../../comfyui/) at the repo root.

## 1. Check the server

ComfyUI must already be running. The script reads `COMFYUI_URL` (default `http://127.0.0.1:8188`). Comfy Desktop may listen on another port (often `8000`); if the script reports it can't connect, ask the user for the URL instead of guessing.

## 2. Check the models

Open `comfyui/models.md` for the workflow you plan to run and confirm the checkpoint is installed (`GET $COMFYUI_URL/object_info/CheckpointLoaderSimple` lists the installed names). If it's missing, tell the user where to download it. Never download weights into this repo.

## 3. Run it

```sh
node skills/comfyui/scripts/run.mjs comfyui/workflows/text-to-image-sdxl.json \
  --prompt "a calm studio desk with a sketchbook and ink pen" \
  --negative "blurry, watermark" --seed 42
```

- `--prompt` and `--negative` set the text of the nodes titled `Positive` and `Negative`. Keep those titles when you add workflows.
- `--seed` sets the sampler seed; omit it for a random one.
- `--out` sets the folder (default `output/`, which is gitignored).
- The script prints the saved file paths, one per line.

## 4. Add a workflow

In ComfyUI, enable dev mode and use "Save (API Format)". Save it as `comfyui/workflows/<task>-<model>.json`, title the prompt nodes `Positive` and `Negative`, and list its checkpoints and custom nodes in `models.md` and `custom-nodes.md`.

## Rules

- Generated images stay in `output/`; never commit them.
- Never commit weights or API keys.
