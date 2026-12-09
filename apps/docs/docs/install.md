---
sidebar_position: 2
title: Install
---

# Install

For any coding agent the skills CLI supports:

```bash
npx skills add rtorcato/design-ai
```

To add one skill only:

```bash
npx skills add rtorcato/design-ai --skill hallmark
```

Or copy a folder from `skills/` into your agent's skills directory. For Claude Code that is `~/.claude/skills/`:

```bash
cp -R skills/hallmark ~/.claude/skills/
```

## Optional command

`design-ai` is an optional command that lists the skill scripts and checks what your machine is missing. The skills work without it. The package is `private` and not on npm, so run it from a clone:

```bash
git clone https://github.com/rtorcato/design-ai
cd design-ai
pnpm link --global
design-ai doctor
```

- `design-ai --help` lists every subcommand, for example `design-ai image generate`.
- `design-ai doctor` checks Node 22 or newer, Playwright, Chrome and the optional image backends, and prints a `fix:` line under anything that isn't ready.

See [The design-ai command](./cli.md) for the command map and how to read `doctor`.
