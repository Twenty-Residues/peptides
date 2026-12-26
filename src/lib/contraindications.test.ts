import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Contraindications } from "../components/Contraindications";
import { exclusionLine } from "./copy";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides, type Contraindication } from "./peptides";

const rows = (slug: string) => getPeptide(slug)!.contraindications ?? [];
const text = (slug: string) => rows(slug).map(r => r.text).join(" ");

test("every FDA-approved entry lists its label contraindications", () => {
  for (const p of peptides.filter(p => p.regulatory?.status === "approved")) {
    assert.ok(rows(p.slug).length, p.slug);
    const refs = monographReferences(p).map(r => r.href);
    // Approved only with semaglutide, so trials of cagrilintide alone still add rows.
    const listed = p.slug === "cagrilintide" ? rows(p.slug).filter(r => r.basis === "label") : rows(p.slug);
    assert.ok(listed.length, p.slug);
    for (const row of listed) {
      assert.ok(row.basis === "label", p.slug);
      assert.match(row.source.href, /accessdata\.fda\.gov|dailymed\.nlm\.nih\.gov/);
      assert.ok(refs.includes(row.source.href), p.slug);
    }
  }
});

test("rows keep each label's own conditions", () => {
  for (const slug of ["semaglutide", "tirzepatide", "liraglutide"]) assert.match(text(slug), /medullary thyroid.*MEN 2.*ingredient/);
  // Older Saxenda labels listed pregnancy. The current one does not.
  assert.doesNotMatch(text("liraglutide"), /[Pp]regnan/);
  assert.match(text("tesamorelin"), /Pregnancy.*Active cancer.*hypothalamic-pituitary.*hypersensitivity/);
  assert.match(text("bremelanotide"), /Uncontrolled high blood pressure.*cardiovascular disease/);
  assert.match(text("semax"), /Pregnancy.*Breastfeeding.*under 18.*Hypersensitivity.*psychiatric.*Anxiety.*seizures/);
});

test("trial exclusions cite a trial and are never presented as label text", () => {
  for (const slug of ["retatrutide", "thymosin-alpha-1", "kisspeptin", "tb-500"]) {
    assert.ok(rows(slug).length, slug);
    for (const row of rows(slug)) {
      assert.ok(row.basis === "trial-exclusion", slug);
      assert.match(row.source.href, /clinicaltrials\.gov\/study\/NCT\d{8}$|PMC11780596\/$/);
    }
  }
  // Label rows describe the combination, never cagrilintide alone.
  assert.equal(rows("cagrilintide").filter(r => r.basis === "label" && r.text.startsWith("For Glemway:")).length, 3);
  // Rows from the combined trial must say cagrilintide was not given alone.
  for (const row of rows("cagrilintide").filter(r => r.basis !== "unresolved" && r.source.href.endsWith("NCT05394519")))
    assert.match(row.text, /with semaglutide|same trial/);
  const title = (slug: string) => renderToStaticMarkup(createElement(Contraindications, { rows: rows(slug), cite: () => null }));
  assert.match(title("kisspeptin"), /Who trials excluded<\/h3>/);
  assert.match(title("tesamorelin"), /Who should not take it<\/h3>/);
  assert.match(title("kpv"), /Who should not take it: unknown<\/h3>/);
});

test("GH peptides cite their own product documents and state the gaps", () => {
  const bases = (slug: string) => [...new Set(rows(slug).map(r => r.basis))];
  assert.deepEqual(bases("sermorelin"), ["label"]);
  assert.deepEqual(bases("ghrp-2"), ["label", "reported-harm"]);
  assert.match(text("ghrp-2"), /not repeated use.*not established/);
  for (const slug of ["ipamorelin", "cjc-1295"]) assert.deepEqual(bases(slug), ["trial-exclusion"]);
  assert.deepEqual(bases("hexarelin"), ["unresolved"]);
  // The only GHRP-6 trial with stated exclusions also gave EGF.
  assert.deepEqual(bases("ghrp-6"), ["trial-exclusion"]);
  assert.ok(rows("ghrp-6").every(r => /with EGF|same trial/.test(r.text)));
});

test("mixed-route entries name the trial each exclusion came from", () => {
  for (const slug of ["thymosin-beta-4", "ll-37"]) for (const row of rows(slug)) {
    assert.ok(row.basis === "trial-exclusion", slug);
    assert.match(row.text, /in a trial o[fn]|in the same trial/);
  }
  assert.match(text("melanotan-ii"), /melanoma.*cardiovascular disease/);
  assert.deepEqual(rows("aod-9604").map(r => r.basis), ["unresolved"]);
});

test("dihexa rows name the related drug that the trial gave", () => {
  assert.match(rows("dihexa")[0].text, /fosgonimeton, a drug that the body converts to dihexa/);
  for (const row of rows("dihexa").slice(1)) assert.match(row.text, /in the same trial/);
  for (const slug of ["kpv", "epithalon", "humanin"]) assert.deepEqual(rows(slug).map(r => r.basis), ["unresolved"]);
});

test("DSIP lists the Russian product's contraindications and says the source is a reprint", () => {
  assert.ok(rows("dsip").every(r => r.basis === "label"));
  assert.match(text("dsip"), /sold in Russia.*breastfeeding.*under 18.*slow heart rate/);
  assert.match(getPeptide("dsip")!.regulatory!.detail, /reprint.*not an official copy.*not an FDA-approved/);
});

test("the dosage page names the kind of record behind each exclusion", () => {
  const line = (slug: string) => exclusionLine(getPeptide(slug)!.name, rows(slug).map(r => r.basis)).line;
  assert.match(line("tesamorelin"), /label or instructions list reasons/);
  assert.match(line("bpc-157"), /kept some people out.*does not prove harm/);
  assert.match(line("kpv"), /no record.*does not mean it suits everyone/);
  assert.match(exclusionLine("X", []).line, /not finished checking/);
});

test("Selank lists the Russian label's contraindications", () => {
  assert.ok(rows("selank").every(r => r.basis === "label"));
  assert.match(text("selank"), /Hypersensitivity.*breastfeeding.*under 18/);
});

test("every entry says who should not use it or that no record does", () => {
  assert.deepEqual(peptides.filter(p => !p.contraindications?.length).map(p => p.slug), []);
});

test("the basis is stated and an unresolved row has no citation", () => {
  const source = { label: "Record", href: "https://pubmed.ncbi.nlm.nih.gov/1/" };
  const sample: Contraindication[] = [
    { text: "First", basis: "trial-exclusion", source },
    { text: "Second", basis: "trial-exclusion", source },
    { text: "Third", basis: "unresolved", source: "[CITATION NEEDED: a record]" },
  ];
  const html = renderToStaticMarkup(createElement(Contraindications, { rows: sample, cite: s => createElement("cite", null, s.label) }));
  assert.equal(html.match(/<cite>/g)?.length, 1);
  assert.match(html, /Exclusion does not prove harm.*First.*Second.*No record settles.*Third/);
  assert.doesNotMatch(html, /CITATION NEEDED/);
});
