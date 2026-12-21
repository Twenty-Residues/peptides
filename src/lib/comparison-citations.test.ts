import { requireSource } from "../../data/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildComparison, comparisons, getComparison } from "./comparisons";
import { narrativeFields, reviews, type Passage } from "../../data/reviews";

test("each comparison narrative and FAQ reconstructs its text with local citations", () => {
  for (const c of comparisons) {
    function check(text: string, claims: Passage) {
      assert.ok(claims.length, c.slug);
      assert.equal(claims.map(part => part.text).join(" "), text, c.slug);
      for (const part of claims) {
        assert.ok(part.text.trim() && part.keys.length, c.slug);
        for (const key of part.keys) {
          const source = c.sources[c.referenceNumbers[key] - 1];
          assert.ok(source, c.slug + " missing " + key);
          assert.ok(source.href.includes("/" + key), source.href);
          assert.equal(new URL(source.href).protocol, "https:");
          assert.doesNotMatch(source.href, /[?&]term=|\/search\b/);
        }
      }
    }
    for (const field of narrativeFields) check(c[field], c.passages[field]);
    for (const faq of c.faqs ?? []) check(faq.a, faq.claims);
    for (const row of c.differences) {
      assert.ok(row.source, c.slug);
      for (const source of [row.source, row.second]) {
        if (source) assert.ok(c.sources.some(s => s.href === source.href), c.slug);
      }
    }
  }
});

test("the placebo and head-to-head studies stay distinct from indirect comparisons", () => {
  const direct = getComparison("semaglutide-vs-tirzepatide")!;
  assert.deepEqual(direct.passages.focusA[0].keys, ["37952131"]);
  assert.deepEqual(direct.passages.focusB[0].keys, ["40353578"]);
  const indirect = getComparison("tirzepatide-vs-retatrutide")!.faqs![0];
  assert.match(indirect.a, /Neither trial randomized/);
  assert.deepEqual(indirect.claims[0].keys, ["35658024", "42814954"]);
});

test("negative findings and limits remain explicit beside the relevant evidence", () => {
  const meal = getComparison("ipamorelin-vs-ghrp-6")!.passages.focusA[0];
  assert.match(meal.text, /no significant improvement/);
  assert.deepEqual(meal.keys, ["25331030"]);
  const tendon = getComparison("bpc-157-vs-tb-500")!;
  assert.match(tendon.combination, /no additive effect/);
  assert.match(tendon.combination, /no human combination safety data/);
  assert.deepEqual(tendon.passages.combination[0].keys, ["42542926"]);
  assert.match(tendon.summary, /cannot settle/);
  assert.match(getComparison("hexarelin-vs-ghrp-2")!.focusA, /remained uncertain/);
  assert.match(getComparison("hexarelin-vs-ghrp-6")!.focusA, /without a measured change/);
});

test("incomplete identifiers and empty citation lists cannot silently resolve", () => {
  const pair = reviews[0];
  const withKeys = (keys: string[]) => buildComparison({
    ...pair, passages: { ...pair.passages, focusA: [{ text: pair.focusA, keys }] },
  });
  assert.throws(() => withKeys(["37952"]), /missing source/);
  assert.throws(() => withKeys([""]), /missing source/);
  assert.throws(() => withKeys([]), /uncited claim/);
});

test("tesamorelin keeps SV for the table and WR for the narrative, with stable numbering", () => {
  const c = getComparison("tesamorelin-vs-cjc-1295")!;
  assert.match(c.sources[0].href, /022505s020lbl\.pdf$/);
  assert.equal(c.referenceNumbers["022505s020"], 1);
  assert.match(c.sources[2].href, /022505s018lbl\.pdf$/);
  for (const row of c.differences) {
    assert.ok([row.source, row.second].some(s => s?.href === c.sources[2].href), row.aspect);
  }
});

test("a path component or a label filename is not an authored source key", () => {
  const review = reviews[0];
  for (const key of ["2026", "label", "215256s031,218316s00lbl.pdf"]) {
    assert.throws(() => buildComparison({ ...review, records: [key] }), /missing source/);
  }
});

test("source identity survives label edits and rejects lookalike URLs", () => {
  const record = { label: "Revised title", href: "https://pubmed.ncbi.nlm.nih.gov/37952131/" };
  const wrongHost = { label: "SELECT", href: "https://example.invalid/37952131/" };
  assert.equal(requireSource([wrongHost, record], "37952131", "pair"), record);
  assert.throws(() => requireSource([wrongHost], "37952131", "pair"), /missing source/);
  const [wr, , sv] = getComparison("tesamorelin-vs-cjc-1295")!.sources;
  assert.equal(requireSource([sv, wr], "022505s020", "pair"), wr);
  assert.throws(() => requireSource([sv], "022505s020", "pair"), /missing source/);
});
