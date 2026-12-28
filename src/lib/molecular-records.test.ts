import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MolecularIdentity } from "../components/MolecularIdentity";
import { molecularPresentation } from "./molecular-presentation";
import { getPeptide, peptides, type Peptide } from "./peptides";
import { molecularRecord, molecularSources } from "./molecular-records";
import { parseSequence } from "./sequence";

function molecularIdentity(p: Pick<Peptide, "slug" | "name" | "sequence">) {
  const molecular = molecularPresentation(p);
  return molecular && p.sequence
    ? renderToStaticMarkup(createElement(MolecularIdentity, { name: p.name, sequence: p.sequence, molecular }))
    : null;
}

const pilot = {
  semaglutide: [31, "56843331"],
  tirzepatide: [39, "156588324"],
  bremelanotide: [7, "9941379"],
  "melanotan-ii": [7, "92432"],
  "ghk-cu": [3, "71587328"],
  "bpc-157": [15, "9941957"],
  "thymosin-beta-4": [43, "16132341"],
  "tb-500": [7, "62707662"],
} as const;

test("only the eight matched records have curated molecular properties", () => {
  const shown: string[] = [];
  for (const p of peptides) {
    const record = molecularRecord(p.slug, p.sequence);
    const html = molecularIdentity(p);
    assert.ok(html);
    assert.doesNotMatch(html, /<script|onclick|Tier [1-4]/);
    if (!record) {
      assert.doesNotMatch(html, /Molar mass \(computed\)/);
      continue;
    }
    shown.push(p.slug);
    const [count, cid] = pilot[p.slug as keyof typeof pilot];
    assert.equal(record.residueCount, count);
    assert.equal(record.pubchem.href, "https://pubchem.ncbi.nlm.nih.gov/compound/" + cid);
    assert.ok(Number(record.molarMass) > 0);
    const seq = parseSequence(p.sequence!.residues);
    if (seq.kind !== "prose") assert.equal(seq.residues.length, count);
    assert.ok(html.includes(record.formula));
    assert.ok(html.includes("Molar mass (computed)"));
    assert.ok(html.includes(record.pubchem.href));
    assert.equal(html.includes("No experimental 3D model is presented"), !record.models?.length);
  }
  assert.deepEqual(shown.sort(), Object.keys(pilot).sort());
});

test("stale sequence text, notes and source records suppress extra properties", () => {
  for (const slug of Object.keys(pilot)) {
    const p = getPeptide(slug)!;
    const seq = p.sequence!;
    for (const patch of [
      { residues: "GHK?" },
      { note: "Changed molecular form" },
      { source: { label: "Other", href: "https://example.org/other" } },
    ]) {
      assert.equal(molecularRecord(slug, { ...seq, ...patch }), null);
      assert.doesNotMatch(molecularIdentity({ ...p, sequence: { ...seq, ...patch } })!, /Molar mass \(computed\)|experimental receptor-bound structures/i);
    }
  }
  assert.equal(molecularIdentity({ slug: "missing", name: "Missing" }), null);
});

test("chemical identity keeps the copper complex, fragment and terminal forms distinct", () => {
  const html = (slug: string) => molecularIdentity(getPeptide(slug)!)!;
  assert.match(html("ghk-cu"), /C14H23CuN6O4\+.*402\.92|402\.92.*C14H23CuN6O4\+/);
  assert.match(html("ghk-cu"), /charged copper complex.*not the bare GHK chain/);
  assert.match(html("tb-500"), /889\.0.*C38H68N10O14/);
  assert.match(html("thymosin-beta-4"), /4963.*C212H350N56O78S/);
  assert.match(html("bremelanotide"), /1025\.2.*C50H68N14O10/);
  assert.match(html("melanotan-ii"), /1024\.2.*C50H69N15O9/);
  assert.match(html("bpc-157"), /No fixed primary sequence citation/);
  assert.match(html("bpc-157"), /not independent primary experimental verification/);
});

test("the three experimental plates have matching files, scoped counts and fixed sources", () => {
  const expected = new Map([
    ["7KI0", [7, 30, 2.5]], ["7RGP", [1, 31, 2.9]], ["7RBT", [1, 32, 3.08]],
  ]);
  for (const slug of ["semaglutide", "tirzepatide"]) {
    const p = getPeptide(slug)!;
    const r = molecularRecord(slug, p.sequence)!;
    const html = molecularIdentity(p)!;
    assert.match(html, /Figure 1.*Figure 2/);
    assert.match(html, /bound conformations, not complete free-peptide structures/);
    for (const model of r.models!) {
      assert.deepEqual([model.start, model.modeled, model.resolution], expected.get(model.accession));
      assert.ok(model.modeled < r.residueCount);
      assert.equal(model.source.href, "https://www.rcsb.org/structure/" + model.accession);
      assert.ok(html.includes(model.source.href));
      assert.ok(html.includes(model.paper.href));
      assert.ok(html.includes(model.image));
      assert.ok(html.includes(model.resolution.toFixed(2) + " Å"));
      assert.ok(html.includes(`${model.modeled} / ${r.residueCount}`));
      assert.ok(html.includes(`${model.start}–${model.start + model.modeled - 1}`));
      assert.match(model.coordinateSha256, /^[a-f0-9]{64}$/);
      const bytes = readFileSync("public" + model.image);
      assert.ok(bytes.length < 40_000);
      assert.equal(createHash("sha256").update(bytes).digest("hex"), model.imageSha256);
      expected.delete(model.accession);
    }
    const sources = molecularSources(r);
    assert.equal(new Set(sources.map(s => s.href)).size, sources.length);
  }
  assert.equal(expected.size, 0);
});

test("the presentation props omit review locks, hashes and duplicate HTML", () => {
  const p = getPeptide("semaglutide")!;
  const props = molecularPresentation(p)!;
  const payload = JSON.stringify(props);
  for (const key of ["sequenceText", "sequenceNote", "sequenceSourceHref", "coordinateSha256", "imageSha256"]) {
    assert.doesNotMatch(payload, new RegExp(key));
  }
  assert.ok(payload.length < molecularIdentity(p)!.length);
  assert.equal(props.record?.models.length, 1);
  assert.deepEqual(JSON.parse(payload), props);
});
