---
name: mockup-capture
description: "Turn a page, prototype or local HTML file into a review set: desktop light, desktop dark and phone stills, plus an optional GIF and MP4 of a scripted interaction. Use when the user wants screenshots or a motion preview of a design to review or share."
requires: Playwright
---

# mockup-capture

One command from a URL or HTML file to a review set. Files go to `output/` (gitignored); uploading or sharing them is the caller's call.

```bash
node <skill-dir>/scripts/capture.mjs <url|file.html> [--out output] [--name page] [--demo steps.json]
```

Writes `<name>-desktop-light.png` (1440 wide), `<name>-desktop-dark.png`, `<name>-phone.png` (390 wide, 3x, touch). With `--demo` it also writes `<name>-demo.mp4` (h264, faststart) and `<name>-demo.gif` (1080 wide).

## Requirements

- Playwright, found from the current directory, the global npm root or `NODE_PATH`. Not a dependency of this repo. Install with `npm i -D playwright` and `npx playwright install chromium`.
- `ffmpeg` and `ffprobe` on PATH, only for `--demo`.
- If Playwright's own browser is the wrong revision, point `MOCKUP_CAPTURE_CHROME` at a Chromium or `chrome-headless-shell` binary. Prefer the headless shell: full Chrome headless can crop recorded video with a grey band.

**Run it from a trusted directory.** Playwright is loaded from the current directory's `node_modules` first, so running this inside an untrusted checkout runs that checkout's code.

## Demo steps

`steps.json` is an array run in order: `{"click":"#go"}`, `{"hover":"#go"}`, `{"fill":["#q","text"]}`, `{"press":"Enter"}`, `{"scroll":800}`, `{"wait":500}`.

## Traps the script already handles

- **Fonts and motion settle first.** Stills wait for `document.fonts.ready`, then pause animations and transitions, so frames are reproducible. Raise `--wait` for slow pages.
- **Colour scheme is forced in the browser** (`colorScheme: dark`), not by toggling classes, so `prefers-color-scheme` styles and class-based themes that follow it both show up. A page that only reacts to a manual class toggle needs a demo step that clicks its toggle.
- **Video is trimmed by length, not by load time.** Frames are not recorded while the page loads, so the trim is video duration minus measured demo duration.

## Traps to avoid in the page

- Injected helpers can clash with a CSS framework's class names (Tailwind owns `.collapse`, which is `visibility: collapse`). Give helper classes a unique prefix.
- Two inline scripts declaring the same top-level `let` is a SyntaxError and silently kills the demo.
- Look at the stills before sharing: a blank dark still usually means the page hard-codes a light background.
