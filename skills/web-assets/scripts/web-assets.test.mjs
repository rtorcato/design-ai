import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeAttr, fmtBytes, parseArgs, srcset } from "./web-assets.mjs";

test("parseArgs defaults and flags", () => {
	const o = parseArgs(["a.png", "--widths", "320,640", "--social", "--icons"]);
	assert.deepEqual(o.widths, [320, 640]);
	assert.equal(o.quality, 78);
	assert.ok(o.social && o.icons);
});

test("parseArgs rejects bad input", () => {
	assert.throws(() => parseArgs([]), /missing/);
	assert.throws(() => parseArgs(["a.png", "--widths", "abc"]), /--widths/);
	assert.throws(() => parseArgs(["a.png", "--quality", "0"]), /--quality/);
	assert.throws(() => parseArgs(["a.png", "--x"]), /unknown option/);
});

test("srcset and fmtBytes", () => {
	assert.equal(srcset("hero", [480, 960], "webp"), "hero-480.webp 480w, hero-960.webp 960w");
	assert.equal(fmtBytes(512), "512 B");
	assert.equal(fmtBytes(2048), "2.0 KB");
});

test("escapeAttr neutralises markup in file names", () => {
	assert.equal(escapeAttr(`a"><script>`), "a&quot;&gt;&lt;script&gt;");
});
