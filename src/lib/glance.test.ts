import assert from "node:assert/strict";
import { test } from "node:test";
import { parseData } from "../../data/schema";
import records from "../../data/records.json";
import { researchSnapshot } from "../components/ResearchSnapshot";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides, snapshot } from "./peptides";
import { checkGlances, resolveGlance } from "./resolve-glance";

const { jurisdictions } = parseData(records, "records");
const record = (slug: string) => glances.find(g => g.slug === slug)!;
const render = (slug: string, region = "US", overdue = false) => {
  const p = getPeptide(slug)!;
  const entry = jurisdictions.find(r => r.compound_id === slug && r.region === region)!;
  const label = entry.status === "prescription" ? "Prescription" : "Unknown";
  return researchSnapshot(p, entry, label, snapshot(p).floor, overdue);
};

test("every monograph has one complete, source-linked summary and a scoped tier", () => {
  checkGlances(peptides);
  assert.throws(() => checkGlances(peptides, glances.slice(1)), /Missing evidence summary/);
  for (const p of peptides) {
    const { html, headerTier } = render(p.slug);
    assert.equal(headerTier, null);
    assert.match(html, /Evidence at a glance/);
    assert.doesNotMatch(html, /Claims with human data/);
    assert.equal(html.match(/<dt /g)?.length, 6);
    const refs = monographReferences(p);
    const links = [...html.matchAll(/href="#ref-(\d+)"/g)];
    assert.ok(links.length >= 5, p.slug);
    for (const [, n] of links) assert.ok(refs[Number(n) - 1], p.slug + " source " + n);
    assert.doesNotMatch(html, /<script|onclick|reviewedWith|sourceId/);
    assert.match(html, /Strongest claim/);
    assert.match(html, /<details/);
    assert.match(html, /Editorial review/);
    assert.equal(html.includes("Review overdue"), false);
    assert.ok(render(p.slug, "US", true).html.includes("Review overdue"));
    for (const id of ["evidence", "safety", "regulatory", "references"]) {
      assert.ok(html.includes('href="#' + id + '"'));
    }
  }
});

test("selected prescription status and scoped US statements stay independent of tier", () => {
  for (const region of ["US", "UK", "EU", "AU", "CA"]) {
    const ret = render("retatrutide", region).html;
    assert.ok(ret.includes(region + " prescription status unverified"));
    assert.equal(ret.includes("The FDA reports"), region === "US");
    assert.equal(render("bremelanotide", region).html.includes("FDA indication excludes sexual performance"), region === "US");
  }
  assert.match(render("semaglutide", "CA").html, /CA prescription.*Ozempic/);
  assert.match(render("bremelanotide").html, /satisfying sexual events did not differ/);
});

test("summary citations track reference order and collapse repeated label passages", () => {
  const p = getPeptide("semaglutide")!;
  const reordered = { ...p, claims: [...p.claims].reverse() };
  for (const entry of [p, reordered]) {
    const refs = monographReferences(entry);
    const { reproduction, trial } = resolveGlance(entry, record(p.slug));
    assert.equal(reproduction.citations.length, 1);
    assert.match(refs[reproduction.citations[0] - 1].label, /Wegovy/);
    assert.match(refs[trial.citations[0] - 1].href, /37952131/);
  }
});

test("MOTS-MET registration cannot substitute for a human treatment result", () => {
  const p = getPeptide("mots-c")!;
  const g = record(p.slug);
  assert.equal(g.human.basis, "observational");
  const { trial } = g;
  assert.ok(trial.state === "registered");
  assert.match(g.trial.text, /no posted results/);
  assert.throws(() => resolveGlance(p, { ...g, trial: { ...trial, registryId: "NCT03998514" } }), /registration/);
  assert.throws(() => resolveGlance(p, { ...g, trial: { ...trial, state: "reported" } }), /human result/);
});

test("Dihexa associates each notice with its own paper and excludes retracted support", () => {
  const p = getPeptide("dihexa")!;
  const g = record(p.slug);
  const [concern, retraction] = g.notices!;
  assert.match(concern.affected, /23055539/);
  assert.match(retraction.affected, /25187433/);
  const refs = monographReferences(p);
  const notices = resolveGlance(p, g).notices;
  assert.match(refs[notices[0].citations[0] - 1].href, /34551989/);
  assert.match(refs[notices[1].citations[0] - 1].href, /40312093/);
  assert.throws(() => resolveGlance(p, { ...g, notices: [{ ...retraction, affected: concern.affected }] }), /retracted/);
});

