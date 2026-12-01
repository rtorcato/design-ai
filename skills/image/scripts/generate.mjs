#!/usr/bin/env node
// Route an image brief to a local backend (ComfyUI or Draw Things) and write a
// reproducibility sidecar next to every output. Node 22+, built-ins only.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKILLS = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEFAULT_WORKFLOW = "comfyui/workflows/text-to-image-sdxl.json";
const DEFAULT_PRESET = "draw-things/presets/square-1024.json";
const BACKENDS = ["comfyui", "draw-things"];

export function parseArgs(argv) {
	const o = { backend: "auto", out: "output", workflow: DEFAULT_WORKFLOW, preset: DEFAULT_PRESET };
	const str = new Set(["prompt", "negative", "backend", "workflow", "preset", "out", "size", "seed"]);
	for (let i = 0; i < argv.length; i++) {
		const k = argv[i].replace(/^--/, "");
		if (!argv[i].startsWith("--") || !str.has(k)) throw new Error(`unknown option ${argv[i]}`);
		if (i + 1 >= argv.length) throw new Error(`--${k} needs a value`);
		o[k] = argv[++i];
	}
	if (!o.prompt) throw new Error("missing --prompt");
	if (o.backend !== "auto" && !BACKENDS.includes(o.backend)) throw new Error(`--backend must be auto, ${BACKENDS.join(" or ")}`);
	if (o.size !== undefined) {
		const m = /^(\d+)x(\d+)$/.exec(o.size);
		if (!m) throw new Error("--size must look like 1024x768");
		o.size = { width: Number(m[1]), height: Number(m[2]) };
	}
	o.seed = o.seed === undefined ? Math.floor(Math.random() * 2 ** 32) : Number(o.seed);
	if (!Number.isInteger(o.seed) || o.seed < 0) throw new Error("--seed must be a non-negative integer");
	return o;
}

// Apply a --size override to an API-format ComfyUI workflow (returns a copy).
export function applyWorkflowSize(workflow, size) {
	const copy = structuredClone(workflow);
	if (size) {
		for (const n of Object.values(copy)) {
			if (n.class_type === "EmptyLatentImage") Object.assign(n.inputs, size);
		}
	}
	return copy;
}

// What a ComfyUI run used, for the sidecar. `workflow` is already size-adjusted.
export function describeComfy(workflow, opts) {
	const nodes = Object.values(workflow);
	const text = (title) => nodes.find((n) => n._meta?.title === title)?.inputs?.text;
	const latent = nodes.find((n) => n.class_type === "EmptyLatentImage")?.inputs;
	return {
		prompt: opts.prompt,
		negative_prompt: opts.negative ?? text("Negative") ?? "",
		backend: "comfyui",
		model: nodes.find((n) => n.class_type === "CheckpointLoaderSimple")?.inputs?.ckpt_name ?? "unknown",
		seed: opts.seed,
		size: latent ? { width: latent.width, height: latent.height } : (opts.size ?? null),
		workflow: opts.workflowPath,
	};
}

// What a Draw Things run used. `preset` is already size-adjusted; `options` is the
// /sdapi/v1/options reply (or null if it couldn't be read).
export function describeDrawThings(preset, options, opts) {
	return {
		prompt: opts.prompt,
		negative_prompt: opts.negative ?? preset.negative_prompt ?? "",
		backend: "draw-things",
		model: options?.sd_model_checkpoint || "app-selected",
		seed: opts.seed,
		size: preset.width && preset.height ? { width: preset.width, height: preset.height } : (opts.size ?? null),
		workflow: opts.presetPath,
	};
}

export function sidecarPath(image, n = 1) {
	return image.replace(/\.[^./\\]+$/, "") + (n > 1 ? `-${n}` : "") + ".json";
}

// True if `file` sits inside `dir`. Both are resolved through symlinks when they exist.
export function isInside(dir, file) {
	const real = (p) => (existsSync(p) ? realpathSync(p) : resolve(p));
	const rel = relative(real(dir), real(file));
	return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
}

