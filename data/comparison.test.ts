import { test } from "node:test";
import assert from "node:assert/strict";
import { loadData } from "./catalog";
import { overlap } from "./comparison";
import { validate } from "./validate";

test("the 25 reviewed pairs have distinct questions and complete structured records", () => {
  const data = loadData();
  assert.equal(data.comparisons.length, 25);
  assert.equal(overlap(["semaglutide", "tirzepatide"]).score, 80);
  assert.throws(() => overlap(["selank", "tirzepatide"]), /shared uses/);
  for (const c of data.comparisons) assert.equal(Object.keys(c.differentiators).length, 8);
  const d = data.comparisons.find(c => c.compound_a === "bpc-157")!.differentiators;
  assert.equal(d.half_life_delta, "Not verified");
  assert.equal(d.dose_divergence, "Not verified");
  assert.throws(() => validate({ ...data, comparisons: data.comparisons.slice(1) }), /missing structured/);
  d.stacking_notes = "Both are popular.";
  assert.throws(() => validate(data), /specific sentences/);
});
