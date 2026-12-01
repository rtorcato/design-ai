#!/usr/bin/env node
// Enforces the skill rules in CLAUDE.md. Node built-ins only.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const SKILLS = join(ROOT, "skills");
const MAX_BYTES = 1024 * 1024;
const BANNED = [/\.safetensors$/i, /\.ckpt$/i, /\.gguf$/i];
const LICENCE = ["LICENSE", "LICENSE.md", "LICENSE.txt", "LICENCE", "LICENCE.md", "LICENCE.txt"];

const errors = [];
const fail = (msg) => errors.push(msg);

function frontmatter(text) {
  const m = text.replace(/^﻿/, "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return out;
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (entry.isFile()) yield p;
  }
}

const dirs = existsSync(SKILLS)
  ? readdirSync(SKILLS, { withFileTypes: true }).filter((d) => d.isDirectory())
  : [];

for (const d of dirs) {
  const dir = join(SKILLS, d.name);
  const rel = `skills/${d.name}`;
  const skillMd = join(dir, "SKILL.md");
  if (!existsSync(skillMd)) {
    fail(`${rel}: missing SKILL.md`);
  } else {
    const fm = frontmatter(readFileSync(skillMd, "utf8"));
    if (!fm) fail(`${rel}/SKILL.md: missing frontmatter`);
    else {
      if (fm.name !== d.name) fail(`${rel}/SKILL.md: frontmatter name "${fm.name ?? ""}" does not match folder "${d.name}"`);
      if (!fm.description) fail(`${rel}/SKILL.md: missing description`);
    }
  }
  const prov = join(dir, "PROVENANCE.txt");
  if (existsSync(prov)) {
    if (!LICENCE.some((f) => existsSync(join(dir, f)))) fail(`${rel}: PROVENANCE.txt present but no licence file`);
    const commit = readFileSync(prov, "utf8").match(/^Commit:\s*(\S+)/im);
    if (!commit || !/^[0-9a-f]{40}$/i.test(commit[1])) fail(`${rel}/PROVENANCE.txt: Commit must be a 40-character hash`);
  }
}

for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file);
  if (BANNED.some((re) => re.test(basename(file)))) fail(`${rel}: model weights must not be committed`);
  else if (statSync(file).size > MAX_BYTES) fail(`${rel}: over ${MAX_BYTES / 1024} KiB`);
}

if (errors.length) {
  console.error(`check-skills: ${errors.length} problem(s)\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-skills: ok (${dirs.length} skill${dirs.length === 1 ? "" : "s"})`);