// Image paths come from a child script's stdout. Keep only those under --out.
export function containedImages(paths, out) {
	return paths.filter((p) => {
		if (isInside(out, p)) return true;
		console.error(`ignored ${p}: not under --out ${out}`);
		return false;
	});
}

// Write the sidecar without clobbering anything: `wx` fails if the file (or a
// symlink) already exists, so take the next free name instead.
export async function writeSidecar(image, body) {
	for (let n = 1; n <= 100; n++) {
		const file = sidecarPath(image, n);
		try {
			await writeFile(file, body, { flag: "wx" });
			return file;
		} catch (err) {
			if (err.code !== "EEXIST") throw err;
		}
	}
	throw new Error(`no free sidecar name for ${image}`);
}

async function get(url) {
	try {
		const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
		return res.ok ? res : null;
	} catch {
		return null;
	}
}

export async function probe() {
	const comfy = (process.env.COMFYUI_URL ?? "http://127.0.0.1:8188").replace(/\/$/, "");
	const dt = (process.env.DRAW_THINGS_URL ?? "http://127.0.0.1:7860").replace(/\/$/, "");
	const [c, d] = await Promise.all([get(`${comfy}/system_stats`), get(`${dt}/sdapi/v1/options`)]);
	return {
		comfyui: c ? { url: comfy } : null,
		"draw-things": d ? { url: dt, options: await d.json().catch(() => null) } : null,
	};
}

function runBackend(script, args) {
	if (!existsSync(join(SKILLS, script))) throw new Error(`skills/${script} is missing; that backend's skill hasn't landed in this checkout`);
	const r = spawnSync(process.execPath, [join(SKILLS, script), ...args], {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "inherit"],
	});
	if (r.status !== 0) throw new Error(`${script} exited with ${r.status}`);
	return r.stdout.split("\n").map((s) => s.trim()).filter((s) => /\.(png|jpe?g|webp)$/i.test(s));
}

async function main() {
	const o = parseArgs(process.argv.slice(2));
	const found = await probe();
	const backend = o.backend === "auto" ? BACKENDS.find((b) => found[b]) : o.backend;
	if (!backend || !found[backend]) {
		console.error(
			`no local image backend answered (${o.backend === "auto" ? BACKENDS.join(", ") : o.backend}). Start ComfyUI or Draw Things' API server, set COMFYUI_URL / DRAW_THINGS_URL, or use a hosted companion skill (nano-banana-2, higgsfield-*).`,
		);
		process.exit(3);
	}
	const tmp = mkdtempSync(join(tmpdir(), "design-ai-image-"));
	try {
		let images;
		let recipe;
		if (backend === "comfyui") {
			const workflow = applyWorkflowSize(JSON.parse(await readFile(o.workflow, "utf8")), o.size);
			const file = join(tmp, "workflow.json");
			await writeFile(file, JSON.stringify(workflow));
			const args = [file, "--prompt", o.prompt, "--seed", String(o.seed), "--out", o.out];
			if (o.negative !== undefined) args.push("--negative", o.negative);
			images = runBackend("comfyui/scripts/run.mjs", args);
			recipe = describeComfy(workflow, { ...o, workflowPath: o.workflow });
		} else {
			const preset = { ...JSON.parse(await readFile(o.preset, "utf8")), ...(o.size ?? {}) };
			const file = join(tmp, "preset.json");
			await writeFile(file, JSON.stringify(preset));
			const args = ["--prompt", o.prompt, "--preset", file, "--seed", String(o.seed), "--out", o.out];
			if (o.negative !== undefined) args.push("--negative", o.negative);
			images = runBackend("draw-things/scripts/txt2img.mjs", args);
			recipe = describeDrawThings(preset, found["draw-things"].options, { ...o, presetPath: o.preset });
		}
		for (const img of containedImages(images, o.out)) {
			await writeSidecar(img, `${JSON.stringify({ ...recipe, created: new Date().toISOString() }, null, 2)}\n`);
			console.log(img);
		}
	} finally {
		rmSync(tmp, { recursive: true, force: true });
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main().catch((err) => {
		console.error(err.message);
		process.exit(1);
	});
}
