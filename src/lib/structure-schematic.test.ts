import { test } from "node:test";
import assert from "node:assert/strict";
import { peptides, getPeptide } from "./peptides";
import { structureSchematic } from "./structure-schematic";
import { reviewedStructure } from "./structures";
import { parseSequence } from "./sequence";

const structuralSources = new Map([
  ["retatrutide", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/#Fig1"],
  ["cagrilintide", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11982234/#Fig1"],
  ["cjc-1295", "https://pubmed.ncbi.nlm.nih.gov/15817669/"],
]);

const supported = [
  ...structuralSources.keys(),
  "semaglutide", "tirzepatide", "tesamorelin", "bremelanotide", "melanotan-ii",
];

test("only the eight reviewed prose records get a sourced schematic", () => {
  const shown: string[] = [];
  for (const { slug, sequence } of peptides) {
    if (!sequence) continue;
    const html = structureSchematic(slug, sequence);
    if (!html) continue;
    shown.push(slug);
    assert.equal(parseSequence(sequence.residues).kind, "prose");
    const href = structuralSources.get(slug) ?? sequence.source?.href;
    assert.ok(href && html.includes(`href="${href}"`));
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

test("retatrutide keeps the two distinct modifications and Lys17 attachment", () => {
  const sequence = getPeptide("retatrutide")!.sequence!;
  assert.match(sequence.residues, /Aib at position 2.*α-methylleucine at position 13.*Lys17/);
  assert.doesNotMatch(sequence.residues, /Aib substitutions|C20/);
  const html = structureSchematic("retatrutide", sequence)!;
  assert.match(html, /Aib2<.*αMeL13<.*Lys17<.*Fatty diacid/);
  assert.doesNotMatch(html, /Aib13|C20|Lys20/);
  assert.match(html, /Li et al., 2024 · Fig. 1g/);
});

test("cagrilintide shows a local disulfide bridge and N-terminal lipidation", () => {
  const html = structureSchematic("cagrilintide", getPeptide("cagrilintide")!.sequence!)!;
  assert.match(html, /37 residues.*Disulfide bridge.*Cys2.*Cys7.*Amide/);
  assert.match(html, /N-terminus.*γGlu linker.*C20 fatty diacid/);
  assert.match(html, /Cao et al., 2025 · Fig. 1a/);
});

test("CJC-1295 distinguishes the GRF core from its DAC addition", () => {
  const html = structureSchematic("cjc-1295", getPeptide("cjc-1295")!.sequence!)!;
  assert.match(html, /with DAC.*Modified core.*C-terminal addition.*GRF\(1–29\).*Lys derivative/);
  assert.match(html, /4 substitutions.*Albumin-binding group/);
  assert.match(html, /Jetté et al., 2005 · Abstract/);
  assert.doesNotMatch(html, /29 residues|D-Ala2|Gln8|Ala15|Leu27/);
});

test("structural controls stay inside the reviewed schematic and distinguish sites", () => {
  const guide = (slug: string) => structureSchematic(slug, getPeptide(slug)!.sequence!)!;
  for (const slug of supported) {
    assert.equal(guide(slug).match(/checked=""/g)?.length, 1);
    assert.match(guide(slug), /role="radiogroup"/);
  }
  assert.match(guide("semaglutide"), /Arginine · 34.*Lysine · 26/);
  assert.match(guide("retatrutide"), /α-Methylleucine · 13.*Lysine · 17/);
  assert.match(guide("bremelanotide"), /free carboxyl group/);
  assert.match(guide("melanotan-ii"), /ends in an amide group/);
  assert.equal(guide("dihexa"), null);
});
