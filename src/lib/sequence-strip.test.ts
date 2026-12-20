import assert from "node:assert/strict";
import { test } from "node:test";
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
  return Array.from(markup!.matchAll(/>([^<>]+)<\/span>/g), match => match[1]);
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
