---
name: draw-things
description: Generate images with the Draw Things app on macOS through its local HTTP API. Use when the user asks to generate or render an image with Draw Things, or wants a local text-to-image render on the Mac without ComfyUI. Sends a request to the local server and saves the image under output/.
requires: macOS only
---

Generate an image with Draw Things' local API server (Automatic1111-style endpoints). Presets and notes live in [`draw-things/`](../../draw-things/) at the repo root.

## 1. Check the server

Draw Things must be open with its API server on: in the app, Advanced settings, API Server, protocol HTTP. The script reads `DRAW_THINGS_URL` (default `http://127.0.0.1:7860`). To check it by hand:

```sh
curl -s -m 3 "${DRAW_THINGS_URL:-http://127.0.0.1:7860}/sdapi/v1/options"
```

If nothing answers, ask the user to start the server; don't try to drive the app's UI. Draw Things generates with whichever model is selected in the app, so ask the user to pick the model first.

## 2. Run it

```sh
node skills/draw-things/scripts/txt2img.mjs \
  --prompt "a calm studio desk with a sketchbook and ink pen" \
  --preset draw-things/presets/square-1024.json --seed 42
```

- `--preset` is a JSON file of request fields (`width`, `height`, `steps`, `cfg_scale`, `negative_prompt`, and so on) merged under the prompt. `--negative` and `--seed` override it.
- `--out` sets the folder (default `output/`, which is gitignored). The script prints each saved path.
- Fields the app doesn't recognise are ignored, so a preset may not change everything; compare the result with the app's own settings.

## Review the run

`txt2img.mjs` writes no sidecar. To get a prompt and seed on the review page, run through the [`image` skill](../image/SKILL.md) (`generate.mjs`), which writes `<name>.json` next to each image. Then build the page and open it yourself after every run, rather than just printing the path:

```sh
node skills/image/scripts/review.mjs output --open
```

It shows every image in the folder as a contact sheet; the user picks variants and copies one instruction back to you. See the [review page guide](https://docs.torcato.dev/design-ai/docs/guides/review-page).

## 3. Add a preset

Export from the app, or copy a file in `draw-things/presets/` and edit it. Name it for what it sets, such as `landscape-1344x768.json`.

## Status

The request shape is written from the Automatic1111 API that Draw Things documents compatibility with. It has been exercised against a mock server only, not the real app; treat the first real run as a check of the field names.

## Rules

- Generated images stay in `output/`; never commit them.
- Never commit model weights or API keys.
