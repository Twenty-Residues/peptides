import { test } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../app/data/peptides.json/route";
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
