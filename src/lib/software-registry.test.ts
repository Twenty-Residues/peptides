import assert from "node:assert/strict";
import test from "node:test";
import { softwareRecords, softwareLicenseCaution } from "./software-registry";

test("software registry entries have unique identifiers and upstream repositories", () => {
  assert.equal(new Set(softwareRecords.map(record => record.id)).size, softwareRecords.length);
  for (const record of softwareRecords) {
    assert.ok(record.name.length > 0);
    assert.match(record.repository, /^https:\/\/github\.com\//);
    assert.ok(record.summary.length > 30);
    assert.ok(record.evidence.length > 0);
  }
});

test("uncertain and data-only license cases are visibly cautious", () => {
  for (const id of ["peptide-shaker", "satpdb", "peplife2"]) {
    const record = softwareRecords.find(item => item.id === id);
    assert.ok(record);
    assert.equal(softwareLicenseCaution(record), true);
  }
  assert.equal(softwareLicenseCaution(softwareRecords.find(item => item.id === "peptides-py")!), false);
  assert.equal(softwareLicenseCaution(softwareRecords.find(item => item.id === "macrel")!), false);
});

test("registry distinguishes software from reference-database entries", () => {
  assert.ok(softwareRecords.some(record => record.kind === "Sequence analysis"));
  assert.ok(softwareRecords.some(record => record.kind === "Reference database"));
});
