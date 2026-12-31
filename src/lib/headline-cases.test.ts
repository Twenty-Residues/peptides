import { test } from "node:test";
import assert from "node:assert/strict";
import { cases } from "./headline-cases";
import { stops } from "./peptide-century";

test("each editorial decision pairs two drafts with a distinct later record", () => {
  assert.equal(new Set(cases.map(c => c.id)).size, 3);
  assert.equal(new Set(cases.flatMap(c => [c.source.href, c.later.source.href])).size, 6);
  for (const c of cases) {
    assert.ok(stops.includes(c.later) && c.year < c.later.year);
    assert.equal(c.choices.length, 2);
    for (const [headline, note] of c.choices) assert.ok(headline && note);
  }
});
