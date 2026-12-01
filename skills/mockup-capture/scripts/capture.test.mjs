import assert from "node:assert/strict";
import { test } from "node:test";
import { parseArgs, toUrl } from "./capture.mjs";

test("parseArgs defaults and flags", () => {
	const o = parseArgs(["page.html", "--name", "home", "--wait", "100"]);
	assert.equal(o.target, "page.html");
	assert.equal(o.name, "home");
	assert.equal(o.wait, 100);
	assert.equal(o.out, "output");
});

test("parseArgs rejects bad input", () => {
	assert.throws(() => parseArgs([]), /missing/);
	assert.throws(() => parseArgs(["a.html", "--bogus"]), /unknown option/);
	assert.throws(() => parseArgs(["a.html", "--name", "../x"]), /--name/);
});

test("toUrl passes URLs through and rejects missing files", () => {
	assert.equal(toUrl("https://example.com/a"), "https://example.com/a");
	assert.throws(() => toUrl("/nonexistent/file.html"), /not found/);
});
