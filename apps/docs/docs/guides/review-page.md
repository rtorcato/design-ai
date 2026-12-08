---
title: Review page
description: After an image run, open one offline page to compare the variants, pick the good ones, and send precise changes back to the agent.
---

# Review page

After an image run, the agent writes a **review page**: one HTML contact sheet of every variant in the output folder, with each one's prompt, seed, model and settings. You pick what you like, type what should change, and copy one instruction back to the agent, so you never have to describe an image from memory. It works with the `image`, `mflux`, `comfyui`, `draw-things` and `image-ops` skills, runs from `file://`, and makes no network calls: the data is inlined, the images are read from the folder, and nothing is uploaded.

![The review page: sources, prompts and filters on the left, the contact sheet in the middle, the selected image and the instruction on the right.](/img/review-page.png)

[**Try the demo**](pathname:///design-ai/demo/review-page/index.html): the real page, built by `review.mjs` from six sample images. It runs offline from the docs site and makes no network calls. The samples were made with FLUX.1 schnell (Apache-2.0), which allows publishing them.

## Open it

The agent opens the page itself after every run. To build it yourself, point it at an output folder:

```bash
node skills/image/scripts/review.mjs output/hero-desk --open
```

It writes `review.html` into that folder and prints the path. Rebuild it after new images land and it picks them up. One page covers the whole folder, so images from mflux, ComfyUI and Draw Things sit side by side; the backend chips on the left filter them. Subfolders are not included.

The page reads the `<name>.json` sidecar next to each image (see the [`image` skill](/docs/skills/generated/image)). An image without a sidecar still shows, just without a prompt or seed. The page follows your OS theme and falls back to dark; the sun/moon button switches it.

## What each panel shows

| Panel | What it shows |
|---|---|
| **Sources** (left) | The folder and each backend in it, with its model and image count. |
| **Prompts** (left) | Every distinct prompt in the folder and how many images it made. Click one to jump to its group. |
| **Show** (left) | Filter chips: all, picked or noted, plus one chip per backend. |
| **Contact sheet** (middle) | Every image as a card with its id (V1, V2, ...), seed, steps and backend. **Grid**, **Compare** (two images side by side, with the differences highlighted) and **Enlarge** (fit or 1:1) are the three views. |
| **Selected** (right) | The prompt, negative prompt, backend, model, seed, size, workflow or preset, and sidecar of the image you clicked. |

## Pick and send a change back

1. Click an image. Press `P` or the star to **pick** it. Picked images stay marked.
2. Type what should change in the note, or click a chip: *warmer*, *cooler*, *less text*, *tighter crop*, *more contrast*, *same, new seeds*. Then **Add to the instruction**. Add as many images as you like; a ✎ marks each one you noted.
3. The page builds one instruction: for each noted image, its file, backend and seed, your change, and the command that reruns it with the same seed and settings.
4. **Copy the instruction** (or press `C`) and paste it into the agent's chat.

The agent applies each change to the prompt, reruns it, writes the new images next to the old ones, and opens a fresh review page. The page itself never changes your files.

Picks and notes are saved in your browser's `localStorage`, keyed by the folder, so a refresh or a rebuild keeps them. Clear them by removing the note or pick, or by clearing site data for the file.

## Keys

| Key | Does |
|---|---|
| `←` `→` | Previous and next image |
| `Enter` | Enlarge, and back to the grid |
| `P` | Pick or unpick |
| `N` | Focus the note |
| `X` | Add to or remove from the compare pair |
| `C` | Copy the instruction |
| `Esc` | Back to the grid |
