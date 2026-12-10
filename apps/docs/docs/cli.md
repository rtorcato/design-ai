---
title: The design-ai command
sidebar_label: CLI
description: An optional command that lists and runs every design-ai skill script, and checks your machine with doctor before a job.
---

# The `design-ai` command

`design-ai` is one command that lists and runs the scripts in the skills, and checks your machine before a job. It only forwards to the scripts in [`skills/`](https://github.com/rtorcato/design-ai/tree/main/skills), with their own arguments. It doesn't replace any of them or change how they behave.

:::note The CLI is optional
Every skill works without it. Each `SKILL.md` runs from its own folder with `node skills/<skill>/scripts/<script>.mjs`, and copying a skill folder into your agent's skills directory is unchanged. Use the CLI only if you want the single entry point and `doctor`.
:::

## Run it

The package is `private`, so it is not on npm. Run it from a clone of the repo, then link it:

```bash
git clone https://github.com/rtorcato/design-ai
cd design-ai
pnpm link --global
```

The README also lists `npm i -g github:rtorcato/design-ai` as a way to get it without cloning. It needs Node 22 or newer.

This installs the command, not what the scripts need. Run `design-ai doctor` (below) to see what is missing.

## Find a command

```bash
design-ai --help
```

`--help` (also `-h`, `help`, or no arguments) prints every subcommand, grouped by skill. Arguments after the subcommand go to the script unchanged, so run `design-ai <skill> <command> --help` to see that script's own usage.

Running just `design-ai <skill>` lists that skill's commands and exits with status 2. An unknown skill or command prints what is available and exits with status 2.

## Command map

Each subcommand runs one script under `skills/`:

| Command | Script |
|---|---|
| `design-ai hallmark capture` | `skills/hallmark/scripts/capture.mjs` |
| `design-ai hallmark imagegen` | `skills/hallmark/scripts/imagegen.mjs` |
| `design-ai hallmark picture` | `skills/hallmark/scripts/picture.mjs` |
| `design-ai hallmark refcheck` | `skills/hallmark/scripts/refcheck.mjs` |
| `design-ai hallmark sloplint` | `skills/hallmark/scripts/sloplint.mjs` |
| `design-ai hallmark sloplint-render` | `skills/hallmark/scripts/sloplint-render.mjs` |
| `design-ai hallmark theme` | `skills/hallmark/scripts/theme.mjs` |
| `design-ai image generate` | `skills/image/scripts/generate.mjs` |
| `design-ai image review` | `skills/image/scripts/review.mjs` |
| `design-ai comfyui run` | `skills/comfyui/scripts/run.mjs` |
| `design-ai draw-things txt2img` | `skills/draw-things/scripts/txt2img.mjs` |
| `design-ai mockup-capture capture` | `skills/mockup-capture/scripts/capture.mjs` |
| `design-ai mockup-capture share` | `skills/mockup-capture/scripts/share.mjs` |
| `design-ai web-assets run` | `skills/web-assets/scripts/web-assets.mjs` |
| `design-ai doctor` | built in; see below |

For example:

```bash
design-ai hallmark sloplint <args>    # runs skills/hallmark/scripts/sloplint.mjs <args>
design-ai image generate <args>       # runs skills/image/scripts/generate.mjs <args>
```

If a script file is missing, the command prints its path and exits with status 1. Otherwise it exits with the script's own status.

## Check your machine with `doctor`

```bash
design-ai doctor
```

`doctor` prints one line per check, then a `fix:` line under each one that isn't ready. It never prints a key value.

| Check | Needed | What it's for |
|---|---|---|
| Node >= 22 | Required | Running the scripts |
| Playwright | Required | `mockup-capture` |
| Chrome or Chromium | Required | `hallmark capture` and `mockup-capture` |
| ffmpeg | Optional | `mockup-capture --demo` (GIF and MP4) |
| ComfyUI | Optional | A server reachable at `COMFYUI_URL`, default `http://127.0.0.1:8188` |
| Draw Things | Optional | A server reachable at `DRAW_THINGS_URL`, default `http://127.0.0.1:7860` |
| mflux | Optional | Local image generation on Apple Silicon |
| `TOGETHER_API_KEY` | Optional | Hosted image generation in `hallmark imagegen` |

Chrome is found at the usual macOS and Linux paths, on your `PATH`, or through `MOCKUP_CAPTURE_CHROME` or `CHROME_PATH`. Playwright is looked up in the current folder and in your global npm root.

### Reading the output

Each line starts with a status:

- `ok`: the check passed.
- `MISSING`: a required check failed. Follow the `fix:` line below it.
- `not set up`: an optional check isn't ready. Ignore it unless you use that backend.

`doctor` exits with status 1 when any required check is `MISSING`, and 0 otherwise, so an optional gap never fails it. A failing run ends with `Something required is missing. See the fix lines above.`

## Related

- [Install](./install.md) covers installing the skills themselves.
