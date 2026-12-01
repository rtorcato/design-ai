// Writes docs/skills/generated/<name>.md for every skills/<name>/ that has no
// hand-written page in docs/skills/. Plain markdown from SKILL.md frontmatter and
// PROVENANCE.txt, no custom layout. The output folder is gitignored.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('.', import.meta.url))
const SKILLS = join(HERE, '../../../skills')
const PAGES = join(HERE, '../docs/skills')
const OUT = join(PAGES, 'generated')
const REPO = 'https://github.com/rtorcato/design-ai'

/** Names of skills that get a generated page (no hand-written one). */
export function generatedSkillNames() {
	if (!existsSync(SKILLS)) return []
	return readdirSync(SKILLS, { withFileTypes: true })
		.filter((d) => d.isDirectory() && existsSync(join(SKILLS, d.name, 'SKILL.md')))
		.map((d) => d.name)
		.filter((n) => !existsSync(join(PAGES, `${n}.mdx`)) && !existsSync(join(PAGES, `${n}.md`)))
		.sort()
}

function frontmatter(text) {
	const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)
	const out = {}
	for (const line of (m?.[1] ?? '').split(/\r?\n/)) {
		const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
		if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2')
	}
	return out
}

export function generate() {
	rmSync(OUT, { recursive: true, force: true })
	mkdirSync(OUT, { recursive: true })
	const names = generatedSkillNames()
	for (const name of names) {
		const dir = join(SKILLS, name)
		const fm = frontmatter(readFileSync(join(dir, 'SKILL.md'), 'utf8'))
		const prov = existsSync(join(dir, 'PROVENANCE.txt'))
			? readFileSync(join(dir, 'PROVENANCE.txt'), 'utf8')
			: ''
		const source = prov.match(/^Source:\s*(https:\/\/\S+)/im)?.[1]
		const lines = [
			'---',
			`title: ${JSON.stringify(name)}`,
			`description: ${JSON.stringify(fm.description ?? '')}`,
			'---',
			'',
			`# ${name}`,
			'',
			source ? `Vendored from [${source.replace('https://github.com/', '')}](${source}).` : '',
			'',
			fm.description ?? '',
			'',
			'```bash',
			`npx skills add rtorcato/design-ai --skill ${name}`,
			'```',
			'',
			`Source: [skills/${name}/SKILL.md](${REPO}/blob/main/skills/${name}/SKILL.md)`,
			'',
		]
		writeFileSync(join(OUT, `${name}.md`), lines.join('\n'))
	}
	return names
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const names = generate()
	console.log(
		`generate-skill-pages: ${names.length} page(s)${names.length ? `: ${names.join(', ')}` : ''}`
	)
}
