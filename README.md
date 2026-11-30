# design-ai

Agent skills for design work: web and UI design, motion, and image
generation (ComfyUI, Draw Things and hosted models). Built for Claude, works
with any agent that reads `SKILL.md` skills. The sibling repo
[video-ai](https://github.com/rtorcato/video-ai) does the same for video.

## Skills

| Skill | What it does | Origin |
|---|---|---|
| [`hallmark`](skills/hallmark/SKILL.md) | Designs websites and pages that look designed, not generated, from a set of genres and named themes | Vendored from [nutlope/hallmark](https://github.com/nutlope/hallmark) (MIT), see its `PROVENANCE.txt` |

Planned: UI design and motion skills, ComfyUI workflows and Draw Things.

## Install

```bash
npx skills add rtorcato/design-ai
```

Or copy a folder from `skills/` into your agent's skills directory (for Claude
Code: `~/.claude/skills/`).

## License

MIT. Vendored skills keep their own `LICENSE` file.
