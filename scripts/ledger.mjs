#!/usr/bin/env node
/**
 * Work ledger: re-ranks docs/audit/ledger.json from repo state and prints the
 * session tables.
 *
 *   node scripts/ledger.mjs            # print
 *   node scripts/ledger.mjs --write    # also rewrite the ledger
 *
 * Every "[CITATION NEEDED: …]" marker in a content record becomes a `citation`
 * unit in the next wave. A unit leaves the ledger when its marker does.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "docs/audit/ledger.json");
const units = JSON.parse(readFileSync(file, "utf8")).filter((u) => u.kind !== "citation");
const STATES = ["todo", "wip", "done", "blocked"];

const ids = new Set(units.map((u) => u.id));
if (ids.size !== units.length) throw new Error("duplicate ledger id");
for (const u of units) {
  if (!STATES.includes(u.state)) throw new Error(`${u.id}: unknown state ${u.state}`);
  for (const id of u.blocked_by) if (!ids.has(id)) throw new Error(`${u.id}: unknown blocker ${id}`);
  if (u.state === "done" && !existsSync(join(root, u.path))) throw new Error(`${u.id}: done, but ${u.path} is missing`);
}

// Content records only. Types, tests and docs mention the marker without leaving a hole.
const content = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src/data", "src/lib/peptides.ts"], { cwd: root, encoding: "utf8" })
  .split("\n").filter(Boolean);
const markers = [];
for (const path of content) {
  for (const [, what] of readFileSync(join(root, path), "utf8").matchAll(/"\[CITATION NEEDED: ([^\]"]+)\]"/g)) markers.push({ path, what });
}
const next = 1 + Math.max(0, ...units.filter((u) => u.state === "done").map((u) => u.wave));
const seen = new Map();
for (const { path, what } of markers) {
  const n = (seen.get(path) ?? 0) + 1;
  seen.set(path, n);
  units.push({
    id: `citation-${path.replace(/^src\/(data|lib)\//, "").replace(/\.ts$/, "").replace(/\//g, "-")}-${n}`,
    wave: next, kind: "citation", path, leverage: 5, blocked_by: [], state: "todo", note: what,
  });
}

// New holes first within a rank, then the seed order.
units.sort((a, b) => b.leverage - a.leverage || a.wave - b.wave || (b.kind === "citation") - (a.kind === "citation"));
if (process.argv.includes("--write")) {
  writeFileSync(file, "[\n" + units.map((u) => "  " + JSON.stringify(u)).join(",\n") + "\n]\n");
}

console.log("| Wave | done | wip | blocked | todo |\n|---|---|---|---|---|");
for (const wave of [...new Set(units.map((u) => u.wave))].sort((a, b) => a - b)) {
  const count = (s) => units.filter((u) => u.wave === wave && u.state === s).length;
  console.log(`| W${wave} | ${count("done")} | ${count("wip")} | ${count("blocked")} | ${count("todo")} |`);
}
console.log("\nBlocked:");
for (const u of units.filter((u) => u.state === "blocked")) console.log(`- ${u.id}: ${u.error ?? u.note}`);
console.log(`\nCitation markers: ${markers.length}`);
for (const [path, n] of seen) console.log(`- ${path}: ${n}`);
