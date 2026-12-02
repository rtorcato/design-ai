#!/usr/bin/env node
// Installs every companion skill listed in companions.json via `npx skills add`.
// Idempotent: `skills add` overwrites an existing install with the pinned version.
// Never touches .claude/settings.json (see CLAUDE.md). Node built-ins only.
//
//   node scripts/install-companions.mjs [--global] [--dry-run]
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'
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

// Tools the skills need that this script never installs. Each check is read-only.
// `found` takes a probe: which(cmd) and exists(path).
const CHROME_PATHS = [
	'/Applications/Google Chrome.app',
	'/Applications/Chromium.app',
	'/usr/bin/google-chrome',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
]
export const TOOLS = [
	{
		name: 'Chrome or chrome-headless-shell',
		needed: 'hallmark (render step), mockup-capture',
		found: ({ which, exists, env }) =>
			Boolean(env.MOCKUP_CAPTURE_CHROME && exists(env.MOCKUP_CAPTURE_CHROME)) ||
			['google-chrome', 'chromium', 'chromium-browser', 'chrome-headless-shell'].some(which) ||
			CHROME_PATHS.some(exists),
		install: 'macOS: brew install --cask google-chrome | Linux: apt install chromium',
	},
	{
		name: 'Playwright',
		needed: 'mockup-capture',
		found: ({ npmRoots, exists }) => npmRoots.some((r) => exists(`${r}/playwright`)),
		install: 'npm i -D playwright && npx playwright install chromium',
	},
	{
		name: 'ffmpeg',
		needed: 'mockup-capture (--demo GIF/MP4)',
		found: ({ which }) => which('ffmpeg'),
		install: 'macOS: brew install ffmpeg | Linux: apt install ffmpeg',
	},
	{
		name: 'rsvg-convert',
		needed: 'brand-kit',
		found: ({ which }) => which('rsvg-convert'),
		install: 'macOS: brew install librsvg | Linux: apt install librsvg2-bin',
	},
]

export function missingTools(probe, tools = TOOLS) {
	return tools.filter((t) => !t.found(probe))
}

function realProbe() {
	const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' })
	const npmRoot = run('npm', ['root', '-g'])
	return {
		env: process.env,
		which: (cmd) => run('which', [cmd]).status === 0,
		exists: existsSync,
		npmRoots: [
			join(process.cwd(), 'node_modules'),
			...(npmRoot.status === 0 ? [npmRoot.stdout.trim()] : []),
			...(process.env.NODE_PATH ?? '').split(delimiter).filter(Boolean),
			join(homedir(), 'node_modules'),
		],
	}
}

// Warn only: never install anything, never change the exit code.
function warnMissingTools() {
	for (const t of missingTools(realProbe()))
		console.warn(`warning: ${t.name} not found (needed by ${t.needed}). Install: ${t.install}`)
}

function main(argv) {
	const global = argv.includes('--global')
	const dry = argv.includes('--dry-run')
	const done = []
	const failed = []
	warnMissingTools()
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
