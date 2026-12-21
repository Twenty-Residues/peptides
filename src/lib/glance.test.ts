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
const pilots = ["semaglutide", "retatrutide", "bremelanotide", "mots-c", "dihexa"];
const record = (slug: string) => glances.find(g => g.slug === slug)!;
const render = (slug: string, region = "US", overdue = false) => {
  const p = getPeptide(slug)!;
  const entry = jurisdictions.find(r => r.compound_id === slug && r.region === region)!;
  const label = entry.status === "prescription" ? "Prescription" : "Unknown";
  return researchSnapshot(p, entry, label, snapshot(p).floor, overdue);
};

test("only five pilots replace the four-cell snapshot and move the tier badge", () => {
  checkGlances(peptides);
  assert.deepEqual(glances.map(g => g.slug).sort(), [...pilots].sort());
  for (const p of peptides) {
    const { html, headerTier } = render(p.slug);
    const pilot = pilots.includes(p.slug);
    assert.equal(headerTier, pilot ? null : snapshot(p).floor);
    assert.equal(html.includes("Evidence at a glance"), pilot);
    assert.equal(html.includes("Claims with human data"), !pilot);
    assert.equal(html.match(/<dt /g)?.length, pilot ? 6 : 4);
    assert.doesNotMatch(html, /<script|onclick|reviewedWith|sourceId/);
    if (!pilot) continue;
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
