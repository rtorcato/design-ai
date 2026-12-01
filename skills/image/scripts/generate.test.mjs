import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { applyWorkflowSize, containedImages, describeComfy, describeDrawThings, isInside, parseArgs, sidecarPath, writeSidecar } from "./generate.mjs";

const workflow = {
	1: { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: "sdxl.safetensors" } },
	2: { class_type: "EmptyLatentImage", inputs: { width: 1024, height: 1024, batch_size: 1 } },
	3: { class_type: "CLIPTextEncode", _meta: { title: "Negative" }, inputs: { text: "blurry" } },
};

test("parseArgs defaults, size and seed", () => {
	const o = parseArgs(["--prompt", "a desk", "--size", "640x480", "--seed", "7"]);
	assert.equal(o.backend, "auto");
	assert.equal(o.out, "output");
	assert.deepEqual(o.size, { width: 640, height: 480 });
	assert.equal(o.seed, 7);
	assert.ok(Number.isInteger(parseArgs(["--prompt", "x"]).seed));
});

test("parseArgs rejects bad input", () => {
	assert.throws(() => parseArgs([]), /missing --prompt/);
	assert.throws(() => parseArgs(["--prompt", "x", "--backend", "foo"]), /--backend/);
	assert.throws(() => parseArgs(["--prompt", "x", "--size", "big"]), /--size/);
	assert.throws(() => parseArgs(["--prompt", "x", "--seed", "-1"]), /--seed/);
	assert.throws(() => parseArgs(["--prompt", "x", "--nope", "1"]), /unknown option/);
	assert.throws(() => parseArgs(["--prompt"]), /needs a value/);
});

test("applyWorkflowSize copies, never mutates", () => {
	const out = applyWorkflowSize(workflow, { width: 512, height: 768 });
	assert.deepEqual(out[2].inputs, { width: 512, height: 768, batch_size: 1 });
	assert.equal(workflow[2].inputs.width, 1024);
});

test("describeComfy records model, size and the workflow's negative prompt", () => {
	const d = describeComfy(workflow, { prompt: "p", seed: 1, workflowPath: "w.json" });
	assert.equal(d.model, "sdxl.safetensors");
	assert.equal(d.negative_prompt, "blurry");
	assert.deepEqual(d.size, { width: 1024, height: 1024 });
	assert.equal(d.workflow, "w.json");
});

test("describeDrawThings falls back when the app reports no model", () => {
	const preset = { width: 1344, height: 768, negative_prompt: "text" };
	const d = describeDrawThings(preset, null, { prompt: "p", seed: 2, presetPath: "p.json" });
	assert.equal(d.model, "app-selected");
	assert.equal(d.negative_prompt, "text");
	assert.deepEqual(d.size, { width: 1344, height: 768 });
	assert.equal(describeDrawThings(preset, { sd_model_checkpoint: "flux" }, { prompt: "p", seed: 2 }).model, "flux");
});

test("sidecarPath swaps the extension", () => {
	assert.equal(sidecarPath("output/a1b2-ComfyUI_00001_.png"), "output/a1b2-ComfyUI_00001_.json");
	assert.equal(sidecarPath("out.v2/img.png"), "out.v2/img.json");
});

test("sidecarPath numbers alternates", () => {
	assert.equal(sidecarPath("out/a.png", 2), "out/a-2.json");
});

test("containedImages drops paths outside --out", () => {
	const root = mkdtempSync(join(tmpdir(), "gen-"));
	const out = join(root, "out");
	mkdirSync(out);
	writeFileSync(join(out, "ok.png"), "");
	writeFileSync(join(root, "x.png"), "");
	symlinkSync(join(root, "x.png"), join(out, "link.png"));
	const kept = containedImages([join(out, "ok.png"), join(out, "../x.png"), join(root, "x.png"), "/etc/x.png", join(out, "link.png")], out);
	assert.deepEqual(kept, [join(out, "ok.png")]);
	assert.equal(isInside(out, out), false);
});

test("writeSidecar never overwrites an existing file", async () => {
	const out = mkdtempSync(join(tmpdir(), "gen-"));
	const img = join(out, "a.png");
	writeFileSync(join(out, "a.json"), "keep");
	const file = await writeSidecar(img, "new");
	assert.equal(file, join(out, "a-2.json"));
	assert.equal(readFileSync(join(out, "a.json"), "utf8"), "keep");
	assert.equal(readFileSync(file, "utf8"), "new");
});
