#!/usr/bin/env node
// Takes one source image to web-ready assets: responsive AVIF + WebP + fallback at
// several widths with a srcset snippet, an optional 1200x630 social card, and the
// standard favicon / app-icon sizes. Originals are never modified; outputs go under
// --out (default output/web-assets/<name>/). sharp is resolved at run time (cwd,
// global npm root, NODE_PATH), so this repo carries no dependency on it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, delimiter, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `usage: web-assets.mjs <image> [--out dir] [--widths 480,960,1440] [--quality 78] [--social] [--icons]
  Responsive: <name>-<w>.avif, .webp and a .jpg (.png when the source has transparency),
              plus <name>.snippet.html with a <picture> and srcset. Never upscales.
  --social    also <name>-social-1200x630.jpg (cover crop)
  --icons     also favicon-16/32/48.png, apple-touch-icon.png (180), icon-192.png, icon-512.png
  Prints before/after byte sizes. The source file is never modified.`;

export function parseArgs(argv) {
	const o = { widths: [480, 960, 1440], quality: 78, social: false, icons: false };
	const rest = [];
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === "--out") o.out = argv[++i];
		else if (a === "--widths") o.widths = String(argv[++i]).split(",").map(Number);
		else if (a === "--quality") o.quality = Number(argv[++i]);
		else if (a === "--social") o.social = true;
		else if (a === "--icons") o.icons = true;
		else if (a === "-h" || a === "--help") o.help = true;
		else if (a.startsWith("--")) throw new Error(`unknown option ${a}`);
		else rest.push(a);
	}
	o.input = rest[0];
	if (!o.help && !o.input) throw new Error("missing <image>");
	if (o.widths.some((w) => !Number.isInteger(w) || w < 16 || w > 8192)) throw new Error("--widths must be integers from 16 to 8192");
	if (!Number.isInteger(o.quality) || o.quality < 1 || o.quality > 100) throw new Error("--quality must be 1-100");
	return o;
}

export function escapeAttr(s) {
	return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function fmtBytes(n) {
	return n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`;
}

export function srcset(name, widths, ext) {
	return widths.map((w) => `${name}-${w}.${ext} ${w}w`).join(", ");
}

function loadSharp() {
	const roots = [process.cwd()];
	try {
		roots.push(execFileSync("npm", ["root", "-g"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim());
	} catch {}
	for (const p of (process.env.NODE_PATH ?? "").split(delimiter)) if (p) roots.push(p);
	for (const root of roots) {
		try {
			const m = createRequire(join(root, "noop.js"))("sharp");
			return m.default ?? m;
		} catch {}
	}
	throw new Error("sharp not found. Install it where you run this (npm i -D sharp) or globally.");
}

async function main() {
	const o = parseArgs(process.argv.slice(2));
	if (o.help) return console.log(USAGE);
	const input = resolve(o.input);
	if (!existsSync(input)) throw new Error(`file not found: ${o.input}`);
	const name = basename(input, extname(input));
	const out = resolve(o.out ?? join("output", "web-assets", name));
	if (out === dirname(input)) throw new Error("--out must not be the source's own folder (originals stay untouched)");
	mkdirSync(out, { recursive: true });

	const sharp = loadSharp();
	const meta = await sharp(input).metadata();
	const fallbackExt = meta.hasAlpha ? "png" : "jpg";
	const before = statSync(input).size;
	const rows = [];
	const written = [];
	const emit = async (pipeline, file) => {
		await pipeline.toFile(join(out, file));
		const size = statSync(join(out, file)).size;
		written.push([file, size]);
		return size;
	};

	const widths = o.widths.filter((w) => w <= meta.width);
	if (widths.length === 0) widths.push(meta.width);
	const base = () => sharp(input).rotate();
	for (const w of widths) {
		const r = () => base().resize({ width: w, withoutEnlargement: true });
		const avif = await emit(r().avif({ quality: Math.max(1, o.quality - 20) }), `${name}-${w}.avif`);
		const webp = await emit(r().webp({ quality: o.quality }), `${name}-${w}.webp`);
		const fb = await emit(fallbackExt === "png" ? r().png({ compressionLevel: 9 }) : r().jpeg({ quality: o.quality, mozjpeg: true }), `${name}-${w}.${fallbackExt}`);
		rows.push({ w, avif, webp, fb });
	}
	const largest = widths[widths.length - 1];
	const alt = "";
	// File names go into HTML attributes: escape them.
	const en = escapeAttr(name);
	writeFileSync(
		join(out, `${name}.snippet.html`),
		`<picture>
  <source type="image/avif" srcset="${srcset(en, widths, "avif")}" sizes="100vw">
  <source type="image/webp" srcset="${srcset(en, widths, "webp")}" sizes="100vw">
  <img src="${en}-${largest}.${fallbackExt}" srcset="${srcset(en, widths, fallbackExt)}" sizes="100vw" width="${largest}" alt="${alt}" loading="lazy" decoding="async">
</picture>
`,
	);

	if (o.social) await emit(base().resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 85, mozjpeg: true }), `${name}-social-1200x630.jpg`);
	if (o.icons) {
		const sq = (s) => base().resize(s, s, { fit: "cover" }).png({ compressionLevel: 9 });
		for (const [file, s] of [["favicon-16.png", 16], ["favicon-32.png", 32], ["favicon-48.png", 48], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) await emit(sq(s), file);
	}

	console.log(`source ${basename(input)}: ${meta.width}x${meta.height}, ${fmtBytes(before)}`);
	for (const r of rows) {
		console.log(`  ${String(r.w).padStart(5)}w  avif ${fmtBytes(r.avif)}  webp ${fmtBytes(r.webp)}  ${fallbackExt} ${fmtBytes(r.fb)}`);
	}
	const top = rows[rows.length - 1];
	console.log(`largest width: ${fmtBytes(before)} -> avif ${fmtBytes(top.avif)} (${Math.round((1 - top.avif / before) * 100)}% smaller)`);
	console.log(`wrote ${written.length + 1} files to ${out}`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
	main().catch((e) => {
		console.error(`web-assets: ${e.message}`);
		process.exit(1);
	});
}
