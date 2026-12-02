# Changelog

## [Unreleased]

### Added
- `skills/image`: one entry point for image generation. Probes local ComfyUI and Draw Things, routes to `skills/comfyui` or `skills/draw-things`, and writes a `<name>.json` sidecar (prompt, negative prompt, backend, model, seed, size, workflow/preset) next to every output
- `companions.json` and `scripts/install-companions.mjs`: install every companion skill (now including shadcn and apple-hig) in one pinned, idempotent command
- `skills/mockup-capture`: desktop light/dark and phone stills, plus GIF and MP4 of a scripted interaction
- `skills/web-assets`: responsive AVIF/WebP/fallback widths with a srcset snippet, social card and icon sizes, with before and after sizes
- `evals/`: fixed briefs per skill (6 hallmark briefs from upstream) and `run-evals.mjs` for a side-by-side reference/current report
- `skills/hallmark` — vendored from [nutlope/hallmark](https://github.com/nutlope/hallmark) at `04977e1` (2.0.0), moved here from the author's dotfiles
- `skills/frontend-design` — from [anthropics/skills](https://github.com/anthropics/skills) (Apache 2.0, older revision plus `model: opus`), and `skills/stitch`, both moved from the author's dotfiles
- `skills/mflux` and `mflux/` — local image generation on Apple Silicon with [mflux](https://github.com/mflux-community/mflux) 0.24
- `skills/image-ops` and `image-ops/` — resize, convert, compress, background removal, upscaling and vectorizing with ImageMagick, libvips, rembg, vtracer, oxipng, pngquant and svgo
- `comfyui/` and `draw-things/` tool folders for workflows, scripts and presets
- README: Tools and Companion skills sections (upstream-installed skills such as emilkowalski/skills, magic-ui and impeccable)
