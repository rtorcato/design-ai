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
