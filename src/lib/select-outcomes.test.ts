import { test } from "node:test";
import assert from "node:assert/strict";
import { area, groups, headlines, gap } from "./select-outcomes";

test("SELECT normalizes each arm separately before rounding", () => {
  assert.deepEqual(groups.map(g => [g.events,g.total,g.dots]), [[569,8803,65],[701,8801,80]]);
  assert.equal(gap, 701/8801 - 569/8803);
  assert.deepEqual(headlines.map(h => h.value), ["20%","1.5","569 vs 701"]);
  assert.equal((100*(1-groups[0].fraction/groups[1].fraction)).toFixed(1), "18.8");
});

test("dot coverage includes complete rows and a partial row", () => {
  assert.equal(area(65), "M0 0H400V10H250v10H0Z");
  assert.equal(area(80), "M0 0H400V20H0v10H0Z");
});
