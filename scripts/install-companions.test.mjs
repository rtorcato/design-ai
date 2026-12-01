import assert from 'node:assert/strict'
import { test } from 'node:test'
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
		'skills',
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
