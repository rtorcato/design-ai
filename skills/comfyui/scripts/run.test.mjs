import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./run.mjs", import.meta.url));

test("server-returned filenames cannot escape --out", async () => {
	const server = createServer((req, res) => {
		res.setHeader("content-type", "application/json");
		if (req.url === "/prompt") return res.end(JSON.stringify({ prompt_id: "abcdef12-0000" }));
		if (req.url.startsWith("/history/")) {
			return res.end(
				JSON.stringify({
					"abcdef12-0000": {
						outputs: { 9: { images: [{ filename: "../x.png", subfolder: "", type: "output" }] } },
					},
				}),
			);
		}
		res.end("png-bytes");
	});
	await new Promise((r) => server.listen(0, "127.0.0.1", r));
	const dir = await mkdtemp(join(tmpdir(), "comfy-"));
	const out = join(dir, "sub", "out");
	await writeFile(join(dir, "wf.json"), "{}");
	const stdout = await new Promise((resolve, reject) =>
		execFile(
			process.execPath,
			[script, join(dir, "wf.json"), "--out", out],
			{ env: { ...process.env, COMFYUI_URL: `http://127.0.0.1:${server.address().port}` } },
			(err, so) => (err ? reject(err) : resolve(so)),
		),
	);
	server.close();
	assert.deepEqual(await readdir(out), ["abcdef12-x.png"]);
	assert.equal(existsSync(join(dir, "sub", "abcdef12-..", "x.png")), false);
	assert.ok(stdout.trim().startsWith(out));
});
