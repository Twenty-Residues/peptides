import {test} from "node:test";
import assert from "node:assert/strict";
import {arms, combined, components, histories, tally} from "./select-composite";

test("SELECT component totals exceed the counts of distinct participants in both arms", () => {
  assert.deepEqual(arms.map(a => [a.sum,a.events,a.excess]), [[611,569,42],[749,701,48]]);
  assert.deepEqual([combined,...components].map(r=>[r.low,r.hr,r.high]), [
    [0.72,0.80,0.90],[0.71,0.85,1.01],[0.61,0.72,0.85],[0.74,0.93,1.15],
  ]);
});

test("recurrent events and new components affect different counters", () => {
  assert.deepEqual(tally([]), {events:0,rows:0,people:0});
  assert.deepEqual(tally(histories[0]), {events:3,rows:3,people:1});
  assert.deepEqual(tally(histories[1].slice(0,2)), {events:2,rows:1,people:1});
  assert.deepEqual(tally(histories[1]), {events:3,rows:2,people:1});
});
