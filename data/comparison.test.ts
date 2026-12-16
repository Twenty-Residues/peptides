import { test } from "node:test";
import assert from "node:assert/strict";
import { loadData } from "./catalog";
import { matchedCosts, overlap } from "./comparison";
import type { Data } from "./schema";
import { validate } from "./validate";

const now = Date.UTC(2026, 11, 16);
type Offer = Data["offers"][number];
function quote(compound_id: string, price_cents: number, age = 0, patch: Partial<Offer> = {}): Offer {
  return { id: "example", vendor_id: "fixture", compound_id, price_cents, currency: "USD",
    vial_mg: 10, in_stock: true, url: "https://example.invalid/", coa_url: null,
    last_checked_at: new Date(now - age * 86400000).toISOString(), ...patch };
}

test("match vial size and currency, compare B against the unrounded A median", () => {
  const offers = [quote("a", 1000), quote("a", 3000, 10), quote("b", 2500),
    quote("b", 1200), quote("b", 9000), quote("a", 1, 11), quote("b", 1, -1),
    quote("b", 1, 0, { in_stock: false }), quote("a", 11, 0, { vial_mg: 2 }),
    quote("b", 20, 0, { currency: "EUR" }), quote("c", 10),
    quote("a", 101, 0, { currency: "CAD", vial_mg: 20 }),
    quote("b", 102, 0, { currency: "CAD", vial_mg: 20 })];
  assert.deepEqual(matchedCosts(offers, ["a", "b"], now), [
    { currency: "USD", vial_mg: 10, a: "2.00", b: "2.50", delta_pct: 25 },
    { currency: "CAD", vial_mg: 20, a: "0.05", b: "0.05", delta_pct: 0.99 },
  ]);
  assert.equal(matchedCosts(offers, ["b", "a"], now)[0].delta_pct, -20);
  assert.deepEqual(matchedCosts([quote("a", 0), quote("b", 2)], ["a", "b"], now), []);
  assert.deepEqual(matchedCosts([quote("a", 1), quote("b", 2, 11)], ["a", "b"], now), []);
});

test("the 20 reviewed pairs have distinct questions and complete structured records", () => {
  const data = loadData();
  assert.equal(data.comparisons.length, 20);
  assert.equal(overlap(["semaglutide", "tirzepatide"]).score, 80);
  assert.throws(() => overlap(["selank", "tirzepatide"]), /shared uses/);
  for (const c of data.comparisons) assert.equal(Object.keys(c.differentiators).length, 9);
  const d = data.comparisons.find(c => c.compound_a === "bpc-157")!.differentiators;
  assert.equal(d.half_life_delta, "Not verified");
  assert.equal(d.dose_divergence, "Not verified");
  assert.throws(() => validate({ ...data, comparisons: data.comparisons.slice(1) }), /missing structured/);
  d.stacking_notes = "Both are popular.";
  assert.throws(() => validate(data), /specific sentences/);
});
