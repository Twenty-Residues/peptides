import assert from "node:assert/strict";
import { test } from "node:test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const { seq, chains }: { seq: string; chains: Record<string, number[][]> } = JSON.parse(
  readFileSync("src/app/guides/recombinant-human-growth-hormone/trace.json", "utf8")
);

test("P01241 precursor and mature chain use distinct numbering", () => {
  assert.equal(createHash("sha256").update(seq).digest("hex"),
    "8fb62f9161f42d7570b6292a372ee51dbce25ef4c91e115953db1aa74ff46e2a");
  const mature = seq.slice(26);
  assert.equal(seq.length, 217);
  assert.equal(mature.length, 191);
  assert.equal(mature[0] + mature[190], "FF");
  for (const n of [53, 165, 182, 189]) assert.equal(mature[n-1], "C");
});

test("3HHR alpha carbon trace preserves author numbering and gaps", () => {
  assert.deepEqual(Object.values(chains).map(c => c.length), [184,195,194]);
  for (const chain of Object.values(chains)) {
    chain.forEach((row,i) => {
      assert.equal(row.length,4);
      assert.ok(row.every(Number.isFinite));
      if (i) assert.ok(row[0] > chain[i-1][0]);
    });
  }
  const present = new Set(chains.A.map(row => row[0]));
  assert.deepEqual(Array.from({length:191}, (_,i)=>i+1).filter(n=>!present.has(n)),
    [148,149,150,151,152,153,191]);
});
