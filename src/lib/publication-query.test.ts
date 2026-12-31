import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesPaper, publicationId } from "./publication-query";

test("publication lookup distinguishes exact identifiers from descriptive searches", () => {
  const href = "https://pubmed.ncbi.nlm.nih.gov/1549776/";
  const row = { href, id: publicationId(href)!, label: "de Vos", uses: [{name:"Growth hormone",path:"/guides"}] };
  for (const q of [href,"PMID: 1549776","1549776","hormone vos"]) assert.ok(matchesPaper(row,q),q);
  for (const q of ["154977","PMID 15497760","PMC1549776"]) assert.ok(!matchesPaper(row,q),q);
  assert.equal(publicationId("https://doi.org/10.1000/xyz"), "DOI 10.1000/XYZ");
  assert.equal(publicationId("https://clinicaltrials.gov/study/NCT12345678"), "Trial NCT12345678");
  assert.equal(publicationId("https://example.org/1549776"), undefined);
});
