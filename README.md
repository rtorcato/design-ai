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

## Install

In Claude Code, add the repo as a plugin marketplace and install the plugin:

```
/plugin marketplace add rtorcato/design-ai
/plugin install design-ai@design-ai
```

That installs every skill under `skills/`. The plugin is unversioned and
follows `main`.

For any agent that reads `SKILL.md` skills:

```bash
npx skills add https://github.com/rtorcato/design-ai
```

Or copy a folder from `skills/` into your agent's skills directory (for Claude
Code: `~/.claude/skills/`).

## Skills

| Skill | What it does | Origin |
|---|---|---|
| [`hallmark`](skills/hallmark/SKILL.md) | Designs websites and pages that look designed, not generated, from a set of genres and named themes | [nutlope/hallmark](https://github.com/nutlope/hallmark) (MIT) |
| [`frontend-design`](skills/frontend-design/SKILL.md) | Distinctive, production-grade UI pages and components that avoid generic AI aesthetics | [anthropics/skills](https://github.com/anthropics/skills) (Apache 2.0), unmodified |
| [`stitch`](skills/stitch/SKILL.md) | Generate and manage UI screens with the Stitch MCP tools | Original |
| [`image`](skills/image/SKILL.md) | One entry point for image generation: picks a local ComfyUI or Draw Things server, or points at a hosted companion skill, and saves a reproducibility sidecar next to every output | Original |
| [`mflux`](skills/mflux/SKILL.md) | Generate, edit and upscale images locally on Apple Silicon (Z-Image, FLUX.2, Qwen Image, SeedVR2, ...) | Original |
| [`image-ops`](skills/image-ops/SKILL.md) | Resize, convert, compress, remove backgrounds, upscale and vectorize existing images with local CLI tools | Original |

Each vendored skill carries its upstream licence and a `PROVENANCE.txt`.

## Tools

| Folder | What's in it |
|---|---|
| [`comfyui/`](comfyui/) | ComfyUI workflows, plus the models and custom nodes they need (listed, never committed) |
| [`draw-things/`](draw-things/) | Draw Things scripts and presets |
| [`mflux/`](mflux/) | mflux install notes, prompts and batch scripts |
| [`image-ops/`](image-ops/) | Install notes and batch scripts for ImageMagick, libvips, rembg, vtracer and the PNG/SVG optimisers |

## Review page for image runs

After a run, the agent opens one offline HTML contact sheet of every image in the output folder, with each one's prompt, seed and model. Pick variants, type what should change (or click a chip: warmer, less text, new seeds), and copy one instruction back into the chat. It reads the `<name>.json` sidecars, works from `file://`, makes no network calls and uploads nothing.

```bash
node skills/image/scripts/review.mjs output/hero-desk --open
```

See the [review page guide](https://docs.torcato.dev/design-ai/docs/guides/review-page) for the panels, keys and how picks and notes are saved.

## Sharing a mockup preview (optional)

`mockup-capture` can upload its screenshots, GIF and MP4 to any S3-compatible store (Cloudflare R2, AWS S3, MinIO) and print a public URL for each. It is off unless you set these env vars; with none set, files stay in `output/` and nothing is uploaded.

```bash
export MOCKUP_SHARE_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
export MOCKUP_SHARE_BUCKET="<bucket-name>"
export MOCKUP_SHARE_PUBLIC_URL="https://<public-host-for-the-bucket>"
export MOCKUP_SHARE_ACCESS_KEY_ID="<access-key-id>"
export MOCKUP_SHARE_SECRET_ACCESS_KEY="<secret-access-key>"
# optional: MOCKUP_SHARE_REGION (default "auto"), MOCKUP_SHARE_PREFIX (default: random folder)
node skills/mockup-capture/scripts/capture.mjs page.html
```

Credentials are read from the environment only and are never written to disk or printed. **Privacy:** anyone with a URL can open the file. Don't upload mockups of unreleased work to a publicly listed bucket; use a private bucket with unguessable paths (the default random folder helps) or leave the variables unset.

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
| `agent-browser` | `vercel-labs/agent-browser` (drives a real browser to critique live pages; Apache 2.0) |
| `mobile-ios-design` | `wshobson/agents` (MIT) |
| `ios-accessibility` | `dadederk/iOS-Accessibility-Agent-Skill` (MIT) |
| `magicpath` | `MagicPathAI/agent-skills` (no licence, so not copied here) |

The script only runs `npx skills add`; it never edits your `.claude/settings.json`.

Pencil, the editor behind `.pen` files, is an MCP server, not a skill, so it is
not in `companions.json`. Install it separately if you work with `.pen` files.

## Command line (optional)

`design-ai` is a thin CLI over the scripts in `skills/`, so there is one place to see what the toolkit does and to check what is missing before a job starts. It forwards to each script with that script's own arguments and changes nothing about how they behave.

```bash
# from a clone of this repo
pnpm link --global
# or, without cloning
npm i -g github:rtorcato/design-ai

design-ai --help                       # every subcommand, grouped by skill
design-ai doctor                       # Node, Playwright, Chrome, and which image backends are reachable
design-ai hallmark sloplint <args>     # runs skills/hallmark/scripts/sloplint.mjs <args>
design-ai image generate <args>        # runs skills/image/scripts/generate.mjs <args>
```

`doctor` exits non-zero when something required is missing (Node 22+, Playwright, Chrome or Chromium) and prints a fix line for each gap. ComfyUI, Draw Things, mflux, ffmpeg and image API keys are optional and show as "not set up". It never prints a key value.

The skills do not depend on the CLI: every `SKILL.md` still works from its own folder with `node skills/<skill>/scripts/<script>.mjs`, and installing a skill by copying its folder is unchanged. The package stays `private`; it is not published to npm.

## Requirements

Some skills need tools that are not skills and are never installed for you.
`install-companions.mjs` prints a warning for each one it can't find; it never
installs them and never fails because of them.

| Tool | Needed by | macOS | Linux |
|---|---|---|---|
| Chrome or `chrome-headless-shell` | `hallmark` (render step, via puppeteer-core), `mockup-capture` | `brew install --cask google-chrome` | `apt install chromium` |
| Playwright | `mockup-capture` | `npm i -D playwright && npx playwright install chromium` | same |
| `ffmpeg` | `mockup-capture` (`--demo` GIF/MP4) | `brew install ffmpeg` | `apt install ffmpeg` |
| `rsvg-convert` | `brand-kit` | `brew install librsvg` | `apt install librsvg2-bin` |

## License

MIT. Vendored skills keep their own `LICENSE` file.
