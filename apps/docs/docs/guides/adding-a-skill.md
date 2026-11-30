---
title: Adding a skill
---

# Adding a skill

Each skill is one folder under `skills/<name>/`, with its own `SKILL.md`.

- Branch from `main`. One issue per branch and PR, squash merges only.
- Never commit generated images, model weights (`*.safetensors`, `*.ckpt`, `*.gguf`) or API keys. Reference images a skill needs at runtime are fine.

To bring in someone else's skill, see [Vendoring a skill](/docs/guides/vendoring-a-skill).
