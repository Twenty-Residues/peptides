import assert from "node:assert/strict";
import test from "node:test";
import { getPeptide, snapshot } from "./peptides";

test("retatrutide still matches the worked example on the methodology page", () => {
  const p = getPeptide("retatrutide")!;
  const tier = (t: number) => p.claims.filter(c => c.kind !== "regulatory" && c.tier === t).map(c => c.text).join(" ");
  assert.equal(snapshot(p).floor, 1);
  assert.match(tier(1), /body-weight loss.*Phase 3/);
  assert.match(tier(2), /phase 2/);
  assert.match(tier(3), /receptors/);
  assert.equal(p.regulatory!.status, "research-only");
});
