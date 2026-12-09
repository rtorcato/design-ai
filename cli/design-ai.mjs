#!/usr/bin/env node
// design-ai: one entry point for the skill scripts, plus `doctor`.
// It only forwards to the scripts under skills/ with their own arguments; nothing is reimplemented.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { GROUPS } from './commands.mjs'
import { doctor } from './doctor.mjs'

const SKILLS = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'skills')

export function help() {
	const lines = [
		'design-ai: one place to run the design-ai skill scripts',
		'',
		'usage:',
		'  design-ai <skill> <command> [script args...]',
		'  design-ai doctor',
		'  design-ai --help',
		'',
		'Arguments after <command> go to the script unchanged. Run',
		"`design-ai <skill> <command> --help` for that script's own usage.",
		'',
		'commands:',
		'  doctor                       check Node, Playwright, Chrome and the optional image backends',
	]
	for (const [group, cmds] of Object.entries(GROUPS)) {
		lines.push('', `${group}:`)
		for (const [name, script] of Object.entries(cmds))
			lines.push(`  ${group} ${name.padEnd(18)} skills/${script}`)
	}
	return lines.join('\n')
}

export async function main(argv) {
	const [group, cmd, ...rest] = argv
	if (!group || group === '--help' || group === '-h' || group === 'help') {
		console.log(help())
		return 0
	}
	if (group === 'doctor') return doctor()
	const cmds = GROUPS[group]
	if (!cmds) {
		console.error(`design-ai: unknown skill "${group}"\n\n${help()}`)
		return 2
	}
	if (!cmd || cmd === '--help' || cmd === '-h') {
		console.log(
			`${group} commands:\n${Object.keys(cmds)
				.map((c) => `  design-ai ${group} ${c}`)
				.join('\n')}`
		)
		return cmd ? 0 : 2
	}
	const script = cmds[cmd]
	if (!script) {
		console.error(
			`design-ai: unknown command "${group} ${cmd}". Try: ${Object.keys(cmds).join(', ')}`
		)
		return 2
	}
	const path = join(SKILLS, script)
	if (!existsSync(path)) {
		console.error(`design-ai: ${path} is missing`)
		return 1
	}
	const r = spawnSync(process.execPath, [path, ...rest], { stdio: 'inherit' })
	if (r.error) {
		console.error(`design-ai: ${r.error.message}`)
		return 1
	}
	return r.status ?? 1
}

if (
	process.argv[1] &&
	(await import('node:fs')).realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
	process.exitCode = await main(process.argv.slice(2))
}
