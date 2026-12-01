# Evals

Fixed briefs per skill, so a re-sync or an edit to a skill can be checked for changed output. This is a human comparison, not a pixel-diff gate.

```bash
node evals/run-evals.mjs <skill> --list                       # briefs, and the file each build is saved as
node evals/run-evals.mjs <skill> --builds <dir>               # screenshot builds, write the side-by-side report
node evals/run-evals.mjs <skill> --builds <dir> --save-reference   # promote this run to the reference set
```

1. Run each brief with the skill (`--list` prints them) and save the result as `<dir>/<id>.html` (or `<dir>/<id>/index.html`).
2. Run with `--builds <dir>`. `output/evals/<skill>/report.html` shows reference and current for each brief. Read it; a changed look after a re-sync is the thing to judge.
3. If the change is wanted, re-run with `--save-reference` and commit `evals/<skill>/reference/`.

Playwright is found from the current directory, the global npm root or `NODE_PATH` (not a dependency of this repo); set `MOCKUP_CAPTURE_CHROME` for a specific browser. Run the script tests with `node --test "evals/*.test.mjs"`.

**Run it from a trusted directory.** Playwright is loaded from the current directory's `node_modules` first, so running this inside an untrusted checkout runs that checkout's code.

## Layout

- `evals/<skill>/briefs.json`: `id`, `brief`, optional `name` and `expect.notes`.
- `evals/<skill>/reference/<id>.png`: saved reference screenshots (none yet for hallmark; the first run with `--save-reference` creates them).
- `evals/<skill>/PROVENANCE.txt` and `LICENSE` where the briefs came from upstream.

Add a skill by adding `evals/<skill>/briefs.json`.
