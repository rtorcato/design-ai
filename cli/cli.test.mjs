import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { GROUPS } from './commands.mjs'
import { failed, render } from './doctor.mjs'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const BIN = join(ROOT, 'cli', 'design-ai.mjs')
const SKILLS = join(ROOT, 'skills')

const run = (...args) => spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' })

// Top-level scripts only (fixtures live in subfolders), without the tests.
function scripts() {
	const out = []
	for (const skill of readdirSync(SKILLS)) {
		const dir = join(SKILLS, skill, 'scripts')
		if (!existsSync(dir)) continue
		for (const f of readdirSync(dir, { withFileTypes: true })) {
			if (f.isFile() && f.name.endsWith('.mjs') && !f.name.endsWith('.test.mjs'))
				out.push(`${skill}/scripts/${f.name}`)
		}
	}
	return out.sort()
}

test('every skill script has a subcommand pointing at it', () => {
	const mapped = new Set(Object.values(GROUPS).flatMap((g) => Object.values(g)))
	const missing = scripts().filter((s) => !mapped.has(s))
	assert.deepEqual(missing, [], `add these to cli/commands.mjs: ${missing.join(', ')}`)
})

test('every subcommand points at a script that exists', () => {
	for (const [group, cmds] of Object.entries(GROUPS)) {
		for (const [name, script] of Object.entries(cmds)) {
			assert.ok(existsSync(join(SKILLS, script)), `${group} ${name} -> skills/${script}`)
		}
	}
})

test('--help lists every group and subcommand', () => {
	const r = run('--help')
	assert.equal(r.status, 0)
	for (const [group, cmds] of Object.entries(GROUPS)) {
		assert.match(r.stdout, new RegExp(`^${group}:`, 'm'))
		for (const name of Object.keys(cmds))
			assert.ok(r.stdout.includes(`${group} ${name}`), `${group} ${name}`)
	}
	assert.match(r.stdout, /doctor/)
})

test('forwards arguments and the exit code to the script', () => {
	const r = run('hallmark', 'sloplint', '--help')
	assert.equal(r.status, 0)
	assert.match(r.stdout + r.stderr, /usage/i)
	const bad = run('hallmark', 'sloplint', '--no-such-flag')
	assert.equal(bad.status, 2)
})

test('unknown skill or command exits 2', () => {
	assert.equal(run('nope').status, 2)
	assert.equal(run('image', 'nope').status, 2)
})

test('doctor output never contains key values and flags required gaps', () => {
	const checks = [
		{ name: 'Node >= 22', required: true, ok: true, detail: 'v22', fix: '' },
		{ name: 'Playwright', required: true, ok: false, detail: '', fix: 'npm i -D playwright' },
		{
			name: 'ComfyUI',
			required: false,
			ok: false,
			detail: 'http://127.0.0.1:8188',
			fix: 'Start ComfyUI',
		},
		{ name: 'TOGETHER_API_KEY', required: false, ok: true, detail: 'set', fix: '' },
	]
	const out = render(checks)
	assert.match(out, /MISSING\s+Playwright/)
	assert.match(out, /not set up\s+ComfyUI/)
	assert.ok(failed(checks))
	assert.ok(!failed(checks.filter((c) => c.name !== 'Playwright')))
})

test('doctor never prints a key value', () => {
	const r = spawnSync(process.execPath, [BIN, 'doctor'], {
		encoding: 'utf8',
		env: {
			...process.env,
			TOGETHER_API_KEY: 'sekret-value-123',
			COMFYUI_URL: 'http://127.0.0.1:9',
			DRAW_THINGS_URL: 'http://127.0.0.1:9',
		},
	})
	assert.ok(!(r.stdout + r.stderr).includes('sekret-value-123'))
	assert.match(r.stdout, /TOGETHER_API_KEY/)
})
