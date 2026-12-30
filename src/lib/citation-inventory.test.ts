import { test } from "node:test";
import assert from "node:assert/strict";
import { citationInventory } from "./citation-inventory";
import { claimRows } from "./dataset";
import { published } from "./editorial";
import { complexRows } from "./structural-pharmacology";
import { receptorRows } from "./receptor-intelligence";

test("citation inventory is deterministic, deduplicated and includes every current registered claim", () => {
  const inventory = citationInventory();
  const byUrl = new Map(inventory.sources.map(s => [s.url, s]));
  assert.deepEqual(inventory, citationInventory());
  assert.equal(byUrl.size, inventory.sources.length);
  assert.equal(new Set(inventory.sources.map(s => s.source_id)).size, inventory.sources.length);
  assert.deepEqual(inventory.uncited_claims, []);
  for (const c of claimRows()) {
    const context = byUrl.get(c.source_url)?.contexts.find(row => row.claim_id === c.claim_id);
    assert.ok(context, c.claim_id);
    assert.equal(context.revision, c.revision);
    assert.equal(context.superseded, c.superseded_by_url !== null);
    assert.equal(context.tier, c.tier);
    assert.equal("https://peptides.info" + context.path, c.claim_url);
  }
});

test("all published notices, receptor observations and reviewed structural revisions are traceable", () => {
  const inventory = citationInventory();
  const urls = new Set(inventory.sources.map(s => s.url));
  assert.equal(inventory.known_notices.length, published.register.length);
  for (const row of inventory.known_notices) {
    assert.ok(urls.has(row.affected));
    assert.ok(row.notices.every(url => urls.has(url)));
  }
  for (const record of receptorRows()) {
    assert.ok(urls.has(record.identity.href));
    assert.ok(record.ligands.every(l => urls.has(l.source_record.href)));
  }
  assert.equal(inventory.structures.length, complexRows().length);
  for (const complex of complexRows()) {
    assert.ok(inventory.structures.some(s => s.pdb === complex.pdb && s.revision === complex.revision));
    assert.ok(Object.values(complex.sources).every(s => urls.has(s.href)));
  }
});

test("reviewed diagram citations resolve to their underlying PMC record without losing the cited figure", () => {
  const row = citationInventory().sources.find(s => s.url === "https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/#Fig1");
  assert.equal(row?.identifier, "pmcid:pmc11255275");
  assert.ok(row?.contexts.some(c => c.role === "structure diagram" && c.path === "/peptides/retatrutide"));
});
