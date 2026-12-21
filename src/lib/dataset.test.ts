import { test } from "node:test";
import assert from "node:assert/strict";
import { GET as claimsJson } from "../app/data/claims.json/route";
import { GET as claimsCsv } from "../app/data/claims.csv/route";
import { GET } from "../app/data/peptides.json/route";
import { site } from "./site";
import { peptides } from "./peptides";

test("monograph downloads keep regulatory status, qualifications and source together", async () => {
  const { rows, data } = await GET().json();
  assert.equal(rows, peptides.length);
  assert.equal(data.length, rows);
  for (const [i, p] of peptides.entries()) {
    const row = data[i];
    const regulatory = p.regulatory;
    assert.equal(row.slug, p.slug);
    assert.equal(row.regulatory_status, regulatory?.status ?? null, p.slug);
    assert.equal(row.regulatory_detail, regulatory?.detail ?? null, p.slug);
    assert.equal(row.regulatory_source_label, regulatory?.source?.label ?? null, p.slug);
    assert.equal(row.regulatory_source_url, regulatory?.source?.href ?? null, p.slug);
  }
});

test("claims JSON retains the original record and its supersession context", async () => {
  const { data } = await claimsJson().json();
  const claims = peptides.flatMap(p => p.claims);
  assert.equal(data.length, claims.length);
  for (const [i, claim] of claims.entries()) {
    assert.equal(data[i].claim, claim.text);
    assert.equal(data[i].source_url, claim.source?.href ?? "");
    assert.equal(data[i].superseded_by_url, claim.supersededBy ? new URL(claim.supersededBy.href, site.url).href : null);
    assert.equal(data[i].supersession_note, claim.supersededBy?.note ?? null);
  }
});

test("claims CSV keeps ETASS alongside the later inconclusive TESTS finding", async () => {
  const [header, ...rows] = (await claimsCsv().text()).split("\n");
  assert.match(header, /,superseded_by_url,supersession_note$/);
  const etass = rows.find(row => row.includes("23327199/"));
  assert.ok(etass);
  assert.ok(etass.includes("Statistical significance varied by analysis"));
  assert.ok(etass.endsWith(",https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/," +
    "The larger phase 3 TESTS trial found no clear reduction in 28-day mortality."));
});
