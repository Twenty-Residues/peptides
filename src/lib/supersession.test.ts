import { test } from "node:test";
import assert from "node:assert/strict";
import { peptides } from "./peptides";
import { news } from "./news";
import { checkSupersession, supersededHere } from "./supersession";

const cite = { label: "l", href: "https://pubmed.ncbi.nlm.nih.gov/1/" };
const entry = (over: Record<string, unknown> = {}) => ({
  slug: "x",
  claims: [{ text: "old result", tier: 2 as const, source: cite }],
  ...over,
});
const story = (over: Record<string, unknown> = {}) => ({
  slug: "trial-readout",
  category: "clinical" as const,
  compounds: ["x"],
  ...over,
});

test("a trial story with neither a supersession nor a reason fails", () => {
  const r = checkSupersession([entry()], [story()]);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /trial-readout → x: clinical story not resolved/);
});

test("enforcement counts; regulation, litigation and science do not", () => {
  assert.equal(checkSupersession([entry()], [story({ category: "enforcement" })]).errors.length, 1);
  for (const category of ["regulation", "litigation", "science", "industry"]) {
    assert.deepEqual(checkSupersession([entry()], [story({ category })]).errors, [], category);
  }
});

test("a one-line newsReflected reason resolves the pair", () => {
  const r = checkSupersession([entry()], [story({ newsReflected: { x: "Claim 1 already cites it." } })]);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.rows[0].resolution, { kind: "reflected", reason: "Claim 1 already cites it." });
});

test("an empty reason, or one for a compound the story doesn't name, fails", () => {
  assert.match(checkSupersession([entry()], [story({ newsReflected: { x: " " } })]).errors[0], /one-line reason/);
  const stray = checkSupersession([entry()], [story({ newsReflected: { x: "ok", y: "ok" } })]);
  assert.match(stray.errors[0], /"y", which is not in compounds/);
});

test("supersededBy on a claim or the entry, pointing at the story, resolves the pair", () => {
  const mark = { href: "/news/trial-readout", note: "Phase 3 overtakes this." };
  const onClaim = entry({ claims: [{ text: "old", tier: 2, source: cite, supersededBy: mark }] });
  assert.equal(supersededHere(onClaim, mark.href), "claim 1");
  assert.deepEqual(checkSupersession([onClaim], [story()]).errors, []);
  assert.deepEqual(checkSupersession([entry({ supersededBy: mark })], [story()]).errors, []);
  // Pointing elsewhere doesn't count.
  const elsewhere = entry({ supersededBy: { href: "https://doi.org/10.1/x", note: "n" } });
  assert.equal(checkSupersession([elsewhere], [story()]).errors.length, 1);
});

test("bad supersession marks fail", () => {
  const bad = (supersededBy: unknown, kind?: string) =>
    checkSupersession([entry({ claims: [{ text: "c", tier: 1, kind, source: cite, supersededBy }] })], []).errors;
  assert.match(bad({ href: "/news/nope", note: "n" })[0], /missing story/);
  assert.match(bad({ href: "/news/nope", note: "" })[0], /no note/);
  assert.match(bad({ href: "http://x", note: "n" })[0], /must be \/news/);
  assert.ok(bad({ href: "https://doi.org/10.1/x", note: "n" }, "regulatory").some((e) => /never shows/.test(e)));
});

test("the real catalog and news desk agree", () => {
  const r = checkSupersession(peptides, news);
  assert.deepEqual(r.errors, []);
  assert.ok(r.rows.length > 0);
});

test("retatrutide reflects every published TRIUMPH paper on the news desk", () => {
  const reta = peptides.find((p) => p.slug === "retatrutide")!;
  const cited = new Set(reta.claims.map((c) => c.source?.href));
  for (const pmid of ["42814954", "43001755", "42904878"]) {
    assert.ok(cited.has(`https://pubmed.ncbi.nlm.nih.gov/${pmid}/`), `PMID ${pmid} not cited`);
  }
  const topline = news.find((n) => n.slug === "retatrutide-triumph-1-phase-3-topline")!;
  assert.ok(topline.newsReflected?.retatrutide);
});
