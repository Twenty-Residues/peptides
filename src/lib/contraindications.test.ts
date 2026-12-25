import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Contraindications } from "../components/Contraindications";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides, type Contraindication } from "./peptides";

const rows = (slug: string) => getPeptide(slug)!.contraindications ?? [];
const text = (slug: string) => rows(slug).map(r => r.text).join(" ");

test("every FDA-approved entry lists its label contraindications", () => {
  for (const p of peptides.filter(p => p.regulatory?.status === "approved")) {
    assert.ok(rows(p.slug).length, p.slug);
    const refs = monographReferences(p).map(r => r.href);
    for (const row of rows(p.slug)) {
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
