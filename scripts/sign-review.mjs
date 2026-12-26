#!/usr/bin/env node
/**
 * Editor sign-off. The site's editor takes responsibility for a content
 * change by stamping `updated` and `reviewed` with today's date and adding a
 * changelog line, so the catalog and review checks pass without a separate
 * review round. Evidence summaries in glances.ts are restamped too, so
 * sign only after re-reading them. It never sets `reviewedBy` (the named medical reviewer).
 *
 *   npm run review:sign -- --note "What changed" bpc-157 kpv   # named entries
 *   npm run review:sign -- --note "What changed" --changed     # entries changed vs origin/main
 *   npm run review:sign -- --note "What changed" --all
 *   add --date 2026-12-21 to stamp a specific date
 */
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "src/lib/peptides.ts");
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const note = opt("--note");
const date = opt("--date") ?? new Date().toISOString().slice(0, 10);
const all = args.includes("--all"), changed = args.includes("--changed");
const slugs = args.filter((a) => !a.startsWith("--"));
if (!note) { console.error("✗ --note is required: say what changed."); process.exit(1); }
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.error("✗ --date must be YYYY-MM-DD"); process.exit(1); }

let src = readFileSync(file, "utf8");
// Entry blocks start at `slug: "..."` and run to the next one.
const starts = [...src.matchAll(/^\s{4}slug: "([^"]+)"/gm)].map((m) => ({ slug: m[1], at: m.index }));
const block = (i) => [starts[i].at, i + 1 < starts.length ? starts[i + 1].at : src.length];

let targets;
if (all) targets = starts.map((s) => s.slug);
else if (changed) {
  const base = execSync("git show origin/main:src/lib/peptides.ts", { cwd: root, encoding: "utf8" });
  const baseBlocks = new Map();
  const bs = [...base.matchAll(/^\s{4}slug: "([^"]+)"/gm)];
  bs.forEach((m, i) => baseBlocks.set(m[1], base.slice(m.index, bs[i + 1]?.index ?? base.length)));
  targets = starts.filter((s, i) => baseBlocks.get(s.slug) !== src.slice(...block(i))).map((s) => s.slug);
} else targets = slugs;
const known = new Set(starts.map((s) => s.slug));
for (const t of targets) if (!known.has(t)) { console.error(`✗ unknown slug: ${t}`); process.exit(1); }
if (!targets.length) { console.log("Nothing to sign."); process.exit(0); }

const esc = JSON.stringify(note);
// Work from the last entry back so earlier offsets stay valid.
for (let i = starts.length - 1; i >= 0; i--) {
  if (!targets.includes(starts[i].slug)) continue;
  const [a, b] = block(i);
  let body = src.slice(a, b);
  body = body.replace(/^(\s{4})updated: [^,\n]+,/m, `$1updated: "${date}",`).replace(/^(\s{4})reviewed: [^,\n]+,/m, `$1reviewed: "${date}",`);
  const entry = `{ date: "${date}", note: ${esc} }`;
  const c = body.search(/^\s{4}changelog: \[/m);
  if (c < 0) body = body.replace(/^(\s{4})reviewed: [^\n]+\n/m, (m, sp) => `${m}${sp}changelog: [${entry}],\n`);
  else {
    let k = body.indexOf("[", c), depth = 0;
    for (; k < body.length; k++) { if (body[k] === "[") depth++; else if (body[k] === "]" && --depth === 0) break; }
    const before = body.slice(0, k).replace(/\s*$/, "");
    const indent = body.slice(c).match(/^\s*/)[0];
    body = `${before}${before.endsWith(",") || before.endsWith("[") ? "" : ","}\n${indent}  ${entry},\n${indent}${body.slice(k)}`;
  }
  src = src.slice(0, a) + body + src.slice(b);
}
writeFileSync(file, src);

// Evidence summaries (glances) carry the review date they were checked
// against; signing an entry re-confirms its summary too.
const gfile = join(root, "src/lib/glances.ts");
let g = readFileSync(gfile, "utf8");
g = g.replace(/(slug: "([^"]+)",\s*\n(?:\s*searchCue: "[^"]*",\s*\n)?\s*reviewedWith: )"[^"]+"/g, (m, head, slug) => (targets.includes(slug) ? `${head}"${date}"` : m));
writeFileSync(gfile, g);
console.log(`✓ Signed ${targets.length} entr${targets.length === 1 ? "y" : "ies"} on ${date}: ${targets.join(", ")}`);
