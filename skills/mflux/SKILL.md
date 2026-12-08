---
name: mflux
description: Generate, edit and upscale images locally on Apple Silicon with mflux (MLX ports of Z-Image, FLUX.2, Qwen Image, Ming-Image, SeedVR2 and more). Use when the user wants an image made on this Mac with no API key or credits, says "mflux", "generate locally", "local image", or needs a quick hero image, texture, illustration, mockup visual or upscale. For a node graph or a saved ComfyUI workflow use ComfyUI instead; for hosted models use the Higgsfield or nano-banana skills.
---

# mflux: local image generation on Apple Silicon

mflux runs open image models natively on M-series Macs through MLX. One CLI command per model, no server, no GUI, no API key. Weights download from Hugging Face on first use.

## Check it's installed

```sh
command -v uv && uv tool list | grep -A40 '^mflux' | grep -- '- mflux-'
```

No mflux in the list: `uv tool install --upgrade mflux` (needs `uv`; `brew install uv`). The command list printed above is the source of truth for model names: they change between releases, so never guess a command. Run `<command> --help` before using a flag you haven't seen in this file.

## Pick a model

| Need | Model (command suffix) | Steps |
|---|---|---|
| Default: fast, realistic photo or scene | `z-image-turbo` | 9 |
| Fast, small, plus editing an existing image | FLUX.2 Klein (`flux2-klein-*`) | few, distilled |
| Posters, cards, UI-like visuals, strong typography, transparent background (RGBA) | Ming-Image | base model, slower |
| Text that must render correctly | Ideogram 4 | base model |
| Edit with several reference images, masks, RGBA | Qwen Image 2.1 | 8 Turbo / 40 Base |
| Upscale an image | SeedVR2 | n/a |
| Anime or illustration | Anima | 10 Turbo |
| Output must ship (Apache-2.0): photos, illustrations, backgrounds, realistic placeholder content | FLUX.1 schnell (`mflux-generate --base-model schnell`) | 4 |

Start with `z-image-turbo` unless the job needs one of the others. When the output will be published or shipped, use FLUX.1 schnell: it is Apache-2.0, unlike FLUX.1 dev (non-commercial). Each model has its own README under `src/mflux/models/<model>/` in [mflux-community/mflux](https://github.com/mflux-community/mflux) with its exact flags.

## Generate

```sh
mflux-generate-z-image-turbo \
  --prompt "A puffin standing on a cliff, overcast light, 35mm" \
  --width 1280 --height 720 \
  --seed 42 --steps 9 -q 8 \
  --output ./out/puffin.png
```

- `-q 8` loads the pre-quantized 8-bit weights: a much smaller download and lower memory. Use `-q 4` on a 16 GB Mac.
- Fix `--seed` while iterating on a prompt so only the prompt changes; vary it once the prompt is right.
- Width and height should be multiples of 16. Generate at the aspect ratio you need instead of cropping.
- Make a few small drafts (`--width 768 --height 432`) before one full-size render.

## FLUX.1 schnell

Good for photos, illustrations, backgrounds and realistic placeholder content in mockups. Weak at UI, icons, logos and text: keep those as HTML/SVG, or use Ideogram 4 or Ming-Image from the table.

**The official Black Forest Labs repos are gated** and need a Hugging Face login. Use the ungated pre-quantized 8-bit build instead, which needs no login:

```sh
mflux-generate \
  --model dhairyashil/FLUX.1-schnell-mflux-8bit --base-model schnell \
  --steps 4 --width 768 --height 768 --seed 11 \
  --prompt "a calm studio desk with a sketchbook and an ink pen, soft morning light, 35mm photo" \
  --output ./out/desk.png
```

- It is already 8-bit, so don't add `-q`. Memory: about 12 to 13 GB of RAM while generating, and about 20 to 40 s per image on a 24 GB M4. On a 16 GB Mac, add `-q 4` and expect it to be tight.
- The first run downloads the weights (about 17 GB in the Hugging Face cache); say so before starting.
- A third-party quantized repo is not Black Forest Labs' own release. Check its model card for the licence before shipping output.

## Rules

- **Write output outside any git repo** (a scratch folder, `~/Pictures/mflux/`), never into the project tree, unless the user asks for the file in the repo.
- **Weights are large** (several GB each) and land in `~/.cache/huggingface`. If disk is tight, set `HF_HOME` or `MFLUX_MODELS_DIR` to a bigger drive before the first run and tell the user.
- **The first run of a model downloads it.** Say so before starting, since it can take minutes.
- **Check the model's licence before commercial use.** Several weights are non-commercial (DreamLite, FLUX.1 dev). The model's README links its licence.
- Look at each result before reporting it. Describe what came out and any defects (hands, text, artefacts) rather than claiming success.

## Review the run

mflux doesn't write a sidecar. After a run, write `<name>.json` next to each image with the fields from the [`image` skill's sidecar](../image/SKILL.md) (`prompt`, `negative_prompt`, `backend: "mflux"`, `model`, `seed`, `size`, `steps`, `created`), then build and open the review page so the user can pick variants and send changes back:

```sh
node skills/image/scripts/review.mjs ./out --open
```

Open it yourself; don't just print the path. Without a sidecar an image still shows, but with no prompt or seed. See the [review page guide](https://docs.torcato.dev/design-ai/docs/guides/review-page).

## Python

For batches or scripted variations, use the Python API with an inline-dependency `uv` script:

```python
#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["mflux"]
# ///
from mflux.models.z_image import ZImageTurbo

model = ZImageTurbo(quantize=8)
for seed in (1, 2, 3):
    model.generate_image(prompt="A puffin on a cliff", seed=seed,
                         num_inference_steps=9, width=1024, height=576).save(f"puffin-{seed}.png")
```
