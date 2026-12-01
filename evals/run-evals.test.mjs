import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { escapeHtml, findBuild, loadBriefs, parseArgs, renderReport } from "./run-evals.mjs";

test("parseArgs", () => {
	assert.equal(parseArgs(["hallmark", "--list"]).list, true);
	assert.equal(parseArgs(["hallmark", "--builds", "d", "--save-reference"]).saveReference, true);
	assert.throws(() => parseArgs([]), /missing/);
	assert.throws(() => parseArgs(["hallmark"]), /--list or --builds/);
	assert.throws(() => parseArgs(["../x", "--list"]), /invalid skill/);
});

test("shipped hallmark briefs load", () => {
	const b = loadBriefs("hallmark");
	assert.ok(b.length >= 1);
	assert.ok(b.every((x) => x.id && x.brief));
	assert.throws(() => loadBriefs("nope"), /no briefs/);
});

test("findBuild finds id.html or id/index.html", () => {
	const d = mkdtempSync(join(tmpdir(), "evals-"));
	writeFileSync(join(d, "b1.html"), "x");
	assert.equal(findBuild(d, "b1"), join(d, "b1.html"));
	assert.equal(findBuild(d, "b2"), null);
});

test("report escapes HTML and marks missing sides", () => {
	assert.equal(escapeHtml(`<a href="x">&</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
	const html = renderReport("s", [{ id: "b1", brief: "<script>", current: "b1.png" }]);
	assert.ok(!html.includes("<script>"));
	assert.ok(html.includes("reference: none"));
});
