#!/usr/bin/env node
// Send a txt2img request to Draw Things' local HTTP API (Automatic1111-style)
// and save the returned images. Node 22+, built-ins only.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
	options: {
		prompt: { type: "string" },
		negative: { type: "string" },
		preset: { type: "string" },
		seed: { type: "string" },
		out: { type: "string", default: "output" },
		timeout: { type: "string", default: "600" },
	},
});

if (!values.prompt) {
	console.error("usage: txt2img.mjs --prompt <text> [--negative t] [--preset file.json] [--seed n] [--out dir]");
	process.exit(2);
}

const base = (process.env.DRAW_THINGS_URL ?? "http://127.0.0.1:7860").replace(/\/$/, "");
const preset = values.preset ? JSON.parse(await readFile(values.preset, "utf8")) : {};
const body = { ...preset, prompt: values.prompt };
if (values.negative !== undefined) body.negative_prompt = values.negative;
if (values.seed !== undefined) body.seed = Number(values.seed);

let res;
try {
	res = await fetch(`${base}/sdapi/v1/txt2img`, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(Number(values.timeout) * 1000),
	});
} catch (err) {
	console.error(
		`cannot reach Draw Things at ${base} (${err.cause?.code ?? err.message}); start the API server in the app and set DRAW_THINGS_URL if needed`,
	);
	process.exit(1);
}
if (!res.ok) {
	console.error(`HTTP ${res.status} ${await res.text()}`);
	process.exit(1);
}

const { images } = await res.json();
if (!Array.isArray(images) || images.length === 0) {
	console.error("response had no images");
	process.exit(1);
}

await mkdir(values.out, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
let i = 0;
for (const b64 of images) {
	const dest = join(values.out, `draw-things-${stamp}-${i++}.png`);
	await writeFile(dest, Buffer.from(b64.replace(/^data:image\/\w+;base64,/, ""), "base64"));
	console.log(dest);
}
