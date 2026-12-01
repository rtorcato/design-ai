---
name: web-assets
description: "Take generated or supplied images to web-ready assets: responsive AVIF, WebP and fallback widths with a srcset snippet, a 1200x630 social card, and favicon and app-icon sizes, with before and after byte sizes. Use after image generation, or when a page ships multi-megabyte PNGs."
requires: AVIF · WebP · icons
---

# web-assets

Generated images are large PNGs. This turns one into the files a page should ship, and reports what it saved.

```bash
node <skill-dir>/scripts/web-assets.mjs <image> [--out dir] [--widths 480,960,1440] [--quality 78] [--social] [--icons]
```

Outputs go to `output/web-assets/<name>/` (gitignored) unless `--out` is given. The source is never modified, and `--out` may not be the source's own folder.

## What it writes

- `<name>-<w>.avif`, `.webp` and a fallback (`.jpg`, or `.png` when the source has transparency) for each width. Widths larger than the source are skipped, never upscaled.
- `<name>.snippet.html`: a `<picture>` with AVIF and WebP sources, a fallback `<img>` with `srcset`, `width`, lazy loading and an empty `alt`. **Fill in the `alt`** before using it (empty is correct only for decorative images).
- `--social`: `<name>-social-1200x630.jpg`, a cover crop.
- `--icons`: `favicon-16/32/48.png`, `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`. For a multi-size `favicon.ico` or an SVG favicon, make those from the brand mark, not from a photo.

The run prints the source size and each output size, and the saving at the largest width.

## Requirements

`sharp`, found from the current directory, the global npm root or `NODE_PATH`. It is not a dependency of this repo: `npm i -D sharp` where you run it.

**Run it from a trusted directory.** sharp is loaded from the current directory's `node_modules` first, so running this inside an untrusted checkout runs that checkout's code.

## Choosing values

- Pick widths from the layout: the rendered width and 2x of it. Three widths cover most pages.
- Quality 78 suits photos and renders. AVIF uses 20 lower for a similar look. Re-run with `--quality 90` for fine gradients that band.
- Logos and flat illustrations are better as SVG; do not rasterise them with this.
