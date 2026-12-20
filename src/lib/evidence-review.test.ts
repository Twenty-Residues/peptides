import assert from "node:assert/strict";
import { test } from "node:test";
import { coverage } from "../../data/studies";
import { getPeptide, snapshot } from "./peptides";

test("TB-500 evidence distinguishes the acetylated fragment from its metabolite", () => {
  const p = getPeptide("tb-500")!;
  assert.doesNotMatch(JSON.stringify(p), /16110805/);
  assert.equal(p.sequence?.residues, "Ac-LKKTETQ");
  const assay = p.claims.find(c => c.source?.href.endsWith("/38382158/"));
  assert.equal(assay?.tier, 3);
  assert.match(assay!.text, /Ac-LKKTE\b/);
  assert.equal(snapshot(p).humanClaims, 0);
  assert.match(coverage(p.slug).reference.href, /NCT07487363$/);
  assert.doesNotMatch(JSON.stringify(getPeptide("thymosin-beta-4")!.faqs), /no human trials/);
});

test("GHK-Cu human evidence follows the post-laser study, not the moisturizer registry", () => {
  const p = getPeptide("ghk-cu")!;
  assert.doesNotMatch(JSON.stringify(p), /NCT03103906/);
  const clinical = p.claims.filter(c => c.tier <= 2);
  assert.equal(clinical.length, 1);
  assert.match(clinical[0].source!.href, /\/16847171\/$/);
  assert.match(clinical[0].text, /satisfaction.*no significant advantage/);
  assert.equal(coverage(p.slug).reference.href, clinical[0].source!.href);
});

test("LL-37 separates laboratory sperm evidence from the topical trial", () => {
  const { changelog, ...p } = getPeptide("ll-37")!;
  assert.doesNotMatch(JSON.stringify(p), /NCT05608187|ILP100/);
  assert.match(changelog!.at(-1)!.note, /ILP100.*different intervention/);
  assert.match(p.safety!.find(s => s.source?.href.endsWith("/42246964/"))!.text, /laboratory/);
  assert.match(coverage(p.slug).reference.href, /\/34687253\/$/);
});

test("the corrected TESTS estimate takes precedence over ETASS", () => {
  const p = getPeptide("thymosin-alpha-1")!;
  const trial = p.claims.find(c => c.source?.href.endsWith("/PMC11780596/"))!;
  assert.equal(trial.tier, 1);
  assert.match(trial.text, /0\.97 .*0\.76 to 1\.24/);
  assert.match(p.hook, /no clear survival benefit/);
  assert.ok(p.safety?.some(s => s.source?.href.endsWith("/PMC12123687/")));
  assert.equal(p.claims.find(c => c.source?.href.endsWith("/23327199/"))?.supersededBy?.href, trial.source!.href);
  assert.equal(coverage(p.slug).reference.href, trial.source!.href);
});
