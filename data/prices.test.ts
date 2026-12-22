import { test } from "node:test";
import assert from "node:assert/strict";
import { formatRange, priceRanges } from "./prices";

const source = { id: "list", url: "https://example.invalid/list", kind: "price_list" as const,
  title: null, authors: null, journal: null, year: null, doi: null, retrieved_at: null };
const row = { id: "a", category: "custom" as const, item: "Crude", basis: "per_residue" as const,
  low: 5, high: 20, currency: "USD", purity: null, scale: null, length: null, note: null,
  source_id: "list", observed_at: "2026-01-01" };

test("formats a range or a single figure with its basis", () => {
  assert.equal(formatRange(row), "$5–$20 per residue");
  assert.equal(formatRange({ ...row, low: 3.5, high: 3.5, basis: "per_mg" }), "$3.50 per mg");
  assert.equal(formatRange({ ...row, low: 3.5, high: 12 }), "$3.50–$12.00 per residue");
  assert.equal(formatRange({ ...row, low: 250, high: 900, currency: "EUR", basis: "per_peptide" }), "€250–€900 per peptide");
});

test("groups by category, falls back to the source host, flags ranges over a year old", () => {
  const now = Date.UTC(2026, 6, 1);
  const groups = priceRanges({ sources: [source], price_ranges: [row, { ...row, id: "b", category: "catalog", observed_at: "2025-01-01" }] }, now);
  assert.deepEqual(groups.map(g => [g.category, g.rows.length]), [["catalog", 1], ["custom", 1]]);
  assert.equal(groups[1].rows[0].source.title, "example.invalid");
  assert.equal(groups[0].rows[0].dated, true);
  assert.equal(groups[1].rows[0].dated, false);
  assert.throws(() => priceRanges({ sources: [], price_ranges: [row] }, now), /unknown source/);
});
