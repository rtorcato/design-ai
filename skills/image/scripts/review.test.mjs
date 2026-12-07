import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { build, buildData, cleanSidecar, collect, embed, imageUrl, MARKER, parseArgs, render } from "./review.mjs";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

function folder() {
	const dir = mkdtempSync(join(tmpdir(), "review-test-"));
	const img = (name, side) => {
		writeFileSync(join(dir, `${name}.png`), PNG);
		if (side) writeFileSync(join(dir, `${name}.json`), JSON.stringify(side));
	};
	return { dir, img };
}

test("parseArgs takes a folder and flags", () => {
	assert.deepEqual(parseArgs(["out/x", "--open"]), { open: true, dir: "out/x" });
	assert.equal(parseArgs(["out/x", "--out", "out/x/r.html"]).out, "out/x/r.html");
	assert.throws(() => parseArgs([]), /missing/);
	assert.throws(() => parseArgs(["a", "b"]), /only one/);
	assert.throws(() => parseArgs(["a", "--nope"]), /unknown option/);
	assert.throws(() => parseArgs(["a", "--out"]), /needs a value/);
});

test("cleanSidecar keeps known fields with the right types and drops the rest", () => {
	const s = cleanSidecar({ prompt: "p", negative_prompt: "n", backend: "comfyui", seed: 5, size: { width: 512, height: 768 }, steps: "30", extra: 1 });
	assert.equal(s.prompt, "p");
	assert.equal(s.size, "512x768");
	assert.equal(s.steps, undefined);
	assert.equal(s.extra, undefined);
	assert.equal(cleanSidecar(null), null);
	assert.equal(cleanSidecar([1]), null);
});

test("collect orders by creation time, then name, and tolerates a bad or missing sidecar", () => {
	const { dir, img } = folder();
	try {
		img("b", { prompt: "x", created: "2026-12-07T10:00:00Z" });
		img("a", { prompt: "x", created: "2026-12-07T11:00:00Z" });
		img("c", null);
		writeFileSync(join(dir, "c.json"), "{not json");
		writeFileSync(join(dir, "notes.txt"), "ignored");
		mkdirSync(join(dir, "sub"));
		const items = collect(dir);
		assert.deepEqual(items.map((i) => i.name).sort(), ["a.png", "b.png", "c.png"]);
		assert.equal(items.find((i) => i.name === "c.png").side, null);
		assert.deepEqual(items.filter((i) => i.side).map((i) => i.name), ["b.png", "a.png"]);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("buildData groups variants by prompt and keeps relative, encoded image urls", () => {
	const { dir, img } = folder();
	try {
		img("one two", { prompt: "p1", negative_prompt: "n", backend: "mflux", seed: 1, created: "2026-12-07T10:00:00Z" });
		img("three", { prompt: "p2", backend: "comfyui", seed: 2, created: "2026-12-07T10:01:00Z" });
		img("four", { prompt: "p1", negative_prompt: "n", backend: "draw-things", seed: 3, created: "2026-12-07T10:02:00Z" });
		img("bare", null);
		const d = buildData(dir, collect(dir));
		assert.equal(d.prompts.length, 3);
		assert.equal(d.prompts.find((p) => p.t === "p1").n, 2);
		const v = d.v.find((x) => x.f === "one two.png");
		assert.equal(v.url, "one%20two.png");
		assert.equal(d.v.find((x) => x.f === "bare.png").be, "unknown");
		assert.deepEqual(d.v.map((x) => x.id), ["V1", "V2", "V3", "V4"]);
		assert.match(d.key, /^design-ai-review:/);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("imageUrl encodes each path segment", () => {
	assert.equal(imageUrl("a b#1.png"), "a%20b%231.png");
});

test("embed cannot close the script block", () => {
	const out = embed({ prompt: "</script><script>alert(1)</script>", ls: " " });
	assert.ok(!out.includes("</script"));
	assert.ok(!out.includes(" "));
	assert.equal(JSON.parse(out).prompt, "</script><script>alert(1)</script>");
});

test("the page is offline: no http(s) URLs and no external assets", () => {
	const html = render({ dir: "out/", key: "k", made: "now", prompts: [], v: [] });
	assert.ok(html.includes(MARKER));
	assert.ok(!/https?:\/\//.test(html));
	assert.ok(!/<link\b|<script[^>]+src=|@import|url\(/i.test(html));
});

test("build writes review.html next to the images and prints counts", () => {
	const { dir, img } = folder();
	try {
		img("a", { prompt: "p", backend: "mflux", seed: 1 });
		img("b", null);
		const r = build(dir, undefined);
		assert.equal(r.out, join(dir, "review.html"));
		assert.equal(r.count, 2);
		assert.equal(r.withSidecar, 1);
		const html = readFileSync(r.out, "utf8");
		assert.ok(html.includes('"f":"a.png"'));
		assert.ok(html.includes("<title>Review"));
		// A rebuild overwrites its own page.
		assert.doesNotThrow(() => build(dir, undefined));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("build refuses empty folders, foreign files and an --out outside the folder", () => {
	const { dir, img } = folder();
	try {
		assert.throws(() => build(dir, undefined), /no .png/);
		img("a", null);
		writeFileSync(join(dir, "mine.html"), "<p>keep me</p>");
		assert.throws(() => build(dir, join(dir, "mine.html")), /not a review page/);
		assert.equal(readFileSync(join(dir, "mine.html"), "utf8"), "<p>keep me</p>");
		assert.throws(() => build(dir, join(tmpdir(), "elsewhere.html")), /inside the image folder/);
		assert.throws(() => build(dir, join(dir, "x.txt")), /\.html/);
		assert.throws(() => build(join(dir, "nope"), undefined), /not a folder/);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("the page's shell quoting survives apostrophes, $ and spaces", () => {
	const tpl = readFileSync(new URL("./review_template.html", import.meta.url), "utf8");
	const line = tpl.split("\n").find((l) => l.startsWith("const sq = "));
	assert.ok(line, "sq() not found in the template");
	const sq = new Function(`${line}; return sq;`)();
	for (const text of ["it's", "a $HOME `x` \"q\" 'b'", "$&", "plain", "two words", "''"]) {
		const r = spawnSync("sh", ["-c", `printf %s ${sq(text)}`], { encoding: "utf8" });
		assert.equal(r.stdout, text);
	}
});
