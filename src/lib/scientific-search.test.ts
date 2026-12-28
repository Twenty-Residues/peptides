import assert from "node:assert/strict";
import { test } from "node:test";
import { buildScientificIndex } from "./scientific-search";
import { decodeScientificIndex } from "./scientific-search-client";
import { buildSearchIndex, searchIndex } from "./search";
import { claimRows } from "./dataset";
import { receptorRows } from "./receptor-intelligence";
import { complexRows } from "./structural-pharmacology";
import { GET } from "../app/data/scientific-search.json/route";
import { packSearchIndex, unpackSearchIndex } from "./search-transport";

const scientific = buildScientificIndex();
const core = buildSearchIndex();
const all = [...core, ...scientific];
const hits = (q: string) => searchIndex(all, q).flatMap(([, entries]) => entries.map(e => e.href));

test("identifier lookup reaches every deposited structure, receptor identity and registered claim", () => {
  for (const t of receptorRows()) {
    const href = "/receptors/" + t.slug;
    assert.equal(hits(t.symbol)[0], href, t.symbol);
    for (const q of [t.accession, "UniProt: " + t.accession, t.identity.href]) assert.deepEqual(hits(q), [href], q);
  }
  for (const r of complexRows()) {
    const href = "/structures#" + r.pdb.toLowerCase();
    for (const q of [r.pdb, "PDB " + r.pdb.toLowerCase(), r.sources.pdb.href, r.map, "EMDB: " + r.map.slice(4), r.sources.map.href]) {
      assert.deepEqual(hits(q), [href], q);
    }
  }
  for (const row of claimRows()) {
    const href = new URL(row.claim_url).pathname + new URL(row.claim_url).hash;
    for (const q of [row.claim_id, "claim: " + row.claim_id, "#claim-" + row.claim_id, row.claim_url]) assert.deepEqual(hits(q), [href], q);
    const result = scientific.find(e => e.href === href)!;
    assert.equal(result.meta, row.superseded_by_url ? "Superseded" : "r" + row.revision);
    assert.equal(result.keywords, "");
  }
});

test("shared citations return distinct exact records, never guessed matches", () => {
  for (const id of new Set(scientific.flatMap(e => e.identifiers ?? []).filter(i => i.startsWith("pmid:") || i.startsWith("pmcid:")))) {
    const want = scientific.filter(e => e.identifiers?.includes(id)).map(e => e.href);
    assert.ok(want.length <= 12, "shared source exceeds the palette limit: " + id);
    assert.deepEqual(new Set(hits(id)), new Set(want), id);
    assert.deepEqual(new Set(hits(id.split(":")[1])), new Set(want), id);
  }
  assert.deepEqual(hits("PMID:35333651"), ["/structures#7rgp", "/structures#7rbt"]);
  for (const q of ["PDB 7KIX", "UniProt P00000", "PMID:999999999", "semaglutide-c999", "PMID:7KI0", "https://peptides.info/peptides/kpv#claim-semaglutide-c001", "EMD-999999", "P99999"]) assert.deepEqual(hits(q), [], q);
});

test("scientific discovery adds mechanism and family navigation without changing established query intent", () => {
  assert.deepEqual(hits("GLP-1R"), ["/receptors/glp1r"]);
  assert.equal(hits("ghrelin receptor")[0], "/receptors/ghsr");
  assert.ok(hits("ghrelin receptor").includes("/glossary/ghrelin-receptor"));
  assert.equal(hits("what is ghrelin receptor")[0], "/glossary/ghrelin-receptor");
  assert.ok(hits("retatrutide gcgr").includes("/structures#8yw5"));
  assert.ok(hits("retatrutide gcgr").includes("/receptors/gcgr#retatrutide"));
  for (const q of ["ozempic", "reta", "tymosin", "glp-1", "what is glp-1", "PT-141", "bcp 157", "Ozempic vs Zepbound", "bpc-158", "melatonin", "ghrp-3"]) {
    assert.equal(hits(q)[0], searchIndex(core, q).flatMap(([, es]) => es)[0]?.href, q);
  }
  assert.ok(!hits("retatrutide").some(h => h.includes("#claim-")));
});

test("on-demand index is validated, separate from initial page props and within its byte budget", async () => {
  const response = await GET().json();
  assert.deepEqual(decodeScientificIndex(response), scientific);
  assert.equal(scientific.length, claimRows().length + complexRows().length + receptorRows().reduce((n, r) => n + 1 + r.ligands.length, 0));
  assert.equal(new Set(all.map(e => e.href)).size, all.length);
  assert.ok(Buffer.byteLength(JSON.stringify(response)) <= 100_000);
  assert.ok(core.every(e => !e.identifiers));
  assert.deepEqual(unpackSearchIndex(JSON.parse(JSON.stringify(packSearchIndex(all)))), JSON.parse(JSON.stringify(all)));
  assert.throws(() => decodeScientificIndex({schema: 2, entries: scientific}), /Unsupported/);
  assert.throws(() => decodeScientificIndex({schema: 1, entries: [{...scientific[0], href: "//example.org"}]}), /Invalid/);
  assert.throws(() => decodeScientificIndex({schema: 1, entries: [scientific[0], scientific[0]]}), /Invalid/);
});

test("lazy request coalesces concurrent loads, retries failures and never sends a search query", async () => {
  const { loadScientificIndex, SCIENTIFIC_INDEX_URL } = await import("./scientific-search-client");
  const original = globalThis.fetch;
  const requested: string[] = [];
  try {
    globalThis.fetch = async (url) => {
      requested.push(String(url));
      return requested.length === 1 ? new Response(null, { status: 503 }) : GET();
    };
    const first = loadScientificIndex();
    assert.equal(first, loadScientificIndex());
    await assert.rejects(first, /unavailable/);
    const second = loadScientificIndex();
    assert.equal(second, loadScientificIndex());
    assert.deepEqual(await second, scientific);
    assert.deepEqual(await loadScientificIndex(), scientific);
    assert.deepEqual(requested, [SCIENTIFIC_INDEX_URL, SCIENTIFIC_INDEX_URL]);
  } finally { globalThis.fetch = original; }
});
