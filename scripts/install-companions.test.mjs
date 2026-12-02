import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildArgs, loadCompanions, missingTools, SKILLS_CLI } from './install-companions.mjs'

function listWith(skills) {
	const file = join(mkdtempSync(join(tmpdir(), 'companions-')), 'companions.json')
	writeFileSync(
		file,
		JSON.stringify({ companions: [{ source: 'a/b', ref: 'a'.repeat(40), skills }] })
	)
	return file
}

test('companions.json is valid and pinned', () => {
	const list = loadCompanions()
	assert.ok(list.length >= 12)
	assert.ok(list.some((c) => c.skills.includes('apple-hig')))
	assert.ok(list.some((c) => c.skills.includes('shadcn')))
})

test('buildArgs pins the ref and selects skills', () => {
	const args = buildArgs(
		{ source: 'a/b', ref: 'a'.repeat(40), skills: ['x', 'y'] },
		{ global: true }
	)
	assert.deepEqual(args, [
		'--yes',
		'skills@1.9.1',
		'add',
		`a/b#${'a'.repeat(40)}`,
		'-y',
		'-s',
		'x',
		'-s',
		'y',
		'-g',
	])
})

test('the skills CLI is pinned to an exact version', () => {
	assert.match(SKILLS_CLI, /^skills@\d+\.\d+\.\d+$/)
})

test('loadCompanions rejects skill entries that could become flags or paths', () => {
	for (const bad of ['-g', '--yes', '../x', 'a/b', 'a b', '', 7])
		assert.throws(() => loadCompanions(listWith([bad])), /bad skill name/, String(bad))
	assert.equal(loadCompanions(listWith(['*', 'magic-ui', 'a.b_c'])).length, 1)
})

test('missingTools names each absent tool and the skill that needs it', () => {
	const none = { which: () => false, exists: () => false, env: {}, npmRoots: [] }
	const missing = missingTools(none)
	assert.deepEqual(
		missing.map((t) => t.name),
		['Chrome or chrome-headless-shell', 'Playwright', 'ffmpeg', 'rsvg-convert']
	)
	assert.ok(missing.every((t) => t.needed && t.install))
})

test('missingTools reports nothing when every tool is present', () => {
	const all = { which: () => true, exists: () => true, env: {}, npmRoots: ['/x'] }
	assert.deepEqual(missingTools(all), [])
})

test('missingTools finds Playwright under a node_modules root', () => {
	const probe = {
		which: () => true,
		exists: (p) => p === '/g/playwright',
		env: {},
		npmRoots: ['/l', '/g'],
	}
	assert.deepEqual(missingTools(probe), [])
})
