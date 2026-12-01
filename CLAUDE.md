# design-ai

Agent skills for design work: web and UI design, motion, and image generation (ComfyUI, Draw Things, hosted models). Sibling of [video-ai](https://github.com/rtorcato/video-ai).

## Where things live

- `skills/<name>/`: one folder per skill, each with its own `SKILL.md`. Keep it flat (no category subfolders) so `npx skills add` finds every skill
- `comfyui/`, `draw-things/`: one folder per tool for everything that isn't a skill (workflows, scripts, presets, model and node lists). A tool's skill lives in `skills/<tool>/` and points back to its folder
- A skill that tracks a fast-moving upstream, or whose licence forbids redistribution, is not copied here: list it under Companion skills in the README instead
- A vendored skill keeps its upstream `LICENSE` and a `PROVENANCE.txt` (source URL, path, commit, date). Copy the skill folder only, never upstream install hooks, and update `PROVENANCE.txt` when re-syncing
- Only vendor a skill whose licence allows redistribution; this repo is public

## Rules

- Never commit generated images, model weights (`*.safetensors`, `*.ckpt`, `*.gguf`) or API keys. Reference images a skill needs at runtime are fine
- Branch from `main`, one issue per branch and PR. Squash merges only; the PR title is the commit subject
