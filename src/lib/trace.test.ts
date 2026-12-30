import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { peptides } from "./peptides";
import { molecularPresentation } from "./molecular-presentation";
import { project, type Trace } from "./trace";

test("local PDB traces match reviewed model ranges and separate both layers", () => {
  const models = peptides.flatMap(p => molecularPresentation(p)?.record?.models ?? []);
  assert.ok(models.length >= 3);
  for (const model of models) {
    const t: Trace = JSON.parse(readFileSync("public/molecular-plates/" + model.accession + ".json", "utf8"));
    assert.equal(t.id, model.accession);
    assert.equal(t.chain, "R");
    assert.equal(model.chain, "P");
    assert.deepEqual(t.peptide.map(p => p[0]), Array.from({length: model.modeled}, (_, i) => model.start+i));
    const peptide = project(t, "Peptide", 0, 0);
    const receptor = project(t, "Receptor", 0, 0);
    assert.equal(peptide.length, model.modeled - 1);
    assert.ok(peptide.every(s => s.peptide));
    assert.ok(receptor.length > 200 && receptor.every(s => !s.peptide));
    const all = project(t, "Complex", .75, .3);
    assert.equal(all.length, peptide.length + receptor.length);
    assert.ok(all.every((s,i) => Math.hypot(s.a.x, s.a.y) <= 1.00001 && (!i || all[i-1].depth <= s.depth)));
  }
});

test("do not bridge gaps in numbering or space", () => {
  const trace: Trace = { id: "sample", chain: "R", target: [],
    peptide: [[1,0,0,0], [3,1,0,0], [4,12,0,0]] };
  assert.equal(project(trace, "Peptide", 0, 0).length, 0);
});
