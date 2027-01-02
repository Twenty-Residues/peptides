import assert from "node:assert/strict";
import test from "node:test";
import { peptideIdentifiers, identifierForSlug } from "./identifiers";

test("identifier records have unique catalog slugs and valid fixed PubChem links", () => {
  assert.equal(new Set(peptideIdentifiers.map(row => row.slug)).size, peptideIdentifiers.length);
  for (const row of peptideIdentifiers) {
    assert.ok(row.name.length > 0);
    assert.ok(Number.isSafeInteger(row.pubchemCid) && row.pubchemCid > 0);
    assert.equal(row.pubchemUrl, `https://pubchem.ncbi.nlm.nih.gov/compound/${row.pubchemCid}`);
    assert.ok(row.source.length > 0);
    assert.ok(row.note.length > 20);
  }
});

test("metal complex is distinguished from parent peptide and modified peptides retain caveats", () => {
  const ghk = identifierForSlug("ghk-cu");
  assert.ok(ghk);
  assert.match(ghk.entity, /copper complex/i);
  assert.match(ghk.note, /uncomplexed GHK/i);
  const semaglutide = identifierForSlug("semaglutide");
  assert.ok(semaglutide);
  assert.match(semaglutide.note, /modified peptide/i);
  const tirzepatide = identifierForSlug("tirzepatide");
  assert.ok(tirzepatide);
  assert.match(tirzepatide.note, /lipidated/i);
});

test("unverified or missing identifiers are not inferred", () => {
  assert.equal(identifierForSlug("retatrutide"), undefined);
  assert.equal(identifierForSlug("bpc-157")?.sequence, "GEPPPGKPADDAGLV");
});
