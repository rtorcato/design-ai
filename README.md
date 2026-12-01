<!-- brand-kit:banner:start -->
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme: light)" srcset="./brand/banner-mobile-light.png">
  <source media="(max-width: 640px)" srcset="./brand/banner-mobile.png">
  <source media="(prefers-color-scheme: light)" srcset="./brand/banner-light.png">
  <img src="./brand/banner.png" alt="Pages, motion and images, designed by your agent." width="1600">
</picture>
<!-- brand-kit:banner:end -->

# design-ai

Agent skills for design work: web and UI design, motion, and image
generation (ComfyUI, Draw Things and hosted models). Built for Claude, works
with any agent that reads `SKILL.md` skills. The sibling repo
[video-ai](https://github.com/rtorcato/video-ai) does the same for video.

## Skills

| Skill | What it does | Origin |
|---|---|---|
| [`hallmark`](skills/hallmark/SKILL.md) | Designs websites and pages that look designed, not generated, from a set of genres and named themes | [nutlope/hallmark](https://github.com/nutlope/hallmark) (MIT) |
| [`frontend-design`](skills/frontend-design/SKILL.md) | Distinctive, production-grade UI pages and components that avoid generic AI aesthetics | [anthropics/skills](https://github.com/anthropics/skills) (Apache 2.0), lightly modified |
| [`stitch`](skills/stitch/SKILL.md) | Generate and manage UI screens with the Stitch MCP tools | Original |
| [`image-ops`](skills/image-ops/SKILL.md) | Resize, convert, compress, remove backgrounds, upscale and vectorize existing images with local CLI tools | Original |

Each vendored skill carries its upstream licence and a `PROVENANCE.txt`.

## Tools

| Folder | What's in it |
|---|---|
| [`comfyui/`](comfyui/) | ComfyUI workflows, plus the models and custom nodes they need (listed, never committed) |
| [`draw-things/`](draw-things/) | Draw Things scripts and presets |
| [`image-ops/`](image-ops/) | Install notes and batch scripts for ImageMagick, libvips, rembg, vtracer and the PNG/SVG optimisers |

## Companion skills

These are installed from upstream rather than copied here, so they stay current or pinned by your own skills lock:

| Skills | Install |
|---|---|
| Motion: `animate`, `choreograph`, `gestures`, `break-ui` and 13 more | `npx skills add emilkowalski/skills` |
| `magic-ui` | `npx skills add magicuidesign/magicui` |
| `impeccable` | `npx skills add pbakaus/impeccable` |
| `transitions-dev`, `transitions-polish` | `npx skills add Jakubantalik/transitions.dev` (licence forbids redistribution) |
| `nano-banana-2` | `npx skills add inference-sh/skills` (no licence, so not copied here) |
| `higgsfield-*` | `npx skills add higgsfield-ai/skills` |

## Install

```bash
npx skills add rtorcato/design-ai
```

Or copy a folder from `skills/` into your agent's skills directory (for Claude
Code: `~/.claude/skills/`).

## License

MIT. Vendored skills keep their own `LICENSE` file.
