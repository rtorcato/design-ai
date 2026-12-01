#!/usr/bin/env node
// Submit an API-format ComfyUI workflow, wait for it, save the images.
// Node 22+, built-ins only.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: {
		prompt: { type: "string" },
		negative: { type: "string" },
		seed: { type: "string" },
		out: { type: "string", default: "output" },
		timeout: { type: "string", default: "600" },
	},
});

const file = positionals[0];
if (!file) {
	console.error("usage: run.mjs <workflow-api.json> [--prompt t] [--negative t] [--seed n] [--out dir]");
	process.exit(2);
}

const base = (process.env.COMFYUI_URL ?? "http://127.0.0.1:8188").replace(/\/$/, "");
const workflow = JSON.parse(await readFile(file, "utf8"));

const byTitle = (title) => Object.values(workflow).filter((n) => n._meta?.title === title);
if (values.prompt !== undefined) for (const n of byTitle("Positive")) n.inputs.text = values.prompt;
if (values.negative !== undefined) for (const n of byTitle("Negative")) n.inputs.text = values.negative;
const seed = values.seed !== undefined ? Number(values.seed) : Math.floor(Math.random() * 2 ** 32);
for (const n of Object.values(workflow)) {
	if (n.class_type === "KSampler") n.inputs.seed = seed;
	if (n.class_type === "KSamplerAdvanced") n.inputs.noise_seed = seed;
}

async function api(path, init) {
	let res;
	try {
		res = await fetch(base + path, init);
	} catch (err) {
		console.error(`cannot reach ComfyUI at ${base} (${err.cause?.code ?? err.message}); set COMFYUI_URL`);
		process.exit(1);
	}
	if (!res.ok) {
		console.error(`${path}: HTTP ${res.status} ${await res.text()}`);
		process.exit(1);
	}
	return res;
}

const queued = await (
	await api("/prompt", {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ prompt: workflow }),
	})
).json();
const id = queued.prompt_id;

const deadline = Date.now() + Number(values.timeout) * 1000;
let entry;
while (Date.now() < deadline) {
	const history = await (await api(`/history/${id}`)).json();
	entry = history[id];
	if (entry?.status?.status_str === "error") {
		console.error(`workflow failed: ${JSON.stringify(entry.status.messages?.at(-1))}`);
		process.exit(1);
	}
	if (entry?.outputs && Object.keys(entry.outputs).length > 0) break;
	await new Promise((r) => setTimeout(r, 1000));
}
if (!entry?.outputs || Object.keys(entry.outputs).length === 0) {
	console.error(`timed out after ${values.timeout}s waiting for ${id}`);
	process.exit(1);
}

await mkdir(values.out, { recursive: true });
for (const node of Object.values(entry.outputs)) {
	for (const img of node.images ?? []) {
		const q = new URLSearchParams({ filename: img.filename, subfolder: img.subfolder, type: img.type });
		const bytes = Buffer.from(await (await api(`/view?${q}`)).arrayBuffer());
		// Both parts come from the server; strip any path segments so output stays under --out.
		const dest = join(values.out, `${basename(id).slice(0, 8)}-${basename(img.filename)}`);
		await writeFile(dest, bytes);
		console.log(dest);
	}
}
