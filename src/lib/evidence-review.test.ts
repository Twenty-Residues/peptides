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
  assert.ok(changelog!.some(c => /ILP100.*different intervention/.test(c.note)));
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

test("TRIUMPH-4 safety counts stay separate from the contraceptive and outcomes trials", () => {
  const knee = safetyText("retatrutide", "NCT05931367");
  assert.match(knee, /14 of 147.*16 of 148.*3 of 149.*72 weeks/);
  assert.match(safetyText("retatrutide", "NCT06039826"), /postmenopausal.*no posted results/);
  assert.match(safetyText("retatrutide", "NCT06383390"), /kidney.*no posted results/);
});

test("cagrilintide separates serious events, stopping treatment and withdrawal", () => {
  assert.match(safetyText("cagrilintide", "NCT03856047"), /week 32.*6 of 101.*4 of 101.*3 of 101/);
  assert.match(safetyText("cagrilintide", "34798060"), /706.*73 stopped.*29 withdrew/);
  assert.match(safetyText("cagrilintide", "NCT05567796"), /two-year extension/);
  assert.match(safetyText("cagrilintide", "NCT06207877"), /CagriSema.*cannot isolate/);
});

test("CJC-1295 and sermorelin distinguish hormone measurements from clinical outcomes", () => {
  assert.match(safetyText("cjc-1295", "16352683"), /DAC.*28 and 49 days.*Neither trial included ipamorelin/);
  const status = getPeptide("sermorelin")!.regulatory!;
  assert.match(status.source!.href, /2013-04827\.htm$/);
  assert.match(status.detail, /2008.*June 18, 2009.*2013/);
  assert.match(safetyText("sermorelin", "9005976"), /Eleven men.*six weeks/);
  assert.match(safetyText("sermorelin", "3124015"), /dexamethasone/);
});

test("nasal product restrictions are distinct from FDA compounding concerns", () => {
  for (const slug of ["selank", "semax"]) {
    assert.match(safetyText(slug, slug + ".ru/"), /pregnancy.*breastfeeding/);
    assert.match(safetyText(slug, "fda.gov"), /immune reactions/);
  }
  assert.match(safetyText("selank", "28280289"), /diazepam in rats/);
  assert.match(safetyText("semax", "29798983"), /rehabilitation began.*no follow-up duration/);
});

test("Dihexa separates the rat study notice, mechanism retraction and independent mouse study", () => {
  const { claims } = getPeptide("dihexa")!;
  const paper = (id: string) => claims.find(c => c.source?.href.endsWith("/" + id + "/"))!;
  assert.match(paper("23055539").text, /notice of concern/i);
  assert.match(paper("34551989").text, /2021.*2013/);
  assert.match(paper("40312093").text, /2025.*retracted.*2014/);
  assert.equal(paper("34827486").tier, 3);
  assert.match(safetyText("dihexa", "fda.gov"), /Dihexa acetate/);
});

test("KPV keeps the K(D)PT clinical trial separate from the transporter experiments", () => {
  assert.match(safetyText("kpv", "28092306"), /different tripeptide, K\(D\)PT/);
  assert.match(safetyText("kpv", "18061177"), /PepT1.*does not establish a drug interaction/);
  assert.equal(snapshot(getPeptide("kpv")!).humanClaims, 0);
});

test("MOTS-MET distinguishes planned outcomes from endogenous measurements and CB4211", () => {
  const protocol = safetyText("mots-c", "NCT07505745");
  assert.match(protocol, /12 weeks.*16 weeks/);
  assert.match(protocol, /metformin.*does not demonstrate an interaction/);
  assert.match(protocol, /breastfeeding.*contraception/);
  assert.match(safetyText("mots-c", "33473109"), /CohBar/);
  assert.match(coverage("mots-c").reference.href, /NCT07505745$/);
  const analog = getPeptide("mots-c")!.claims.find(c => c.source?.href.endsWith("NCT03998514"));
  assert.match(analog!.text, /CB4211/);
});

test("Epithalon human coverage follows the retinal study and distinguishes pineal preparations", () => {
  const review = coverage("epithalon");
  assert.equal(review.status, "limited");
  assert.match(review.reference.href, /\/12195242\/$/);
  assert.match(safetyText("epithalon", "14523363"), /Epithalamin.*Thymalin/);
  assert.match(safetyText("epithalon", "22451889"), /15-year.*three years/);
  assert.match(safetyText("epithalon", "16224563"), /rabbits.*human fetal exposure/);
});
