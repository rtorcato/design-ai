#!/usr/bin/env node
// Reports vendored skills whose pinned upstream commit is behind upstream HEAD.
// Reads skills/*/PROVENANCE.txt (Source:, Commit:), asks `git ls-remote`.
// Prints a Markdown report to stdout, or CLEAN. Node built-ins only.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SKILLS = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'skills')
const behind = []
const errors = []

for (const d of existsSync(SKILLS) ? readdirSync(SKILLS, { withFileTypes: true }) : []) {
	const prov = join(SKILLS, d.name, 'PROVENANCE.txt')
	if (!d.isDirectory() || !existsSync(prov)) continue
	const text = readFileSync(prov, 'utf8')
	const source = text.match(/^Source:\s*(https:\/\/\S+)/im)?.[1]
	const pinned = text.match(/^Commit:\s*([0-9a-f]{40})/im)?.[1]
	if (!source || !pinned) {
		errors.push(`\`${d.name}\`: PROVENANCE.txt has no https Source or 40-char Commit`)
		continue
	}
	try {
		const out = execFileSync('git', ['ls-remote', source, 'HEAD'], {
			encoding: 'utf8',
			timeout: 60000,
		})
		const head = out.split(/\s/)[0]
		if (!/^[0-9a-f]{40}$/.test(head)) throw new Error('no HEAD returned')
		if (head !== pinned) behind.push({ name: d.name, source, pinned, head })
	} catch (e) {
		errors.push(`\`${d.name}\`: could not reach ${source} (${String(e.message).split('\n')[0]})`)
	}
}

if (behind.length === 0 && errors.length === 0) {
	console.log('CLEAN')
} else {
	const lines = [
		'Vendored skills whose upstream default branch has moved past the pinned commit.',
		'',
	]
	for (const b of behind) {
		lines.push(
			`- \`${b.name}\`: pinned \`${b.pinned.slice(0, 7)}\`, upstream \`${b.head.slice(0, 7)}\` ([compare](${b.source}/compare/${b.pinned}...${b.head}))`
		)
	}
	if (errors.length) lines.push('', 'Could not check:', ...errors.map((e) => `- ${e}`))
	lines.push(
		'',
		'Re-sync by copying the skill folder only (see `CLAUDE.md`), then update `PROVENANCE.txt`.'
	)
	console.log(lines.join('\n'))
}
