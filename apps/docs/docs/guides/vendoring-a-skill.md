---
title: Vendoring a skill
---

# Vendoring a skill

A vendored skill is copied in from another repo. This repo is public, so:

- Only vendor a skill whose licence allows redistribution.
- Copy the skill folder only, never upstream install hooks.
- Keep the upstream `LICENSE`.
- Add a `PROVENANCE.txt` with the source URL, path, commit and date, and update it when you re-sync.
- Re-syncing: run the skill's [evals](https://github.com/rtorcato/design-ai/blob/main/evals/README.md) before and after, compare the report, and save new references only if the change is wanted.

[hallmark](/docs/skills/hallmark) is vendored this way.
