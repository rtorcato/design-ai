---
name: image
description: One entry point for image generation. Use when the user asks to generate, render or make an image and hasn't named a tool. Picks a local backend that answers (ComfyUI or Draw Things), otherwise points at a hosted companion skill, and saves a JSON sidecar next to every output so the result can be reproduced.
requires: routes to comfyui · draw-things
---

Take a brief, generate the image, keep the recipe. This skill routes to [`comfyui`](../comfyui/SKILL.md) or [`draw-things`](../draw-things/SKILL.md) and has no hosted-API code of its own.

## 1. Write the brief

Settle the prompt, an optional negative prompt and an optional size (`WxH`) before running anything. If the user named a backend, use it (`--backend comfyui` or `--backend draw-things`).

## 2. Run it

```sh
node skills/image/scripts/generate.mjs --prompt "a calm studio desk with a sketchbook and ink pen" \
  --negative "blurry, watermark" --size 1024x1024 --seed 42
```

The script probes the local servers (`COMFYUI_URL`, default `http://127.0.0.1:8188`; `DRAW_THINGS_URL`, default `http://127.0.0.1:7860`), runs the first that answers, and prints each saved image path. Options:

- `--backend auto|comfyui|draw-things` (default `auto`: ComfyUI first, then Draw Things)
- `--workflow <api.json>` for ComfyUI (default `comfyui/workflows/text-to-image-sdxl.json`)
- `--preset <file.json>` for Draw Things (default `draw-things/presets/square-1024.json`)
- `--seed <n>` (a random one is picked and recorded when omitted), `--out <dir>` (default `output/`)

## 3. If no local server answers

The script exits with code 3 and says so. Do not start an app or install anything. Tell the user, and offer a hosted companion skill instead (installed with `npx skills add`, see the README): `nano-banana-2` or a `higgsfield-*` skill. Hosted results aren't covered by the script, so write the sidecar by hand with the same fields below.

## 4. The sidecar

Next to every image the script writes `<name>.json`:

```json
{
  "prompt": "...", "negative_prompt": "...", "backend": "comfyui",
  "model": "sd_xl_base_1.0.safetensors", "seed": 42,
  "size": { "width": 1024, "height": 1024 },
  "workflow": "comfyui/workflows/text-to-image-sdxl.json", "created": "2026-12-01T10:00:00.000Z"
}
```

`workflow` holds the workflow or preset path that was used. Draw Things generates with whichever model the app has selected; the script records it when the API reports it, otherwise `"app-selected"`. To reproduce a result, rerun with the same fields.

## 5. Review the run

After every run (even a single image), build the review page and open it yourself; don't just print the path:

```sh
node skills/image/scripts/review.mjs output --open
```

Use the folder you passed as `--out`. It writes `review.html` there: a contact sheet of every image with its prompt, seed, model and settings, from the sidecars. Tell the user to pick variants (`P`), type what should change (or click a chip), and **Copy the instruction**. When they paste it back, apply each change to the prompt, rerun with the same seed and settings from that image's sidecar, write the new images next to the old ones, rebuild and reopen the page. One page covers every backend in the folder, so a mixed run (mflux, ComfyUI, Draw Things) sits side by side. The page is offline (no network, nothing uploaded) and stores picks and notes in the browser's `localStorage`, keyed by folder. See the [review page guide](https://docs.torcato.dev/design-ai/docs/guides/review-page).

The sidecar may also hold `steps` (a number), `seconds` (how long the run took) and `command` (the exact rerun command; the page uses it as is). The page reads only these fields.

## Rules

- Outputs stay under `output/` (gitignored); never commit images.
- Never commit model weights or API keys.
