#!/usr/bin/env node
/**
 * Link liveness — fetches unique citations across the catalog, comparisons,
 * news stories and regional records. Network-bound,
 * so it is NOT part of the build; CI runs it on a weekly schedule and on demand.
 *
 *   node scripts/check-links.mjs
 *
 * Exit 1 on a definite dead link (404 / 410 / DNS failure). Publisher
 * bot-walls (403 / 429) and timeouts are reported as warnings, since they
 * say nothing about whether the record exists.
 */
import { pathToFileURL, fileURLToPath } from "node:url";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { glances } = await import(
  pathToFileURL(join(root, "src/lib/glances.ts")).href
);
const { news } = await import(
  pathToFileURL(join(root, "src/lib/news.ts")).href
);
const { peptides } = await import(
  pathToFileURL(join(root, "src/lib/peptides.ts")).href
);
const { reviewedStructure } = await import(
  pathToFileURL(join(root, "src/lib/structures.ts")).href
);
const { molecularRecord, molecularSources } = await import(
  pathToFileURL(join(root, "src/lib/molecular-records.ts")).href
);
// comparisons.ts imports the catalog at runtime, which Node's type stripping
// cannot resolve without extensions; its few literal records are scanned instead.
const comparisonsSrc = readFileSync(
  join(root, "src/lib/comparisons.ts"),
  "utf8",
);

const { receptorSources } = await import(pathToFileURL(join(root, "src/lib/receptor-sources.ts")).href);
const { complexRecords, complexSources } = await import(pathToFileURL(join(root, "src/lib/complex-records.ts")).href);
const hrefs = new Map(); // href -> [slug, ...]
const note = (slug, s) =>
  s && hrefs.set(s.href, [...(hrefs.get(s.href) ?? []), slug]);
for (const record of complexRecords) for (const source of Object.values(complexSources(record))) note("structures/" + record.pdb, source);
for (const [id, source] of Object.entries(receptorSources)) note("receptors/" + id, source);
for (const p of peptides) {
  for (const c of p.claims) note(p.slug, c.source);
  note(p.slug, p.regulatory?.source);
  for (const s of p.safety ?? []) note(p.slug, s.source);
  note(p.slug, p.sequence?.source);
  for (const row of p.contraindications ?? []) if (row.source && typeof row.source !== "string") note(p.slug, row.source);
  for (const source of molecularSources(molecularRecord(p.slug, p.sequence))) note(p.slug, source);
  if (p.sequence) note(p.slug, reviewedStructure(p.slug, p.sequence)?.basedOn.source);
}
// An affected paper may no longer be cited as evidence in the monograph.
for (const g of glances) {
  for (const { affected } of g.notices ?? []) {
    if (!hrefs.get(affected)?.includes(g.slug)) note(g.slug, { href: affected });
  }
}
for (const story of news) {
  for (const source of story.sources) note(`news/${story.slug}`, source);
}
for (const m of comparisonsSrc.matchAll(/href:\s*"([^"]+)"/g))
  note("comparisons", { href: m[1] });

// Editorial records import nothing at runtime but are typed TS, so scan them too.
for (const path of readdirSync(join(root, "src/data"), { recursive: true })) {
  if (!path.endsWith(".ts")) continue;
  for (const m of readFileSync(join(root, "src/data", path), "utf8").matchAll(/"(https:\/\/[^"]+)"/g))
    note("data/" + path, { href: m[1] });
}

const records = JSON.parse(readFileSync(join(root, "data/records.json"), "utf8"));
for (const source of records.sources) note(source.id, { href: source.url });
for (const row of records.jurisdictions) note(row.id, { href: row.citation_url });

const CONCURRENCY = 4;
const TIMEOUT_MS = 20_000;
const UA = "peptides.info link check (+https://peptides.info/about)";

async function probe(href) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    // GET, not HEAD: several of these hosts answer HEAD with 405 or 403.
    const res = await fetch(href, {
      method: "GET",
      redirect: "follow",
      headers: {
        "user-agent": UA,
        accept: "text/html,application/pdf;q=0.9,*/*;q=0.8",
      },
      signal: ctl.signal,
    });
    // Drain cheaply so keep-alive sockets are reused.
    await res.body?.cancel();
    return { status: res.status, final: res.url };
  } catch (e) {
    return {
      error: e.name === "AbortError" ? "timeout" : (e.cause?.code ?? e.message),
    };
  } finally {
    clearTimeout(t);
  }
}

const queue = [...hrefs.keys()];
const dead = [];
const warnings = [];
let ok = 0;

async function worker() {
  while (queue.length) {
    const href = queue.shift();
    const r = await probe(href);
    const who = hrefs.get(href).join(", ");
    if (r.error) {
      (r.error === "ENOTFOUND" ? dead : warnings).push(
        `${href} → ${r.error} (${who})`,
      );
    } else if (r.status === 404 || r.status === 410) {
      dead.push(`${href} → HTTP ${r.status} (${who})`);
    } else if (r.status >= 400) {
      warnings.push(`${href} → HTTP ${r.status} (${who})`);
    } else {
      // Unknown regional status may cite a registry root directly. A record
      // that redirects there or to search has lost its specific destination.
      const final = new URL(r.final);
      const original = new URL(href);
      const record = u => {
        if (u.hostname === "pubmed.ncbi.nlm.nih.gov") return /^\/(\d+)\/?$/.exec(u.pathname)?.[1];
        if (u.hostname === "pmc.ncbi.nlm.nih.gov") return /^\/articles\/(PMC\d+)\/?$/i.exec(u.pathname)?.[1].toUpperCase();
        if (u.hostname === "www.rcsb.org" || u.hostname === "rcsb.org") return /^\/(?:structure|3d-view)\/([a-z0-9]{4})\/?$/i.exec(u.pathname)?.[1].toUpperCase();
      };
      const mismatchedRecord = original.hostname === final.hostname && record(original) && record(final) && record(original) !== record(final);
      if (
        mismatchedRecord || /[?&]term=|\/search\b/.test(r.final) ||
        (final.pathname === "/" && final.href !== new URL(href).href)
      ) {
        dead.push(`${href} → redirected to ${r.final} (${who})`);
      } else {
        ok++;
      }
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

for (const w of warnings) console.warn("  ⚠ " + w);
if (dead.length) {
  console.error("\n✗ Link check: dead citations\n");
  for (const d of dead) console.error("  - " + d);
  console.error(
    `\n${dead.length} dead, ${warnings.length} unverifiable, ${ok} ok of ${hrefs.size}.\n`,
  );
  process.exit(1);
}
console.log(
  `✓ Link check — ${ok} ok, ${warnings.length} unverifiable (blocked or temporarily unavailable), 0 dead of ${hrefs.size} unique records.`,
);
