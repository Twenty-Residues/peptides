import { test } from "node:test";
import assert from "node:assert/strict";
import { codeKey } from "./synonyms";
import { compareRow } from "./compare";
import { glances } from "./glances";
import { peptides } from "./peptides";
import { published } from "./editorial";
import { buildSearchIndex, peptideSubtitle, scoreEntry } from "./search";

const results = buildSearchIndex().filter(e => e.kind === "peptide");

test("peptide results retain catalog order, original matching text and current tiers", () => {
  assert.deepEqual(results.map(e => e.slug), peptides.map(p => p.slug));
  for (const [i, p] of peptides.entries()) {
    const row = compareRow(p);
    assert.ok(row.state === "current");
    const g = glances.find(g => g.slug === p.slug)!;
    const aliasCodes = (p.aka ?? []).map(codeKey).filter(Boolean);
    assert.deepEqual(results[i], {
      kind: "peptide", title: p.name, slug: p.slug, href: `/peptides/${p.slug}`,
      ...(aliasCodes.length ? { aliasCodes } : {}),
      sub: peptideSubtitle(g), meta: row.floor ? `T${row.floor}` : undefined,
      keywords: [p.name, ...(p.aka ?? []), p.class, p.hook, ...p.tags, p.slug].join(" ").toLowerCase(),
    });
    if (g.searchCue) {
      assert.equal(g.human.basis, "intervention");
      assert.equal(g.trial.state, "unverified");
      assert.equal(results[i].sub, g.searchCue);
    }
  }
});

test("subtitles distinguish human measurements, active comparisons, safety and notices", () => {
  const labels = Object.fromEntries(results.map(e => [e.slug, e.sub]));
  assert.equal(labels.semaglutide, "Human study");
  assert.equal(labels.retatrutide, "Human study");
  assert.equal(labels["mots-c"], "Observational study");
  assert.equal(labels["aod-9604"], "Human safety study");
  assert.equal(labels.selank, "Active comparator");
  assert.equal(labels.dihexa, "Publication history");
  assert.equal(labels["thymosin-alpha-1"], "Publication history");
  assert.equal(labels["bpc-157"], "Trial registered");
  assert.equal(labels["tb-500"], "Trial registered");
  assert.equal(labels.semax, "Study limitations");
  assert.equal(labels.kpv, "Preclinical research");
});

test("comparison search accepts catalog aliases in either order and keeps every query term", () => {
  const comparisons = buildSearchIndex().filter(e => e.kind === "comparison");
  const matches = (query: string) => comparisons
    .filter(e => scoreEntry(e, query.toLowerCase().split(/\s+/)) > 0)
    .map(e => e.href);
  const pair = ["/compare/semaglutide-vs-tirzepatide"];
  assert.deepEqual(matches("Ozempic vs Mounjaro"), pair);
  assert.deepEqual(matches("Zepbound versus semaglutide"), pair);
  assert.deepEqual(matches("LY3437943 vs Zepbound"), ["/compare/tirzepatide-vs-retatrutide"]);
  assert.deepEqual(matches("PT-141 vs MT-II"), ["/compare/bremelanotide-vs-melanotan-ii"]);
  assert.deepEqual(matches("Ozempic vs Mounjaro unrelated"), []);
  assert.deepEqual(matches("Ozempic vs Wegovy"), []);
  assert.deepEqual(matches("semaglutide versus Ozempic"), []);
  // CagriSema includes semaglutide. It is not another name for cagrilintide alone.
  assert.deepEqual(matches("CagriSema vs Saxenda"), []);
});

const index = buildSearchIndex();

test("published records are searchable once each, and drafts never are", () => {
  const hrefs = index.map(e => e.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const s of published.stacks) assert.ok(hrefs.includes(`/stacks/${s.slug}`));
  for (const j of published.jurisdictions) assert.ok(hrefs.includes(`/jurisdictions/${j.slug}`));
  assert.equal(hrefs.filter(h => h.startsWith("/glossary/")).length, published.glossary.length);
  assert.equal(hrefs.filter(h => h.startsWith("/guides/")).length, published.guides.length);
});
