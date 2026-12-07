#!/usr/bin/env node
// Build a local review page for one folder of generated images: a contact sheet of
// every variant (read from the <name>.json sidecars) plus a copy-back instruction.
// One self-contained HTML file, no network, opens from file://. Node 22+, built-ins only.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "review_template.html");
const MARKER = "<!-- design-ai review page -->";
const IMAGE = /\.(png|jpe?g|webp)$/i;
const USAGE = `usage: review.mjs <image-folder> [--out review.html] [--open]
  Reads every image in <image-folder> (not subfolders) and its <name>.json sidecar, and writes
  one offline HTML review page (default: <image-folder>/review.html). Prints the path.
  --open   open the page in the default browser afterwards.`;

export function parseArgs(argv) {
	const o = { open: false };
	const rest = [];
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === "--open") o.open = true;
		else if (a === "--out") {
			if (i + 1 >= argv.length) throw new Error("--out needs a value");
			o.out = argv[++i];
		} else if (a === "-h" || a === "--help") o.help = true;
		else if (a.startsWith("--")) throw new Error(`unknown option ${a}`);
		else rest.push(a);
	}
	o.dir = rest[0];
	if (!o.help && !o.dir) throw new Error("missing <image-folder>");
	if (rest.length > 1) throw new Error("only one <image-folder> is allowed");
	return o;
}

const str = (v) => (typeof v === "string" ? v : undefined);
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

// Keep only the fields the page knows, with the right types, whatever the sidecar held.
export function cleanSidecar(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const size = raw.size && typeof raw.size === "object" ? raw.size : null;
	const w = num(size?.width);
	const h = num(size?.height);
	return {
		prompt: str(raw.prompt),
		negative: str(raw.negative_prompt),
		backend: str(raw.backend),
		model: str(raw.model),
		seed: num(raw.seed),
		steps: num(raw.steps),
		size: w && h ? `${w}x${h}` : undefined,
		workflow: str(raw.workflow),
		command: str(raw.command),
		seconds: num(raw.seconds),
		created: str(raw.created),
	};
}

function readSidecar(image) {
	const file = image.replace(/\.[^./\\]+$/, ".json");
	try {
		return cleanSidecar(JSON.parse(readFileSync(file, "utf8")));
	} catch {
		return null;
	}
}

export function imageUrl(name) {
	return name.split("/").map(encodeURIComponent).join("/");
}

// The folder's variants, sorted by creation time (sidecar) then file name.
export function collect(dir) {
	const root = resolve(dir);
	if (!existsSync(root) || !statSync(root).isDirectory()) throw new Error(`${dir} is not a folder`);
	const names = readdirSync(root, { withFileTypes: true })
		.filter((d) => d.isFile() && IMAGE.test(d.name))
		.map((d) => d.name);
	const items = names.map((name) => ({ name, side: readSidecar(join(root, name)), mtime: statSync(join(root, name)).mtimeMs }));
	items.sort((a, b) => {
		const ta = a.side?.created ? Date.parse(a.side.created) : a.mtime;
		const tb = b.side?.created ? Date.parse(b.side.created) : b.mtime;
		return (ta || 0) - (tb || 0) || a.name.localeCompare(b.name, undefined, { numeric: true });
	});
	return items;
}

// What the page gets: plain data, nothing derived from outside the sidecars and file names.
export function buildData(dir, items, now = new Date()) {
	const root = resolve(dir);
	const rel = relative(process.cwd(), root);
	const shown = rel === "" ? "." : rel.startsWith("..") || isAbsolute(rel) ? root : rel;
	const prompts = [];
	const v = items.map((it, i) => {
		const s = it.side;
		const text = s?.prompt ?? "";
		const neg = s?.negative ?? "";
		let p = prompts.find((x) => x.t === text && x.neg === neg);
		if (!p) prompts.push((p = { id: `p${prompts.length + 1}`, t: text, neg, n: 0 }));
		p.n++;
		return {
			id: `V${i + 1}`,
			f: it.name,
			url: imageUrl(it.name),
			be: s?.backend ?? "unknown",
			model: s?.model ?? null,
			seed: s?.seed ?? null,
			steps: s?.steps ?? null,
			size: s?.size ?? null,
			t: s?.seconds ?? null,
			p: p.id,
			wf: s?.workflow ?? null,
			cmd: s?.command ?? null,
			created: s?.created ?? null,
			side: Boolean(s),
			sideName: it.name.replace(/\.[^./\\]+$/, ".json"),
		};
	});
	return {
		dir: shown.endsWith("/") ? shown : `${shown}/`,
		key: `design-ai-review:${root}`,
		made: now.toISOString().slice(0, 16).replace("T", " "),
		prompts,
		v,
	};
}

// JSON that is safe inside a <script> block.
export function embed(data) {
	return JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function render(data) {
	const tpl = readFileSync(TEMPLATE, "utf8");
	if (!tpl.includes("/*__DATA__*/null")) throw new Error("review_template.html lost its data placeholder");
	const title = `Review · ${data.dir} · design-ai`.replace(/[<>&"]/g, "");
	return tpl.replace("<!--__TITLE__-->", () => title).replace("/*__DATA__*/null", () => embed(data));
}

// Refuse to overwrite a file that isn't a review page this script wrote.
function checkOut(out) {
	if (!existsSync(out)) return;
	if (!readFileSync(out, "utf8").includes(MARKER)) throw new Error(`${out} exists and is not a review page; choose another --out`);
}

export function openFile(file) {
	const [cmd, args] =
		process.platform === "darwin" ? ["open", [file]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", file]] : ["xdg-open", [file]];
	const r = spawnSync(cmd, args, { stdio: "ignore" });
	return r.status === 0;
}

export function build(dir, outArg, { open = false } = {}) {
	const items = collect(dir);
	if (items.length === 0) throw new Error(`${dir}: no .png, .jpg or .webp images to review`);
	const out = resolve(outArg ?? join(dir, "review.html"));
	if (extname(out).toLowerCase() !== ".html") throw new Error("--out must end in .html");
	// Image links are relative to the page, so it has to sit in the image folder.
	if (realpathSync(dirname(out)) !== realpathSync(resolve(dir))) throw new Error("--out must be inside the image folder");
	checkOut(out);
	writeFileSync(out, render(buildData(dir, items)));
	if (open && !openFile(out)) console.error(`could not open ${out}; open it by hand`);
	return { out, count: items.length, withSidecar: items.filter((i) => i.side).length };
}

function main() {
	const o = parseArgs(process.argv.slice(2));
	if (o.help) return console.log(USAGE);
	const r = build(o.dir, o.out, { open: o.open });
	if (r.withSidecar < r.count) console.error(`${r.count - r.withSidecar} of ${r.count} images have no <name>.json sidecar; they show without a prompt or seed`);
	console.log(r.out);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main();
	} catch (err) {
		console.error(err.message);
		process.exit(1);
	}
}

export { MARKER };
