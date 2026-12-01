#!/usr/bin/env node
// Installs every companion skill listed in companions.json via `npx skills add`.
// Idempotent: `skills add` overwrites an existing install with the pinned version.
// Never touches .claude/settings.json (see CLAUDE.md). Node built-ins only.
//
//   node scripts/install-companions.mjs [--global] [--dry-run]
import { spawnSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LIST = fileURLToPath(new URL('../companions.json', import.meta.url))
// Pinned so a new `skills` release can't change what runs. Bump it on purpose.
export const SKILLS_CLI = 'skills@1.9.1'
// A skill name, or `*` for all. No leading `-`, so an entry can't become a flag.
const SKILL_NAME = /^(\*|[\w][\w.-]*)$/

export function loadCompanions(path = LIST) {
	const { companions } = JSON.parse(readFileSync(path, 'utf8'))
	if (!Array.isArray(companions) || companions.length === 0)
		throw new Error('companions.json has no companions')
	for (const c of companions) {
		if (!/^[\w.-]+\/[\w.-]+$/.test(c.source ?? '')) throw new Error(`bad source: ${c.source}`)
		if (!/^[0-9a-f]{40}$/.test(c.ref ?? ''))
			throw new Error(`${c.source}: ref must be a full commit SHA`)
		if (!Array.isArray(c.skills) || c.skills.length === 0)
			throw new Error(`${c.source}: skills must be a non-empty list`)
		for (const s of c.skills)
			if (typeof s !== 'string' || !SKILL_NAME.test(s))
				throw new Error(`${c.source}: bad skill name: ${s}`)
	}
	return companions
}

export function buildArgs(c, { global = false } = {}) {
	const args = ['--yes', SKILLS_CLI, 'add', `${c.source}#${c.ref}`, '-y']
	for (const s of c.skills) args.push('-s', s)
	if (global) args.push('-g')
	return args
}

function main(argv) {
	const global = argv.includes('--global')
	const dry = argv.includes('--dry-run')
	const done = []
	const failed = []
	for (const c of loadCompanions()) {
		const label = `${c.source}@${c.ref.slice(0, 7)} (${c.skills.join(', ')})`
		if (dry) {
			console.log(`would install ${label}`)
			continue
		}
		const r = spawnSync('npx', buildArgs(c, { global }), { stdio: 'inherit' })
		;(r.status === 0 ? done : failed).push(label)
	}
	if (!dry) {
		for (const l of done) console.log(`installed ${l}`)
		for (const l of failed) console.error(`FAILED    ${l}`)
	}
	return failed.length ? 1 : 0
}

if (
	process.argv[1] &&
	realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
	process.exitCode = main(process.argv.slice(2))
}
