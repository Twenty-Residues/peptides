import assert from "node:assert/strict";
import { test } from "node:test";
import { getPeptide } from "./peptides";

// Keep each warning attached to the product or study that supports it.
function safetyFor(slug: string, record: string) {
  const rows = getPeptide(slug)!.safety!.filter(row => row.source?.href.endsWith(record));
  assert.ok(rows.length, `${slug} needs a safety citation to ${record}`);
  return rows.map(row => row.text).join(" ");
}

test("tirzepatide separates contraception, milk transfer and observational outcomes", () => {
  const zepbound = safetyFor("tirzepatide", "217806Orig1s041correctedlbl.pdf");
  assert.match(zepbound, /oral hormonal contraceptives.*four weeks after starting.*four weeks after each dose increase/);
  assert.match(zepbound, /164 of 171.*did not measure effects/);
  assert.match(safetyFor("tirzepatide", "215866s044s045lbl.pdf"), /warfarin.*low blood sugar/);
  assert.match(safetyFor("tirzepatide", "/40614622/"), /association cannot establish/);
});

test("semaglutide keeps indication and formulation limits with the relevant labels", () => {
  const wegovy = safetyFor("semaglutide", "215256s031,218316s00lbl.pdf");
  assert.match(wegovy, /two months.*MASH.*fetal risk/);
  const tablets = safetyFor("semaglutide", "213051s032s035lbl.pdf");
  assert.match(tablets, /levothyroxine exposure rose 33%/);
  assert.match(tablets, /NAION/);
  assert.match(tablets, /breastfeeding.*SNAC/);
  assert.match(safetyFor("semaglutide", "/39275201/"), /injected semaglutide/);
  assert.match(safetyFor("semaglutide", "/39511836/"), /did not establish.*conception/);
  assert.doesNotMatch(getPeptide("semaglutide")!.hook, /four indications/);
});

test("tesamorelin retains both formulations and separates HIV guidance", () => {
  const wr = safetyFor("tesamorelin", "022505s020lbl.pdf");
  assert.match(wr, /Pregnancy is a contraindication.*hypothalamic-pituitary.*malignancy/);
  assert.match(wr, /cardiovascular safety.*cytochrome P450.*breastfeeding/);
  assert.match(safetyFor("tesamorelin", "022505s018lbl.pdf"), /glucocorticoid replacement/);
  assert.match(safetyFor("tesamorelin", "/38766700/"), /sustained viral suppression/);
});

test("Scenesse distinguishes a contraindication from absent interaction data", () => {
  const label = safetyFor("afamelanotide", "210797s007lbl.pdf");
  assert.match(label, /anaphylaxis.*severe reaction.*contraindication/);
  assert.match(label, /twice yearly.*no human pregnancy data.*no drug interaction studies/);
  assert.match(safetyFor("afamelanotide", "/26132941/"), /180 and 270 days/);
});

test("liraglutide separates pregnancy guidance, exposure studies and follow-up", () => {
  const saxenda = safetyFor("liraglutide", "206321Orig1s024lbl.pdf");
  assert.match(saxenda, /stopping when pregnancy is recognized/);
  assert.match(saxenda, /levonorgestrel/);
  assert.doesNotMatch(saxenda, /four weeks after/);
  const victoza = safetyFor("liraglutide", "5a9ef4ea-c76a-4d34-a604-27c5b505f5a4");
  assert.match(victoza, /potential benefit.*fetal risk/);
  assert.match(safetyFor("liraglutide", "28479118/"), /72 women.*live birth/);
  assert.match(safetyFor("liraglutide", "28237263/"), /47%.*55%.*after withdrawal/);
  assert.match(safetyFor("liraglutide", "27295427/"), /type 2 diabetes.*3.8 years/);
});

test("RECONNECT separates randomized withdrawals from selected extension entrants", () => {
  assert.match(safetyFor("bremelanotide", "PMC6819021/"), /41.9%.*16.0%.*43.8%.*28.4%/);
  assert.match(safetyFor("bremelanotide", "31599847/"), /without a serious adverse event.*52-week open-label.*684.*272/);
  assert.match(safetyFor("bremelanotide", "210557s005lbl.pdf"), /indomethacin.*oral naltrexone.*hepatitis/);
});
