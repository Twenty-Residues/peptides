import { test } from "node:test";
import assert from "node:assert/strict";
import { codeKey, plainNames, SPELLINGS } from "./synonyms";
import { compareRow } from "./compare";
import { glances } from "./glances";
import { peptides } from "./peptides";
import { published } from "./editorial";
import { buildScientificIndex } from "./scientific-search";
import { buildSearchIndex, peptideSubtitle, scoreEntry, searchIndex } from "./search";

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
      ...(plainNames(p.aka).length ? { names: plainNames(p.aka) } : {}),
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

const index = [...buildSearchIndex(), ...buildScientificIndex()];
const hits = (query: string) => searchIndex(index, query).flatMap(([, list]) => list.map(e => e.href));
const top = (query: string) => hits(query)[0]?.replace("/peptides/", "");

test("the first result is the page a reader means", () => {
  const cases: Record<string, string[]> = {
    // Names, brands and codes, however they are typed
    "bpc-157": ["bpc 157", "BPC157", "bcp 157", "bpc‑157?", "what is bpc 157", "bpc-157 dosage", "bpc 157 side effects", "is bpc-157 safe"],
    "tb-500": ["tb 500", "TB500"],
    "melanotan-ii": ["mt2", "melanotan 2", "MT-II", "melanotan ii"],
    afamelanotide: ["melanotan 1", "mt1", "scenesse"],
    "thymosin-beta-4": ["tb4", "Tβ4", "thymosin beta 4", "dry eye"],
    "thymosin-alpha-1": ["ta1", "thymosin alpha 1", "zadaxin", "hepatitis"],
    bremelanotide: ["pt 141", "pt141", "vyleesi", "erectile dysfunction"],
    semaglutide: ["ozempic", "ozempik", "wegovi", "semaglutdie", "semiglutide", "sema", "weight loss peptides", "glp-1", "glp1", "obesity"],
    tirzepatide: ["mounjaro", "monjaro", "manjaro", "zepbound", "trizepatide", "tirz"],
    cagrilintide: ["cagrisema"], retatrutide: ["reta", "LY3437943"],
    "ss-31": ["elamipretide", "forzinity", "barth syndrome", "heart failure"],
    hexarelin: ["examorelin"], epithalon: ["epitalin", "telomeres"], dsip: ["deltaran", "insomnia"],
    "ghk-cu": ["ghk cu", "copper peptide", "wrinkles", "collagen"], tesamorelin: ["egrifta", "belly fat", "visceral fat"],
    // Everything that is not a peptide
    "/compare/semaglutide-vs-tirzepatide": ["semaglutide vs tirzepatide", "Ozempic vs Zepbound"],
    "/compare/bremelanotide-vs-melanotan-ii": ["mt2 vs pt 141"],
    "/stacks/bpc-157-tb-500": ["wolverine"],
    "/jurisdictions/us-503a": ["us 503a"], "/jurisdictions/us-import-alert-66-80": ["import alert"], "/jurisdictions/ca": ["canada"],
    // Terms, and questions about them
    "/glossary/503a": ["503a", "what is 503a"], "/glossary/peptide": ["what is a peptide", "What are peptides?"],
    "/glossary/half-life": ["half-life", "what's half-life"], "/glossary/glp-1": ["what is glp-1"],
    "/glossary/certificate-of-analysis": ["coa"], "/glossary/trifluoroacetate": ["tfa"],
    "/guides/peptide-vs-protein": ["peptide or protein"], "/guides/evidence-tiers": ["evidence tiers"],
    "/compare": ["compare"], "/news": ["news"], "/retractions": ["retractions"],
  };
  for (const [want, queries] of Object.entries(cases)) for (const q of queries) assert.equal(top(q), want, q);
});

test("molecular identifier crosswalk is discoverable by name and purpose", () => {
  assert.ok(hits("molecular identifiers").includes("/identifiers"));
  assert.ok(hits("PubChem compound crosswalk").includes("/identifiers"));
});

test("a page named by the query is always listed", () => {
  for (const t of published.glossary) assert.ok(hits(t.term).includes(`/glossary/${t.slug}`), t.term);
});

test("any one-letter slip in a peptide or brand name still finds it first", () => {
  for (const p of peptides) for (const name of [p.name, ...plainNames(p.aka)].filter(n => /^[a-z]{6,}$/i.test(n))) {
    const w = name.toLowerCase();
    for (let i = 1; i < w.length; i++) {
      assert.equal(top(w.slice(0, i) + w.slice(i + 1)), p.slug, `${w} without letter ${i}`);
      if (i < w.length - 1) assert.equal(top(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)), p.slug, `${w} swapped at ${i}`);
    }
  }
});

test("a substance the site does not cover is not mistaken for one it does", () => {
  for (const q of ["melatonin", "glutathione", "oxytocin", "nad", "tesofensine", "bpc-158", "ghrp-3", "zzzzzz"])
    assert.deepEqual(hits(q), [], q);
});

test("a respelling leads to a name in the catalog and never to itself", () => {
  const names = new Set(peptides.flatMap(p => [p.name, ...(p.aka ?? [])]).map(n => n.toLowerCase()));
  for (const [from, to] of Object.entries(SPELLINGS)) {
    assert.ok(names.has(to), `${from}: ${to}`);
    assert.notEqual(from, to);
    assert.ok(hits(from).length > 0, from);
  }
});

test("published records are searchable once each, and drafts never are", () => {
  const hrefs = index.map(e => e.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const s of published.stacks) assert.ok(hrefs.includes(`/stacks/${s.slug}`));
  for (const j of published.jurisdictions) assert.ok(hrefs.includes(`/jurisdictions/${j.slug}`));
  assert.equal(hrefs.filter(h => h.startsWith("/glossary/")).length, published.glossary.length);
  assert.equal(hrefs.filter(h => h.startsWith("/guides/")).length, published.guides.length);
});
