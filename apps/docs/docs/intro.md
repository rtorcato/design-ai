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
| [web-assets](/docs/skills/generated/web-assets) | Takes generated or supplied images to web-ready assets: responsive AVIF and WebP, srcset and a social card. | design-ai |
| **Review** | | |
| [mockup-capture](/docs/skills/generated/mockup-capture) | Turns a page or prototype into a review set: light, dark and phone stills, plus an optional GIF and MP4. | design-ai |

Skills with a page get a link, so the image skills `image`, `comfyui` and `draw-things` are added here as they land.

## Where to next

- [Install](/docs/install) the skills.
- Read how [hallmark](/docs/skills/hallmark) works.
- Learn how a skill is [added](/docs/guides/adding-a-skill) and [vendored](/docs/guides/vendoring-a-skill).
