import { test } from "node:test";
import assert from "node:assert/strict";
import { getPeptide, peptides } from "./peptides";
import { relatedPeptides, sharedTopics } from "./related";

test("each monograph has three distinct peers with an explicit connection", () => {
  for (const p of peptides) {
    const peers = relatedPeptides(p);
    assert.equal(new Set(peers.map(q => q.slug)).size, 3, p.slug);
    for (const q of peers) {
      assert.notEqual(p.slug, q.slug);
      assert.ok(sharedTopics(p, q)[0].label, p.slug + " and " + q.slug);
    }
  }
});

test("approval, investigational status and frontier tags cannot create a link", () => {
  for (const [a, b] of [["bremelanotide", "semaglutide"], ["epithalon", "melanotan-ii"],
    ["semax", "thymosin-alpha-1"], ["bpc-157", "retatrutide"]]) {
    assert.deepEqual(sharedTopics(getPeptide(a)!, getPeptide(b)!), []);
  }
});

test("thymosin beta-4 and its fragment point to each other", () => {
  for (const [a, b] of [["tb-500", "thymosin-beta-4"], ["thymosin-beta-4", "tb-500"]])
    assert.ok(relatedPeptides(getPeptide(a)!).some(q => q.slug === b));
});
