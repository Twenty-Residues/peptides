import { test } from "node:test";
import assert from "node:assert/strict";
import { cardData, peptides } from "./peptides";
import { buildSearchIndex, scoreEntry } from "./search";
import { cardMatches, editDistance, searchCards, SYNONYMS, synonymSlugs } from "./synonyms";

const slugs = new Set(peptides.map((p) => p.slug));
const index = buildSearchIndex();
const search = (q: string) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return index
    .map((e) => ({ e, s: scoreEntry(e, words) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.e);
};
const peptideHits = (q: string) =>
  search(q).filter((e) => e.kind === "peptide").map((e) => e.slug);
const catalogHits = (q: string) =>
  peptides.map(cardData).filter((c) => cardMatches(c, q)).map((c) => c.slug);

test("every slug in the synonym map exists in the catalog", () => {
  for (const [key, list] of Object.entries(SYNONYMS)) {
    assert.ok(list.length > 0, `"${key}" maps to nothing`);
    assert.equal(key, key.toLowerCase().trim(), `"${key}" must be lower-case`);
    for (const s of list) assert.ok(slugs.has(s), `"${key}" → unknown slug "${s}"`);
  }
});

test("synonyms match whole words and phrases, not fragments", () => {
  assert.ok(synonymSlugs("fat loss").has("semaglutide"));
  assert.ok(synonymSlugs("Healing").has("bpc-157"));
  assert.equal(synonymSlugs("tanzania").size, 0);
  assert.equal(synonymSlugs("fat").size, 0);
});

test('"fat loss" returns the GLP-1 entries in search and in the catalog', () => {
  const glp1 = peptides.filter((p) => p.tags.includes("GLP-1")).map((p) => p.slug);
  assert.ok(glp1.length >= 4);
  for (const hits of [peptideHits("fat loss"), catalogHits("fat loss")]) {
    for (const s of glp1) assert.ok(hits.includes(s), `${s} missing from ${hits.join(", ")}`);
  }
});

test('"healing" returns bpc-157 in search and in the catalog', () => {
  assert.ok(peptideHits("healing").includes("bpc-157"));
  assert.ok(catalogHits("healing").includes("bpc-157"));
});

test("a synonym hit scores like a tag hit (+2)", () => {
  const bpc = index.find((e) => e.slug === "bpc-157")!;
  assert.equal(scoreEntry(bpc, ["healing"]), 2);
  assert.equal(scoreEntry({ ...bpc, slug: undefined }, ["healing"]), 0);
});

test("a one-letter misspelling of a drug name still finds it", () => {
  assert.equal(editDistance("tirzepatid", "tirzepatide"), 1);
  assert.equal(editDistance("semaglutdie", "semaglutide"), 1, "a swap is one slip");
  assert.equal(editDistance("semaglutide", "liraglutide"), 2, "capped just past the limit");
  assert.equal(peptideHits("tirzepatid")[0], "tirzepatide");
  assert.equal(peptideHits("semeglutide")[0], "semaglutide");
  assert.ok(catalogHits("retatrutid").includes("retatrutide"));
  assert.ok(catalogHits("ozempik").includes("semaglutide"), "brand names count as names");
});

test("typo tolerance is for names and titles only, not keywords or prose", () => {
  // "recovery" is in no title; one edit away ("recovary") must not match via keywords.
  assert.deepEqual(peptideHits("recovary"), []);
  // Short words are never fuzzed.
  assert.deepEqual(peptideHits("kpx"), []);
});

test("the catalog tries typos last and splits a two-name query", () => {
  const cards = peptides.map(cardData);
  const found = (q: string) => searchCards(cards, q).map(c => c.slug);
  assert.deepEqual(found("semiglutide"), ["semaglutide"]);
  assert.deepEqual(found("examorelin"), ["hexarelin"]);
  assert.deepEqual(found("weight loss peptides"), ["semaglutide", "tirzepatide", "retatrutide", "liraglutide", "cagrilintide"]);
  assert.deepEqual(found("ozempic vs mounjaro"), ["semaglutide", "tirzepatide"]);
  assert.deepEqual(found("bpc 157 and tb 500"), ["bpc-157", "tb-500"]);
  assert.deepEqual(found("semaglutide vs zzzz"), []);
});

test("plain queries behave as before", () => {
  assert.equal(peptideHits("reta")[0], "retatrutide");
  assert.deepEqual(peptideHits("zzzz"), []);
  assert.equal(catalogHits("").length, peptides.length);
});

for (const [surface, hits] of [["catalog", catalogHits], ["palette", peptideHits]] as const) {
  test(`${surface} requires each synonym to apply to the same result`, () => {
    assert.deepEqual(hits("fat loss libido"), []);
    assert.deepEqual(hits("libido   FAT loss"), []);
    assert.deepEqual(hits("healing gut"), ["bpc-157"]);
    assert.deepEqual(hits("fat loss sleep").sort(), ["retatrutide", "tirzepatide"]);
  });

  test(`${surface} still checks remaining words after a synonym phrase`, () => {
    assert.deepEqual(hits(" FAT  loss Wegovy "), ["semaglutide"]);
    assert.deepEqual(hits("fat loss tirzepatid"), ["tirzepatide"]);
    assert.deepEqual(hits("fat loss zzzz"), []);
  });
}

test("a word mapped elsewhere can still match literal text on this entry", () => {
  const card = cardData(peptides.find(p => p.slug === "bpc-157")!);
  const entry = index.find(e => e.slug === card.slug)!;
  assert.ok(cardMatches({ ...card, hook: "Sleep" }, "healing sleep"));
  assert.equal(scoreEntry({ ...entry, keywords: "sleep" }, ["healing", "sleep"]), 4);
});

test("catalog and palette match exact compact codes and typographic hyphens", () => {
  for (const [query, slug] of [
    ["BPC157", "bpc-157"], ["BPC‑157", "bpc-157"], ["TB–500", "tb-500"],
    ["GHKCu", "ghk-cu"], ["PT-141", "bremelanotide"], ["pt141", "bremelanotide"],
    ["GHRP2", "ghrp-2"], ["GHRP6", "ghrp-6"], ["KP102", "ghrp-2"],
  ]) {
    assert.deepEqual(catalogHits(query), [slug], query);
    assert.deepEqual(peptideHits(query), [slug], query);
  }
  for (const query of ["BPC158", "BPC15", "GHRP3", "TB500 unrelated"]) {
    assert.deepEqual(catalogHits(query), [], query);
    assert.deepEqual(peptideHits(query), [], query);
  }
});

test("comparison code variants preserve pair identity", () => {
  const pairs = (q: string) => search(q).filter(e => e.kind === "comparison").map(e => e.href);
  assert.deepEqual(pairs("BPC157 vs TB‑500"), ["/compare/bpc-157-vs-tb-500"]);
  assert.deepEqual(pairs("PT141 vs MTII"), ["/compare/bremelanotide-vs-melanotan-ii"]);
  assert.deepEqual(pairs("KP102 vs GHRP-2"), []);
});
