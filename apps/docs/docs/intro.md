---
slug: /
sidebar_position: 1
title: Introduction
---

# design-ai

Agent skills for design work: web and UI design, motion, and image generation (ComfyUI, Draw Things and hosted models). Built for Claude, and it works with any agent that reads `SKILL.md` skills. The sibling repo [video-ai](https://github.com/rtorcato/video-ai) does the same for video.

## Skills

| Skill | What it does | Source |
|---|---|---|
| **Web and UI** | | |
| [hallmark](/docs/skills/hallmark) | Designs websites and pages that look designed, not generated, from a set of genres and named themes. | [nutlope/hallmark](https://github.com/nutlope/hallmark) |
| [frontend-design](/docs/skills/generated/frontend-design) | Builds distinctive, production-grade frontend interfaces with high design quality. | [anthropics/skills](https://github.com/anthropics/skills) |
| [stitch](/docs/skills/generated/stitch) | Generates and manages UI screens with the Stitch MCP tools. | design-ai |
| **Images** | | |
| [image](/docs/skills/generated/image) | One entry point for image generation: picks a local ComfyUI or Draw Things server, or points at a hosted companion skill, and saves a reproducibility sidecar. | design-ai |
| [comfyui](/docs/skills/generated/comfyui) | Generates images with a local ComfyUI server by running an API-format workflow. | design-ai |
| [draw-things](/docs/skills/generated/draw-things) | Generates images with the Draw Things app on macOS through its local HTTP API. | design-ai |
| [web-assets](/docs/skills/generated/web-assets) | Takes generated or supplied images to web-ready assets: responsive AVIF and WebP, srcset and a social card. | design-ai |
| **Review** | | |
| [mockup-capture](/docs/skills/generated/mockup-capture) | Turns a page or prototype into a review set: light, dark and phone stills, plus an optional GIF and MP4. | design-ai |

## Companion skills

Motion, shadcn, hosted image models and more are installed from upstream rather than copied here, each pinned to a commit. See [Companion skills](/docs/companion-skills).

## The CLI

An optional `design-ai` command lists every skill script and checks your machine before a job. It only forwards to the scripts in `skills/`, so the skills work the same without it.

```bash
git clone https://github.com/rtorcato/design-ai
cd design-ai
pnpm link --global
design-ai doctor
```

- `design-ai --help` lists every subcommand, grouped by skill, for example `design-ai image generate` or `design-ai hallmark sloplint`.
- `design-ai doctor` reports what is missing (Node, Playwright, Chrome, and the optional image backends) and prints a `fix:` line for each gap.

See [The design-ai command](/docs/cli) for the full command map.

## Where to next

- [Install](/docs/install) the skills.
- Run the [CLI](/docs/cli), or skip it: every skill works on its own.
- Generate an image with the [image](/docs/skills/generated/image) skill.
- Read how [hallmark](/docs/skills/hallmark) works.
- Learn how a skill is [added](/docs/guides/adding-a-skill) and [vendored](/docs/guides/vendoring-a-skill).