test("duplicate, stale, ambiguous, missing and superseded records fail validation", () => {
  const p = getPeptide("semaglutide")!;
  const g = record(p.slug);
  const supersededBy = { href: "/news/update", note: "Updated" };
  assert.throws(() => checkGlances(peptides, [g, g]), /duplicate/);
  assert.throws(() => resolveGlance(p, { ...g, reviewedWith: "2025-01-01" }), /review date/);
  assert.throws(() => resolveGlance({ ...p, supersededBy }, g), /superseded/);
  assert.throws(() => resolveGlance({ ...p, claims: [...p.claims, p.claims[0]] }, g), /ambiguous/);
  assert.throws(() => resolveGlance({ ...p, safety: [] }, g), /missing/);
  const claims = p.claims.map((c, i) => i === 1 ? { ...c, supersededBy } : c);
  assert.throws(() => resolveGlance({ ...p, claims }, g), /missing/);
});

test("the original snapshot remains available if a summary is missing at request time", () => {
  const p = { ...getPeptide("kpv")!, slug: "missing-summary" };
  const entry = jurisdictions.find(r => r.compound_id === "kpv" && r.region === "US")!;
  const { html, headerTier } = researchSnapshot(p, entry, "Unknown", snapshot(p).floor, false);
  assert.equal(headerTier, 3);
  assert.equal(html.match(/<dt /g)?.length, 4);
  assert.match(html, /Claims with human data/);
  assert.doesNotMatch(html, /Evidence at a glance/);
});

test("a safety study or a human comparison can coexist with zero human-tier claims", () => {
  for (const slug of ["aod-9604", "selank", "semax"]) {
    assert.equal(snapshot(getPeptide(slug)!).humanClaims, 0);
    assert.equal(record(slug).human.basis, "intervention");
    assert.equal(record(slug).trial.state, "unverified");
  }
  assert.match(record("aod-9604").human.text, /502 adults/);
  assert.match(record("selank").trial.text, /placebo/);
  assert.match(record("semax").trial.text, /Rehabilitation timing/);
});

test("the two recruiting trials stay distinct from results for the full-length peptide", () => {
  for (const [slug, id] of [["bpc-157", "NCT07437547"], ["tb-500", "NCT07487363"]]) {
    const { trial } = record(slug);
    assert.ok(trial.state === "registered");
    assert.equal(trial.registryId, id);
    assert.equal(trial.recruitment, "recruiting");
    assert.match(trial.text, /no posted results/);
  }
  assert.match(record("tb-500").trial.text, /cardiovascular/);
  assert.match(record("thymosin-beta-4").trial.text, /dry-eye trial missed both primary/);
});

test("the corrected TESTS result and its BMJ notice have distinct sources", () => {
  const p = getPeptide("thymosin-alpha-1")!;
  const refs = monographReferences(p);
  const g = record(p.slug);
  const { trial, notices } = resolveGlance(p, g);
  const original = refs[trial.citations[0] - 1].href;
  assert.match(original, /PMC11780596/);
  assert.equal(g.notices![0].kind, "correction");
  assert.equal(g.notices![0].affected, original);
  assert.match(refs[notices[0].citations[0] - 1].href, /PMC12123687/);
  assert.match(trial.text, /no clear survival benefit/);
});

test("the cagrilintide comparison cites monotherapy and distinguishes combination evidence", () => {
  const p = getPeptide("cagrilintide")!;
  const refs = monographReferences(p);
  const { trial, interactions } = resolveGlance(p, record(p.slug));
  assert.deepEqual(trial.citations.map(n => refs[n - 1].href), ["https://pubmed.ncbi.nlm.nih.gov/34798060/"]);
  assert.match(trial.text, /alone.*6.0% to 10.8%.*3.0%.*26 weeks/);
  assert.match(interactions.text, /CagriSema.*cannot isolate/);
});
