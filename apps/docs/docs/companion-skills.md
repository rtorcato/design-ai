---
sidebar_position: 3
title: Companion skills
---

# Companion skills

Companion skills are installed from their upstream repos, never copied into design-ai. Each is pinned to a commit in [`companions.json`](https://github.com/rtorcato/design-ai/blob/main/companions.json), so a bump is a deliberate change.

One command installs the whole set and prints what it installed. Re-running is safe:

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
| Higgsfield image and video skills | `higgsfield-ai/skills` |
| `shadcn` | `shadcn-ui/ui` |
| `apple-hig` | `justinwetch/HIGAgentSkills` (Apple HIG text is not MIT) |
| `brand-kit` | `rtorcato/brand-kit` (repo banner, social card and favicon via the brand-kit CLI) |

The hosted image skills here, such as `nano-banana-2` and the Higgsfield set, are what the [image](/docs/skills/generated/image) skill points at when no local backend answers.

## Third-party, not screened by us

These are listed for discovery only. design-ai does not vendor, pin or install them, and `install-companions.mjs` skips them. Review the source before installing.

- [`thumbnail-skill`](https://github.com/kajisho5/thumbnail-skill): renders typed thumbnail documents into validated PNG or JPEG images. **Not screened by us, review before installing.** It depends on [`ffmpeg-skill`](https://github.com/kajisho5/ffmpeg-skill) from the same author.
