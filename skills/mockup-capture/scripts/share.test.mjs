import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { shareConfig, shareFiles, signPut } from "./share.mjs";

const env = {
	MOCKUP_SHARE_ENDPOINT: "https://acct.example.com",
	MOCKUP_SHARE_BUCKET: "previews",
	MOCKUP_SHARE_PUBLIC_URL: "https://cdn.example.com/",
	MOCKUP_SHARE_ACCESS_KEY_ID: "AKIDEXAMPLE",
	MOCKUP_SHARE_SECRET_ACCESS_KEY: "secret-value",
	MOCKUP_SHARE_PREFIX: "abc",
};
const file = () => {
	const f = join(mkdtempSync(join(tmpdir(), "share-")), "page-phone.png");
	writeFileSync(f, "png-bytes");
	return f;
};

test("no config: skipped without calling the network", async () => {
	let called = false;
	const r = await shareFiles([file()], { env: {}, fetchImpl: () => (called = true) });
	assert.equal(r, null);
	assert.equal(called, false);
});

test("partial or insecure config is reported and skipped, never thrown", async () => {
	const warns = [];
	const partial = { MOCKUP_SHARE_BUCKET: "x" };
	assert.equal(await shareFiles([file()], { env: partial, warn: (m) => warns.push(m) }), null);
	assert.match(warns[0], /MOCKUP_SHARE_ENDPOINT/);
	assert.throws(() => shareConfig({ ...env, MOCKUP_SHARE_ENDPOINT: "http://acct.example.com" }), /https/);
	assert.ok(shareConfig({ ...env, MOCKUP_SHARE_ENDPOINT: "http://localhost:9000" }));
});

test("uploads with a signed PUT and prints the public URL", async () => {
	const calls = [];
	const fetchImpl = async (url, init) => (calls.push({ url, init }), { ok: true, status: 200 });
	const r = await shareFiles([file()], { env, fetchImpl, now: new Date("2026-01-02T03:04:05Z") });
	assert.equal(r[0].url, "https://cdn.example.com/abc/page-phone.png");
	assert.equal(calls[0].url, "https://acct.example.com/previews/abc/page-phone.png");
	assert.equal(calls[0].init.method, "PUT");
	const h = calls[0].init.headers;
	assert.equal(h["content-type"], "image/png");
	assert.equal(h["x-amz-date"], "20260102T030405Z");
	assert.match(h.authorization, /^AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE\/20260102\/auto\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/);
	assert.ok(!JSON.stringify(h).includes("secret-value"));
});

test("signing is deterministic for a fixed time", () => {
	const cfg = shareConfig(env);
	const now = new Date("2026-01-02T03:04:05Z");
	const a = signPut(cfg, "abc/a.png", Buffer.from("x"), "image/png", now);
	const b = signPut(cfg, "abc/a.png", Buffer.from("x"), "image/png", now);
	assert.equal(a.headers.authorization, b.headers.authorization);
});

test("a failed upload warns without the secret and does not throw", async () => {
	const warns = [];
	const r = await shareFiles([file()], { env, fetchImpl: async () => ({ ok: false, status: 403 }), warn: (m) => warns.push(m) });
	assert.deepEqual(r, []);
	assert.match(warns[0], /HTTP 403/);
	assert.ok(!warns[0].includes("secret-value"));
});

test("a thrown network error is contained", async () => {
	const r = await shareFiles([file()], { env, fetchImpl: async () => { throw new Error("boom"); }, warn: () => {} });
	assert.deepEqual(r, []);
});
