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
| [`frontend-design`](skills/frontend-design/SKILL.md) | Distinctive, production-grade UI pages and components that avoid generic AI aesthetics | [anthropics/skills](https://github.com/anthropics/skills) (Apache 2.0), unmodified |
| [`stitch`](skills/stitch/SKILL.md) | Generate and manage UI screens with the Stitch MCP tools | Original |
| [`image`](skills/image/SKILL.md) | One entry point for image generation: picks a local ComfyUI or Draw Things server, or points at a hosted companion skill, and saves a reproducibility sidecar next to every output | Original |

Each vendored skill carries its upstream licence and a `PROVENANCE.txt`.

## Tools

| Folder | What's in it |
|---|---|
| [`comfyui/`](comfyui/) | ComfyUI workflows, plus the models and custom nodes they need (listed, never committed) |
| [`draw-things/`](draw-things/) | Draw Things scripts and presets |

## Companion skills

Installed from upstream rather than copied here, each pinned to a commit in
[`companions.json`](companions.json). One command installs the whole set and
prints what it installed (re-running is safe):

```bash
node scripts/install-companions.mjs            # project scope
node scripts/install-companions.mjs --global   # user scope
node scripts/install-companions.mjs --dry-run  # list only
```

| Skills | Source |
|---|---|
| Motion: `animate`, `choreograph`, `gestures`, `break-ui`, `apple-design` and more | `emilkowalski/skills` |
| `magic-ui` | `magicuidesign/magicui` |
| `impeccable` | `pbakaus/impeccable` |
| `transitions-dev`, `transitions-polish` | `Jakubantalik/transitions.dev` (licence forbids redistribution) |
| `nano-banana-2` | `inference-sh/skills` (no licence, so not copied here) |
| `higgsfield-*` | `higgsfield-ai/skills` |
| `shadcn` | `shadcn-ui/ui` |
| `apple-hig` | `justinwetch/HIGAgentSkills` (Apple HIG text is not MIT) |
| `brand-kit` | `rtorcato/brand-kit` (repo banner, social card and favicon via the brand-kit CLI) |

The script only runs `npx skills add`; it never edits your `.claude/settings.json`.

## Install

```bash
npx skills add rtorcato/design-ai
```

Or copy a folder from `skills/` into your agent's skills directory (for Claude
Code: `~/.claude/skills/`).

## License

MIT. Vendored skills keep their own `LICENSE` file.
