#!/usr/bin/env node
// Turns a URL or local HTML file into a review set: desktop light, desktop dark and
// phone stills, plus an optional GIF and MP4 of a scripted interaction.
// Playwright is resolved at run time (cwd, global npm root, NODE_PATH); ffmpeg is
// needed only for --demo. Files land in --out (default output/); set MOCKUP_SHARE_* env vars to also upload (see share.mjs).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, realpathSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { shareFiles } from "./share.mjs";

const USAGE = `usage: capture.mjs <url|file.html> [--out dir] [--name base] [--demo steps.json] [--wait ms]
  Writes <name>-desktop-light.png, <name>-desktop-dark.png, <name>-phone.png (390 wide).
  --demo steps.json  also records <name>-demo.mp4 and <name>-demo.gif. Steps is a JSON array of
                     {"click":sel} {"hover":sel} {"fill":[sel,text]} {"press":key} {"scroll":y} {"wait":ms}.
  --wait ms          extra settle time before each still (default 300).
  MOCKUP_CAPTURE_CHROME=<path> uses that browser instead of Playwright's own download.
  MOCKUP_SHARE_ENDPOINT, _BUCKET, _PUBLIC_URL, _ACCESS_KEY_ID, _SECRET_ACCESS_KEY (optional _REGION, _PREFIX)
                     upload the files to an S3-compatible store and print their public URLs. Unset: skipped.`;

export function parseArgs(argv) {
	const opts = { out: "output", name: "mockup", wait: 300 };
	const rest = [];
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === "--out") opts.out = argv[++i];
		else if (a === "--name") opts.name = argv[++i];
		else if (a === "--demo") opts.demo = argv[++i];
		else if (a === "--wait") opts.wait = Number(argv[++i]);
		else if (a === "-h" || a === "--help") opts.help = true;
		else if (a.startsWith("--")) throw new Error(`unknown option ${a}`);
		else rest.push(a);
	}
	opts.target = rest[0];
	if (!opts.help && !opts.target) throw new Error("missing <url|file.html>");
	if (!/^[A-Za-z0-9._-]+$/.test(opts.name)) throw new Error("--name must be letters, digits, . _ -");
	if (!Number.isFinite(opts.wait) || opts.wait < 0) throw new Error("--wait must be a number of ms");
	return opts;
}

export function toUrl(target) {
	if (/^https?:\/\//i.test(target)) return target;
	const p = resolve(target);
	if (!existsSync(p)) throw new Error(`file not found: ${target}`);
	return pathToFileURL(p).href;
}

function loadPlaywright() {
	const roots = [process.cwd()];
	try {
		roots.push(execFileSync("npm", ["root", "-g"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
	} catch {}
	for (const p of (process.env.NODE_PATH ?? "").split(delimiter)) if (p) roots.push(p);
	for (const root of roots) {
		for (const name of ["playwright", "playwright-core"]) {
			try {
				return createRequire(join(root, "noop.js"))(name);
			} catch {}
		}
	}
	throw new Error("playwright not found. Install it where you run this (npm i -D playwright) or globally, then `npx playwright install chromium`.");
}

// Fonts and animations settle before a still: wait for fonts, then freeze motion so
// frames are reproducible. Colour scheme is forced via the browser, never by toggling classes.
async function settle(page, ms) {
	await page.evaluate(() => document.fonts?.ready);
	await page.addStyleTag({ content: "*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}" });
	await page.waitForTimeout(ms);
}

async function still(browser, url, file, { colorScheme, width, height, wait, mobile }) {
	const ctx = await browser.newContext({ colorScheme, viewport: { width, height }, deviceScaleFactor: mobile ? 3 : 2, isMobile: mobile, hasTouch: mobile });
	const page = await ctx.newPage();
	await page.goto(url, { waitUntil: "networkidle" });
	await settle(page, wait);
	await page.screenshot({ path: file, fullPage: true });
	await ctx.close();
}

async function runStep(page, step) {
	const [kind] = Object.keys(step);
	const v = step[kind];
	if (kind === "click") await page.click(v);
	else if (kind === "hover") await page.hover(v);
	else if (kind === "fill") await page.fill(v[0], v[1]);
	else if (kind === "press") await page.keyboard.press(v);
	else if (kind === "scroll") await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), v);
	else if (kind === "wait") await page.waitForTimeout(v);
	else throw new Error(`unknown demo step "${kind}"`);
}

async function demo(browser, url, stepsFile, opts) {
	const steps = JSON.parse(readFileSync(stepsFile, "utf8"));
	if (!Array.isArray(steps)) throw new Error("demo steps must be a JSON array");
	const tmp = join(opts.out, `.${opts.name}-video`);
	rmSync(tmp, { recursive: true, force: true });
	const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "light", recordVideo: { dir: tmp, size: { width: 1280, height: 800 } } });
	const page = await ctx.newPage();
	await page.goto(url, { waitUntil: "networkidle" });
	await page.evaluate(() => document.fonts?.ready);
	// Frames are not recorded while the page loads, so trim by video length minus demo
	// length, never by wall-clock load time.
	const started = Date.now();
	for (const s of steps) await runStep(page, s);
	const demoMs = Date.now() - started;
	await ctx.close();
	const webm = join(tmp, readdirSync(tmp).find((f) => f.endsWith(".webm")));
	const probe = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", webm], { encoding: "utf8" }));
	const skip = Math.max(0, probe - demoMs / 1000);
	const mp4 = join(opts.out, `${opts.name}-demo.mp4`);
	const gif = join(opts.out, `${opts.name}-demo.gif`);
	const trim = ["-ss", skip.toFixed(2), "-i", webm];
	execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...trim, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
	execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...trim, "-vf", "fps=15,scale=1080:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse", gif]);
	rmSync(tmp, { recursive: true, force: true });
	return [mp4, gif];
}

async function main() {
	const opts = parseArgs(process.argv.slice(2));
	if (opts.help) return console.log(USAGE);
	const url = toUrl(opts.target);
	mkdirSync(opts.out, { recursive: true });
	const pw = loadPlaywright();
	const browser = await (pw.chromium ?? pw.default.chromium).launch({ executablePath: process.env.MOCKUP_CAPTURE_CHROME || undefined });
	const files = [];
	try {
		const f = (suffix) => join(opts.out, `${opts.name}-${suffix}.png`);
		await still(browser, url, f("desktop-light"), { colorScheme: "light", width: 1440, height: 900, wait: opts.wait });
		await still(browser, url, f("desktop-dark"), { colorScheme: "dark", width: 1440, height: 900, wait: opts.wait });
		await still(browser, url, f("phone"), { colorScheme: "light", width: 390, height: 844, wait: opts.wait, mobile: true });
		files.push(f("desktop-light"), f("desktop-dark"), f("phone"));
		if (opts.demo) files.push(...(await demo(browser, url, opts.demo, opts)));
	} finally {
		await browser.close();
	}
	console.log(files.join("\n"));
	const shared = await shareFiles(files);
	if (shared?.length) console.log(`\nshared:\n${shared.map((s) => s.url).join("\n")}`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
	main().catch((e) => {
		console.error(`mockup-capture: ${e.message}`);
		process.exit(1);
	});
}
