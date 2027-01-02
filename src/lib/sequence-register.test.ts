import assert from "node:assert/strict";
import test from "node:test";
import { peptides } from "./peptides";
import { sequenceRegister, sequenceRows } from "./sequence-register";

test("sequence register mirrors monograph sequence fields without inventing missing records", () => {
  const rows = sequenceRows();
  assert.equal(rows.length, peptides.length);
  for (const row of rows) {
    const peptide = peptides.find(item => item.slug === row.slug);
    assert.ok(peptide);
    assert.equal(row.representation, peptide.sequence?.residues ?? null);
    assert.equal(row.editorial_note, peptide.sequence?.note ?? null);
    assert.equal(row.source_url, peptide.sequence?.source?.href ?? null);
    assert.equal(row.record_status, peptide.sequence ? "represented-in-monograph" : "not-represented-in-monograph");
  }
});

test("missing sequence fields are explicitly described as missing catalog fields, not unknown sequences", () => {
  const register = sequenceRegister();
  assert.equal(register.counts.catalog_entries, peptides.length);
  assert.equal(register.counts.represented_in_monograph + register.counts.not_represented_in_monograph, peptides.length);
  assert.match(register.interpretation, /does not mean that the peptide has no known sequence/i);
});

test("modified sequence caveats survive the export", () => {
  const rows = sequenceRows();
  const semaglutide = rows.find(row => row.slug === "semaglutide");
  assert.ok(semaglutide?.representation);
  assert.match(semaglutide.editorial_note ?? "", /modified analog/i);
});
