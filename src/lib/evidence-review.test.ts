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

function safetyText(slug: string, record: string) {
  const rows = getPeptide(slug)!.safety!.filter(item => item.source?.href.includes(record));
  assert.ok(rows.length, slug + " needs a safety source for " + record);
  return rows.map(item => item.text).join(" ");
}

test("ipamorelin separates published rates from FDA reports and unposted trials", () => {
  assert.match(safetyText("ipamorelin", "/25331030/"), /114.*87.5%.*94.8%/);
  assert.match(safetyText("ipamorelin", "fda.gov"), /death.*or establish that ipamorelin caused/);
  for (const id of ["NCT00672074", "NCT01280344"]) {
    assert.match(safetyText("ipamorelin", id), /no posted results/);
  }
});

test("pediatric challenges, repeated treatment and metabolic signals stay distinct", () => {
  assert.match(safetyText("ghrp-2", "/9661608/"), /six months.*GHRH.*two months/);
  assert.match(safetyText("ghrp-2", "/9390009/"), /18 to 24 months/);
  assert.match(safetyText("ghrp-2", "fda.gov"), /insulin requirements.*deaths.*uncertain/);
  assert.match(safetyText("ghrp-6", "fda.gov"), /insulin sensitivity.*blood glucose/);
  assert.match(safetyText("ghrp-6", "/7581965/"), /arginine/);
});

test("AOD-9604 safety findings do not become human weight-loss claims", () => {
  assert.match(safetyText("aod-9604", "jem157w"), /502.*placebo.*18 participants/);
  assert.equal(snapshot(getPeptide("aod-9604")!).humanClaims, 0);
  assert.doesNotMatch(JSON.stringify(getPeptide("aod-9604")), /15134286/);
});

test("BPC-157 reports preserve routes, mixed exposures and registry status", () => {
  assert.match(safetyText("bpc-157", "42885452"), /knee.*16.*bladder.*12.*IV.*2/);
  assert.match(safetyText("bpc-157", "34324435"), /four.*thymosin/);
  assert.match(coverage("bpc-157").reference.href, /NCT07437547$/);
  assert.match(getPeptide("bpc-157")!.regulatory!.detail, /no posted results/);
});

test("hexarelin has acute cardiac data in people and separate animal data", () => {
  const claims = getPeptide("hexarelin")!.claims;
  assert.equal(claims.find(c => c.source?.href.includes("12144941"))?.tier, 2);
  assert.equal(claims.find(c => c.source?.href.includes("11322492"))?.tier, 3);
});

test("thymosin β4 keeps systemic, ophthalmic and fragment exposures separate", () => {
  assert.match(safetyText("thymosin-beta-4", "20536472"), /40 healthy.*14 days.*no serious/);
  assert.match(safetyText("thymosin-beta-4", "26056426"), /eye drops/);
  assert.match(safetyText("thymosin-beta-4", "NCT07487363"), /fragment.*no posted results/);
});

test("melanotan II serious events have individual citations", () => {
  assert.match(safetyText("melanotan-ii", "23537392"), /priapism.*emergency/);
  assert.match(safetyText("melanotan-ii", "24355990"), /melanoma.*UV exposure.*cannot establish/);
  assert.match(safetyText("melanotan-ii", "23121206"), /rhabdomyolysis/);
  assert.match(safetyText("melanotan-ii", "NCT07437560"), /pregnancy and breastfeeding/);
});
