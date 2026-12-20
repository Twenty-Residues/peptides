import { test } from "node:test";
import assert from "node:assert/strict";
import { peptides, getPeptide } from "./peptides";
import { structureSchematic } from "./structure-schematic";
import { reviewedStructure } from "./structures";
import { parseSequence } from "./sequence";

const supported = [
  "semaglutide", "tirzepatide", "tesamorelin", "bremelanotide", "melanotan-ii",
];

test("only the five reviewed prose records get a sourced schematic", () => {
  const shown: string[] = [];
  for (const { slug, sequence } of peptides) {
    if (!sequence) continue;
    const html = structureSchematic(slug, sequence);
    if (!html) continue;
    shown.push(slug);
    assert.equal(parseSequence(sequence.residues).kind, "prose");
    assert.ok(sequence.source && html.includes(`href="${sequence.source.href}"`));
    assert.match(html, /<svg aria-hidden="true"/);
    assert.match(html, /<\/svg>.*Structure schematic/);
    assert.doesNotMatch(html, /<script|<foreignObject/);
  }
  assert.deepEqual(shown.sort(), [...supported].sort());
});

test("changed editorial text or citation suppresses the diagram", () => {
  for (const slug of supported) {
    const sequence = getPeptide(slug)!.sequence!;
    for (const patch of [
      { residues: "KPV" }, { note: undefined }, { source: undefined },
      { source: { label: "Other", href: sequence.source!.href } },
      { source: { label: sequence.source!.label, href: "https://example.org" } },
    ]) {
      assert.equal(structureSchematic(slug, { ...sequence, ...patch }), null);
    }
  }
});

test("backbone anchors use the documented numbering system", () => {
  for (const slug of ["semaglutide", "tirzepatide"]) {
    const sequence = getPeptide(slug)!.sequence!;
    const diagram = reviewedStructure(slug, sequence)?.diagram;
    assert.ok(diagram?.kind === "backbone");
    const { first, last, sites, attachment } = diagram;
    assert.ok(first < sites[0] && sites[0] < sites[1] && sites[1] < last);
    assert.ok(first < attachment && attachment < last && !sites.includes(attachment));
    if (slug === "tirzepatide") {
      assert.match(structureSchematic(slug, sequence)!, />Aib2<.*>Aib13<.*>Lys20</);
    }
    assert.deepEqual([first, last, ...sites, attachment],
      slug === "semaglutide" ? [7, 37, 8, 34, 26] : [1, 39, 2, 13, 20]);
  }
});

test("terminal annotations preserve the free acid versus amide distinction", () => {
  const render = (slug: string) => structureSchematic(slug, getPeptide(slug)!.sequence!)!;
  assert.match(render("tesamorelin"), /Hexenoyl.*Tyr1.*Leu44.*Amide/);
  for (const slug of ["bremelanotide", "melanotan-ii"]) {
    const html = render(slug);
    assert.match(html, /Acetyl.*Nle.*Asp.*His.*D-Phe.*Arg.*Trp.*Lys/);
    assert.ok(html.includes(slug === "bremelanotide" ? ">Free acid<" : ">Amide<"));
  }
});
