import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildArgs, loadCompanions } from './install-companions.mjs'

test('companions.json is valid and pinned', () => {
	const list = loadCompanions()
	assert.ok(list.length >= 8)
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

test('loadCompanions rejects odd skill names', () => {
	const file = join(mkdtempSync(join(tmpdir(), 'comp-')), 'c.json')
	const entry = (skills) => ({ companions: [{ source: 'a/b', ref: 'a'.repeat(40), skills }] })
	writeFileSync(file, JSON.stringify(entry(['ok-skill', '*'])))
	assert.equal(loadCompanions(file).length, 1)
	for (const bad of ['--global', 'a b', '../x', '']) {
		writeFileSync(file, JSON.stringify(entry([bad])))
		assert.throws(() => loadCompanions(file), /bad skill name/)
	}
})
