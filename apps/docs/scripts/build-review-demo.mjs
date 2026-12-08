// Builds the live review-page demo: copies the committed sample images and sidecars from
// apps/docs/demo/review-page/ into static/demo/review-page/ and runs the repo's own
// skills/image/scripts/review.mjs on them, so the demo is the real page. The output folder
// is gitignored; the page is static and makes no network calls.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const SRC = join(HERE, '../demo/review-page')
const OUT = join(HERE, '../static/demo/review-page')
const REVIEW = join(HERE, '../../../skills/image/scripts/review.mjs')

if (!existsSync(SRC)) throw new Error(`missing samples: ${SRC}`)
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
cpSync(SRC, OUT, { recursive: true })
// Run from static/ so the page shows the relative folder, not this machine's path.
const PAGE = join(OUT, 'index.html')
const r = spawnSync(process.execPath, [REVIEW, OUT, '--out', PAGE], {
	stdio: 'inherit',
	cwd: join(OUT, '../..'),
})
if (r.status !== 0) process.exit(r.status ?? 1)
// The page keys saved picks by the absolute folder; make that key path-free and stable.
writeFileSync(PAGE, readFileSync(PAGE, 'utf8').split(OUT).join('demo/review-page'))
