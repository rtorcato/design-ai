// Optional share step for mockup-capture: uploads files to any S3-compatible store
// (Cloudflare R2, AWS S3, MinIO...) with a SigV4 PUT. No dependencies, Node built-ins only.
// Configured entirely by env vars; nothing is written to disk. Unconfigured means skipped.
import { createHash, createHmac, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const REQUIRED = ["ENDPOINT", "BUCKET", "PUBLIC_URL", "ACCESS_KEY_ID", "SECRET_ACCESS_KEY"];
const TYPES = { ".png": "image/png", ".gif": "image/gif", ".mp4": "video/mp4" };

/** Returns the share config from env, or null when no MOCKUP_SHARE_* var is set. Throws on a partial config. */
export function shareConfig(env = process.env) {
	const get = (k) => (env[`MOCKUP_SHARE_${k}`] ?? "").trim();
	if (!REQUIRED.concat(["REGION", "PREFIX"]).some(get)) return null;
	const missing = REQUIRED.filter((k) => !get(k));
	if (missing.length) throw new Error(`share config incomplete, missing ${missing.map((k) => `MOCKUP_SHARE_${k}`).join(", ")}`);
	const endpoint = new URL(get("ENDPOINT"));
	const local = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
	if (endpoint.protocol !== "https:" && !(local && endpoint.protocol === "http:")) throw new Error("MOCKUP_SHARE_ENDPOINT must be https (http only for localhost)");
	return {
		endpoint,
		bucket: get("BUCKET"),
		publicUrl: get("PUBLIC_URL").replace(/\/+$/, ""),
		accessKeyId: get("ACCESS_KEY_ID"),
		secretAccessKey: get("SECRET_ACCESS_KEY"),
		region: get("REGION") || "auto",
		// Unguessable folder by default, so links are not enumerable from a sibling file name.
		prefix: get("PREFIX") || randomBytes(6).toString("hex"),
	};
}

const sha256 = (d) => createHash("sha256").update(d).digest("hex");
const hmac = (k, d) => createHmac("sha256", k).update(d).digest();
const enc = (s) => s.split("/").map(encodeURIComponent).join("/");

/** Builds the SigV4 headers for a path-style PUT. Exported for tests. */
export function signPut(cfg, key, body, contentType, now = new Date()) {
	const amz = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
	const day = amz.slice(0, 8);
	const path = `${cfg.endpoint.pathname.replace(/\/+$/, "")}/${encodeURIComponent(cfg.bucket)}/${enc(key)}`;
	const payload = sha256(body);
	const headers = { "content-type": contentType, host: cfg.endpoint.host, "x-amz-content-sha256": payload, "x-amz-date": amz };
	const names = Object.keys(headers).sort();
	const canonical = [
		"PUT",
		path,
		"",
		names.map((n) => `${n}:${headers[n]}\n`).join(""),
		names.join(";"),
		payload,
	].join("\n");
	const scope = `${day}/${cfg.region}/s3/aws4_request`;
	const toSign = ["AWS4-HMAC-SHA256", amz, scope, sha256(canonical)].join("\n");
	let k = hmac(`AWS4${cfg.secretAccessKey}`, day);
	for (const part of [cfg.region, "s3", "aws4_request"]) k = hmac(k, part);
	const signature = createHmac("sha256", k).update(toSign).digest("hex");
	headers.authorization = `AWS4-HMAC-SHA256 Credential=${cfg.accessKeyId}/${scope}, SignedHeaders=${names.join(";")}, Signature=${signature}`;
	return { url: `${cfg.endpoint.origin}${path}`, headers };
}

/**
 * Uploads each file and returns [{ file, url }]. Returns null when sharing is not configured.
 * Never throws: a failed upload is reported on `warn` and skipped, so a capture is never lost.
 */
export async function shareFiles(files, { env = process.env, fetchImpl = fetch, warn = console.error, now } = {}) {
	let cfg;
	try {
		cfg = shareConfig(env);
	} catch (e) {
		warn(`mockup-capture: share skipped, ${e.message}`);
		return null;
	}
	if (!cfg) return null;
	const out = [];
	for (const file of files) {
		try {
			const key = `${cfg.prefix}/${basename(file)}`;
			const type = TYPES[file.slice(file.lastIndexOf(".")).toLowerCase()] ?? "application/octet-stream";
			const body = readFileSync(file);
			const { url, headers } = signPut(cfg, key, body, type, now);
			const res = await fetchImpl(url, { method: "PUT", headers, body });
			if (!res.ok) throw new Error(`upload returned HTTP ${res.status}`);
			out.push({ file, url: `${cfg.publicUrl}/${enc(key)}` });
		} catch (e) {
			// Message only: never echo headers or the signed request.
			warn(`mockup-capture: could not upload ${basename(file)}: ${e.message}`);
		}
	}
	return out;
}
