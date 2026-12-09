// `design-ai doctor`: checks what the skill scripts need. Never prints key values.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const CHROMES = [
	process.env.MOCKUP_CAPTURE_CHROME,
	process.env.CHROME_PATH,
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
	'/Applications/Chromium.app/Contents/MacOS/Chromium',
	'/usr/bin/google-chrome',
	'/usr/bin/google-chrome-stable',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/snap/bin/chromium',
]
const KEYS = ['TOGETHER_API_KEY']

const onPath = (cmd) =>
	spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { stdio: 'ignore' }).status ===
	0

function globalRoot() {
	const r = spawnSync('npm', ['root', '-g'], { encoding: 'utf8' })
	return r.status === 0 ? r.stdout.trim() : null
}

function findPlaywright() {
	const roots = [process.cwd(), globalRoot()].filter(Boolean)
	for (const root of roots) {
		for (const name of ['playwright', 'playwright-core']) {
			try {
				return createRequire(join(root, 'noop.js')).resolve(name)
			} catch {}
		}
	}
	return null
}

async function reachable(url, path, ms = 2000) {
	try {
		const res = await fetch(url.replace(/\/$/, '') + path, { signal: AbortSignal.timeout(ms) })
		return res.ok
	} catch {
		return false
	}
}

// Each check: { name, required, ok, detail, fix }. Pure data, so tests can feed it to render().
export async function runChecks(env = process.env) {
	const checks = []
	const major = Number(process.versions.node.split('.')[0])
	checks.push({
		name: 'Node >= 22',
		required: true,
		ok: major >= 22,
		detail: `v${process.versions.node}`,
		fix: 'Install Node 22 or newer (https://nodejs.org, or `nvm install 22`).',
	})
	checks.push({
		name: 'Playwright',
		required: true,
		ok: findPlaywright() !== null,
		detail: 'used by mockup-capture',
		fix: 'npm i -D playwright (or npm i -g playwright), then npx playwright install chromium',
	})
	const chrome =
		CHROMES.find((c) => c && existsSync(c)) ??
		(['google-chrome', 'chromium', 'chromium-browser'].find(onPath) ? 'on PATH' : null)
	checks.push({
		name: 'Chrome or Chromium',
		required: true,
		ok: chrome !== null,
		detail: 'used by hallmark capture and mockup-capture',
		fix: 'macOS: brew install --cask google-chrome. Linux: apt install chromium. Or set CHROME_PATH.',
	})
	checks.push({
		name: 'ffmpeg',
		required: false,
		ok: onPath('ffmpeg'),
		detail: 'mockup-capture --demo (GIF/MP4)',
		fix: 'macOS: brew install ffmpeg. Linux: apt install ffmpeg.',
	})
	const comfy = env.COMFYUI_URL ?? 'http://127.0.0.1:8188'
	checks.push({
		name: 'ComfyUI',
		required: false,
		ok: await reachable(comfy, '/system_stats'),
		detail: comfy,
		fix: 'Start ComfyUI, or set COMFYUI_URL if it runs elsewhere.',
	})
	const dt = env.DRAW_THINGS_URL ?? 'http://127.0.0.1:7860'
	checks.push({
		name: 'Draw Things',
		required: false,
		ok: await reachable(dt, '/sdapi/v1/options'),
		detail: dt,
		fix: "Start the API server in Draw Things' settings, or set DRAW_THINGS_URL.",
	})
	checks.push({
		name: 'mflux',
		required: false,
		ok: ['mflux-generate', 'mflux-generate-z-image-turbo'].some(onPath),
		detail: 'local image generation on Apple Silicon',
		fix: 'uv tool install --upgrade mflux (needs uv: brew install uv)',
	})
	for (const k of KEYS) {
		checks.push({
			name: k,
			required: false,
			ok: Boolean(env[k]),
			detail: env[k] ? 'set' : 'not set',
			fix: `Export ${k} to enable hosted image generation in hallmark imagegen.`,
		})
	}
	return checks
}

export function render(checks) {
	const lines = []
	for (const c of checks) {
		const mark = c.ok ? 'ok' : c.required ? 'MISSING' : 'not set up'
		lines.push(`${mark.padEnd(10)} ${c.name}${c.detail ? `  (${c.detail})` : ''}`)
		if (!c.ok) lines.push(`${' '.repeat(11)}fix: ${c.fix}`)
	}
	return lines.join('\n')
}

export const failed = (checks) => checks.some((c) => c.required && !c.ok)

export async function doctor() {
	const checks = await runChecks()
	console.log(render(checks))
	if (failed(checks)) {
		console.error('\nSomething required is missing. See the fix lines above.')
		return 1
	}
	return 0
}
