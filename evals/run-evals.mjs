#!/usr/bin/env node
// Side-by-side report for skill evals. It does not generate anything: you (or an
// agent) build each brief with the skill and drop the result in a folder; this
// screenshots those builds and lays them next to the saved reference screenshots
// for a human to compare. Playwright is resolved at run time (cwd, global npm
// root, NODE_PATH); it is not a dependency of this repo.
import { execFileSync } from 'node:child_process'
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	realpathSync,
	readFileSync,
	writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))

const USAGE = `usage:
  run-evals.mjs <skill> --list
      Print the briefs and the file each build must be saved as.
  run-evals.mjs <skill> --builds <dir> [--out dir] [--save-reference]
      Screenshot <dir>/<id>.html (or <dir>/<id>/index.html) for each brief and write
      <out>/report.html with reference | current side by side (default out: output/evals/<skill>).
      --save-reference  promote the current screenshots to evals/<skill>/reference/.
  MOCKUP_CAPTURE_CHROME=<path> uses that browser instead of Playwright's own download.`

export function parseArgs(argv) {
	const o = {}
	const rest = []
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i]
		if (a === '--list') o.list = true
		else if (a === '--builds') o.builds = argv[++i]
		else if (a === '--out') o.out = argv[++i]
		else if (a === '--save-reference') o.saveReference = true
		else if (a === '-h' || a === '--help') o.help = true
		else if (a.startsWith('--')) throw new Error(`unknown option ${a}`)
		else rest.push(a)
	}
	o.skill = rest[0]
	if (!o.help && !o.skill) throw new Error('missing <skill>')
	if (o.skill && !/^[A-Za-z0-9._-]+$/.test(o.skill)) throw new Error('invalid skill name')
	if (!o.help && !o.list && !o.builds) throw new Error('need --list or --builds <dir>')
	return o
}

export function loadBriefs(skill, root = HERE) {
	const file = join(root, skill, 'briefs.json')
	if (!existsSync(file)) throw new Error(`no briefs for "${skill}" (expected ${file})`)
	const briefs = JSON.parse(readFileSync(file, 'utf8'))
	if (!Array.isArray(briefs) || briefs.some((b) => !b?.id || !b?.brief))
		throw new Error(`${file}: each brief needs id and brief`)
	return briefs
}

export function findBuild(dir, id) {
	for (const f of [join(dir, `${id}.html`), join(dir, id, 'index.html')])
		if (existsSync(f)) return f
	return null
}

export function escapeHtml(s) {
	return String(s).replace(
		/[&<>"']/g,
		(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
	)
}

export function renderReport(skill, rows) {
	const cell = (src, label) =>
		src
			? `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(label)}"><figcaption>${escapeHtml(label)}</figcaption></figure>`
			: `<figure class="none"><figcaption>${escapeHtml(label)}: none</figcaption></figure>`
	const body = rows
		.map(
			(r) =>
				`<section><h2>${escapeHtml(r.id)} ${escapeHtml(r.name ?? '')}</h2><p class="brief">${escapeHtml(r.brief)}</p>${r.notes ? `<p class="notes">${escapeHtml(r.notes)}</p>` : ''}<div class="pair">${cell(r.reference, 'reference')}${cell(r.current, 'current')}</div></section>`
		)
		.join('\n')
	return `<!doctype html><meta charset="utf-8"><title>${escapeHtml(skill)} evals</title>
<style>body{font:15px system-ui;margin:2rem;background:#fff;color:#111}.pair{display:grid;grid-template-columns:1fr 1fr;gap:1rem}img{width:100%;border:1px solid #ccc}figcaption{font-size:12px;color:#555}.none{display:grid;place-items:center;min-height:8rem;border:1px dashed #aaa}.notes{color:#555}section{margin-bottom:3rem}</style>
<h1>${escapeHtml(skill)} evals</h1>
${body}
`
}

function loadPlaywright() {
	const roots = [process.cwd()]
	try {
		roots.push(
			execFileSync('npm', ['root', '-g'], {
				encoding: 'utf8',
				stdio: ['ignore', 'pipe', 'ignore'],
			}).trim()
		)
	} catch {}
	for (const p of (process.env.NODE_PATH ?? '').split(delimiter)) if (p) roots.push(p)
	for (const root of roots) {
		for (const name of ['playwright', 'playwright-core']) {
			try {
				return createRequire(join(root, 'noop.js'))(name)
			} catch {}
		}
	}
	throw new Error(
		'playwright not found. npm i -D playwright, then npx playwright install chromium.'
	)
}

async function main() {
	const o = parseArgs(process.argv.slice(2))
	if (o.help) return console.log(USAGE)
	const briefs = loadBriefs(o.skill)
	if (o.list) {
		for (const b of briefs)
			console.log(
				`${b.id}\t${b.brief}\n\t-> save the build as <builds>/${b.id}.html${b.expect?.notes ? `\n\t   ${b.expect.notes}` : ''}`
			)
		return
	}
	const builds = resolve(o.builds)
	const out = resolve(o.out ?? join('output', 'evals', o.skill))
	const refDir = join(HERE, o.skill, 'reference')
	mkdirSync(out, { recursive: true })
	const pw = loadPlaywright()
	const browser = await (pw.chromium ?? pw.default.chromium).launch({
		executablePath: process.env.MOCKUP_CAPTURE_CHROME || undefined,
	})
	const rows = []
	const missing = []
	try {
		for (const b of briefs) {
			const row = { id: b.id, name: b.name, brief: b.brief, notes: b.expect?.notes }
			const build = findBuild(builds, b.id)
			if (build) {
				const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
				await page.goto(pathToFileURL(build).href, { waitUntil: 'networkidle' })
				await page.evaluate(() => document.fonts?.ready)
				await page.waitForTimeout(300)
				await page.screenshot({ path: join(out, `${b.id}.png`), fullPage: true })
				await page.close()
				row.current = `${b.id}.png`
				if (o.saveReference) {
					mkdirSync(refDir, { recursive: true })
					copyFileSync(join(out, `${b.id}.png`), join(refDir, `${b.id}.png`))
				}
			} else missing.push(b.id)
			const ref = join(refDir, `${b.id}.png`)
			if (existsSync(ref)) {
				copyFileSync(ref, join(out, `${b.id}-reference.png`))
				row.reference = `${b.id}-reference.png`
			}
			rows.push(row)
		}
	} finally {
		await browser.close()
	}
	writeFileSync(join(out, 'report.html'), renderReport(o.skill, rows))
	console.log(`report: ${join(out, 'report.html')}`)
	if (missing.length) console.log(`no build found for: ${missing.join(', ')}`)
	if (o.saveReference) console.log(`saved references to ${refDir}`)
}

if (
	process.argv[1] &&
	realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
	main().catch((e) => {
		console.error(`run-evals: ${e.message}`)
		process.exit(1)
	})
}
