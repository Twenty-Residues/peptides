import assert from "node:assert/strict";
import { test } from "node:test";
import { peptides } from "./peptides";
import { TIERS } from "./evidence";
import { parseSequence } from "./sequence";
import { sequenceStrip } from "./sequence-strip";

test("classifies complete sequences and preserves the original fallback text", () => {
  assert.deepEqual(parseSequence("GEPPPGKPADDAGLV"), {
    kind: "one-letter", residues: [..."GEPPPGKPADDAGLV"],
  });
  assert.deepEqual(parseSequence("Aib-His-D-2-Nal-D-Phe-Lys-NH₂"), {
    kind: "three-letter", residues: ["Aib", "His", "D-2-Nal", "D-Phe", "Lys"],
  });
  for (const text of ["GLP-1(7-37) backbone with Aib8", "Ac-Unknown-NH₂", "  "]) {
    assert.deepEqual(parseSequence(text), { kind: "prose", text });
  }
});

function tiles(text: string) {
  const markup = sequenceStrip(text, 3);
  assert.ok(markup?.includes(TIERS[3].className));
  return Array.from(markup!.matchAll(/data-residue="([^"]+)"/g), match => match[1]);
}

test("keeps repeated residues in order and excludes terminal groups", () => {
  assert.deepEqual(tiles("Ac-LKKTETQ"), [..."LKKTETQ"]);
  assert.deepEqual(tiles("KPV"), ["K", "P", "V"]);
});

test("keeps modified residues together in three-letter notation", () => {
  assert.deepEqual(tiles("Aib-His-D-2-Nal-D-Phe-Lys-NH₂"),
    ["Aib", "His", "D-2-Nal", "D-Phe", "Lys"]);
  assert.deepEqual(tiles("His-D-2-Me-Trp-Ala"), ["His", "D-2-Me-Trp", "Ala"]);
});

test("omits the whole strip for prose, rings and unrecognized notation", () => {
  for (const text of ["", "GLP-1 backbone", "Ac-Nle-cyclo(Asp-His)-OH",
    "Ala-Xxx-Gly", "GHK?", "Ala--Gly", "<script>"]) {
    assert.equal(sequenceStrip(text, 1), null);
  }
});

test("marks the BPC-157 proline run once and leaves the double aspartate unmarked", () => {
  const text = "GEPPPGKPADDAGLV";
  const markup = sequenceStrip(text, 3);
  assert.deepEqual(markup?.match(/data-run="\d+"/g), ['data-run="3"']);
  assert.deepEqual(tiles(text), [...text]);
  assert.doesNotMatch(sequenceStrip("PP", 3)!, /data-run/);
});

test("the anatomy guide covers each linear chain and keeps local numbering", () => {
  let linear = 0;
  for (const { sequence } of peptides) {
    const parsed = parseSequence(sequence!.residues);
    if (parsed.kind === "prose") continue;
    linear++;
    assert.deepEqual(tiles(sequence!.residues), parsed.residues);
    const html = sequenceStrip(sequence!.residues, null)!;
    assert.equal(html.match(/checked=""/g)?.length, 1);
    assert.doesNotMatch(html, /undefined|<script|onclick/);
  }
  assert.equal(linear, 19);
  assert.match(sequenceStrip("GEPPPGKPADDAGLV", 3)!, /Proline · 3–5 of 15/);
  assert.match(sequenceStrip("Ac-LKKTETQ", 3)!, /Acetyl cap.*Leucine · 1 of 7/);
  assert.match(sequenceStrip("His-D-2-Me-Trp-Ala-NH₂", 3)!, /D-2-Methyltryptophan · 2 of 3.*C-terminal amide/);
});
