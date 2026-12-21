import assert from "node:assert/strict";
import { test } from "node:test";
import { pairEvidence } from "../components/PairEvidence";
import { comparisons, pairOf } from "./comparisons";
import { glances } from "./glances";
import { resolveGlance } from "./resolve-glance";

test("all pairs retain member order and each monograph's own citations", () => {
  for (const c of comparisons) {
    const pair = pairOf(c);
    const { members, evidenceHtml } = pairEvidence(pair);
    assert.deepEqual(members.map(m => m.slug), c.pair);
    assert.doesNotMatch(evidenceHtml, /<script|sourceId|reviewedWith|Human-tested/);
    const lines = pair.map(p => resolveGlance(p, glances.find(g => g.slug === p.slug)!));
    const expected: string[] = [];
    for (const key of ["human", "trial", "longTerm", "reproduction", "interactions"] as const) {
      for (const [i, g] of lines.entries()) {
        for (const line of [g[key], ...(key === "trial" ? g.notices : [])]) {
          for (const n of line.citations) expected.push(`/peptides/${pair[i].slug}#ref-${n}`);
        }
      }
    }
    assert.deepEqual([...evidenceHtml.matchAll(/href="([^"]+#ref-\d+)"/g)].map(m => m[1]), expected);
  }
});

test("pair evidence escapes names and keeps superseded claims out of the claim cards", () => {
  const [a,b] = pairOf(comparisons[0]);
  const archived = { text: "Archived", tier: 1 as const, supersededBy: { href: "/news/example", note: "Updated" } };
  const { members, evidenceHtml } = pairEvidence([
    { ...a, name: "<script>", claims: [...a.claims, archived] }, b,
  ]);
  assert.match(evidenceHtml, /&lt;script&gt;/);
  assert.ok(!members[0].claims.includes(archived));
  assert.throws(() => pairEvidence([{ ...a, reviewed: "2000-01-01" }, b]), /review date/);
});
