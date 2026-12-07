---
name: image-ops
description: Work on images that already exist — resize, crop, convert, compress, remove a background, upscale, or trace a raster into SVG — with local command-line tools (ImageMagick, libvips, rembg, vtracer, oxipng, pngquant, svgo). Use when the user asks to resize, crop, convert to WebP/AVIF, make a transparent PNG, cut out a subject, shrink file size, make an icon set, upscale, or vectorize a logo. To generate a new image use mflux, ComfyUI or Draw Things instead.
---

# image-ops: change existing images locally

Each job below names one tool. Check it's installed with `command -v <tool>` first; if it's missing, give the install line from the table and stop, rather than falling back to a worse tool silently.

| Tool | Install | Licence |
|---|---|---|
| ImageMagick (`magick`) | `brew install imagemagick` | ImageMagick (permissive) |
| libvips (`vips`, `vipsthumbnail`) | `brew install vips` | LGPL-2.1 |
| rembg | `uv tool install "rembg[cpu,cli]"` | MIT |
| vtracer | `cargo install vtracer-cli` | MIT / Apache-2.0 |
| oxipng, pngquant, svgo | `brew install oxipng pngquant svgo` | MIT, GPL-3.0, MIT |

macOS also ships `sips`, enough for a plain resize or format change when nothing else is installed.

## Rules

- **Never overwrite the original.** Write to a new file (`name-1200w.webp`, `name-cutout.png`) or an `out/` folder, and keep the source.
- **Look at the result** before reporting it, at least once per batch. Say what changed (dimensions, format, file size before and after).
- Keep the colour profile when converting for print; strip metadata (`-strip`) only for web output.
- Batch jobs: run one file first, check it, then the rest.

## Resize, crop, convert

```sh
# Fit inside 1600px wide, keep aspect, WebP at quality 82
magick in.jpg -resize '1600x>' -quality 82 out.webp

# Exact 1200x630 social crop, centred
magick in.jpg -resize 1200x630^ -gravity center -extent 1200x630 og.png

# Large images or big batches: vips is several times faster and uses less memory
vipsthumbnail in.jpg --size 1600x -o out.webp[Q=82]
vips copy in.png out.avif[Q=60]
```

Responsive set: one command per width (`640 960 1280 1920`), never upscale (`'NNNx>'`).

## Remove a background

```sh
rembg i in.jpg cutout.png                 # default model (u2net)
rembg i -m isnet-general-use in.jpg cutout.png   # often cleaner edges on products
rembg i -om in.jpg mask.png               # mask only, for compositing elsewhere
rembg p in_dir/ out_dir/                  # a folder
```

The first run downloads the model (~170 MB) to `~/.u2net`. Check edges on hair and glass; for a hard case say the cutout needs a manual touch-up rather than shipping a bad one.

## Upscale

- Photo or generated image: SeedVR2 through the `mflux` skill, the best local upscaler.
- Pixel art or UI screenshots: `magick in.png -filter point -resize 400% out.png` (keeps hard edges).
- Never upscale and then call it high resolution without saying it was upscaled.

## Vectorize (raster to SVG)

```sh
vtracer --input logo.png --output logo.svg --preset poster   # flat colour art, logos
vtracer --input mark.png --output mark.svg --preset bw       # single-colour marks
svgo logo.svg -o logo.min.svg
```

Tracing works for flat logos, icons and illustrations, not photos. Open the SVG and compare it to the source: if it needs dozens of paths for a simple shape, redraw by hand instead.

## Compress for the web

```sh
oxipng -o 4 --strip safe out.png          # lossless PNG
pngquant --quality 70-90 --skip-if-larger --output out-q.png in.png   # lossy PNG, much smaller
svgo in.svg -o out.svg
```

## Icons

```sh
# favicon.ico with 16, 32 and 48px from one square PNG
magick icon-512.png -define icon:auto-resize=16,32,48 favicon.ico
```

For a whole repo brand set (banner, social card, favicon) use brand-kit (`npx @rtorcato/brand-kit`) instead.

## Review a batch

After a batch that makes several versions of an image (crops, sizes, upscales, cutouts), put the outputs in one folder, then build the review page and open it yourself instead of describing each file:

```sh
node skills/image/scripts/review.mjs out --open
```

Edited images have no generation sidecar, so they show without a prompt or seed; the user can still pick, compare two side by side and type what should change. See the [review page guide](https://docs.torcato.dev/design-ai/docs/guides/review-page).
