import { test } from "node:test";
import assert from "node:assert/strict";
import * as drafts from "../src/data";
import { loadEditorial, weakestTier } from "./catalog";
import { citation, citationGap } from "./kinds";

const HOLE = "[CITATION NEEDED: a dated registry search]";
const term = drafts.glossary[0];
const load = (patch: object) => loadEditorial({ ...drafts, ...patch });

test("a citation is a fixed record or a marker that names the gap", () => {
  assert.equal(citation(HOLE, "x"), HOLE);
  assert.equal(citationGap(HOLE), "a dated registry search");
  assert.equal(citationGap({ label: "a", href: "https://example.invalid/1" }), null);
  for (const bad of ["", "TODO", "[CITATION NEEDED]", "[CITATION NEEDED: ]", null, { label: "x" },
    { label: "x", href: "http://example.invalid/1" }, { label: "x", href: "https://example.invalid/?term=x" }]) {
    assert.throws(() => citation(bad, "x"), /x/);
  }
});

test("glossary entries are definitions, with no tier", () => {
  assert.throws(() => load({ glossary: [{ ...term, tier: 1 }] }), /unknown field/);
  assert.throws(() => load({ glossary: [{ ...term, definition: "word ".repeat(31).trim() }] }), /30 words/);
});

test("glossary names, slugs and links are unambiguous", () => {
  assert.throws(() => load({ glossary: [term, term] }), /duplicate/);
  assert.throws(() => load({ glossary: [term, { ...term, slug: "other" }] }), /already names/);
  assert.throws(() => load({ glossary: [{ ...term, related: ["missing"] }] }), /unknown term/);
  assert.throws(() => load({ glossary: [{ ...term, related: [term.slug] }] }), /itself/);
  assert.throws(() => load({ glossary: [{ ...term, compounds: ["missing"] }] }), /unknown compound/);
});

test("nothing is published without an editorial review", () => {
  const published = { ...term, status: "published" };
  assert.throws(() => load({ glossary: [published] }), /editorial review/);
  assert.throws(() => load({ glossary: [{ ...published, updated: "2026-01-02", reviewed: "2026-01-01" }] }), /predates/);
  assert.equal(load({ glossary: [{ ...published, updated: "2026-01-01", reviewed: "2026-01-02" }] }).glossary[0].status, "published");
});

test("a guide needs content under every heading and unique anchors", () => {
  const guide = drafts.guides[0];
  const [section] = guide.sections;
  assert.throws(() => load({ guides: [{ ...guide, sections: [] }] }), /empty section/);
  assert.throws(() => load({ guides: [{ ...guide, sections: [{ ...section, paragraphs: [] }] }] }), /empty section/);
  assert.throws(() => load({ guides: [{ ...guide, sections: [section, section] }] }), /repeated section id/);
  assert.throws(() => load({ guides: [{ ...guide, glossary: ["missing"] }] }), /unknown term/);
});

test("a stack takes the tier of its weakest part", () => {
  assert.equal(weakestTier([2, 3]), 3);
  assert.equal(weakestTier([1, 1]), 1);
  assert.equal(weakestTier([1, null]), null);
  assert.equal(weakestTier([]), null);
  const [stack] = load({ stacks: [{ ...drafts.stacks[0], compounds: ["semaglutide", "bpc-157"] }] }).stacks;
  assert.deepEqual(stack.parts.map(p => p.tier), [1, 3]);
  assert.equal(stack.tier, 3);
});

test("a stack states its evidence gap and cannot set its own tier", () => {
  const stack = drafts.stacks[0];
  assert.throws(() => load({ stacks: [{ ...stack, evidenceGap: [] }] }), /evidence gap/);
  assert.throws(() => load({ stacks: [{ ...stack, tier: 1 }] }), /unknown field/);
  assert.throws(() => load({ stacks: [{ ...stack, compounds: ["bpc-157"] }] }), /two compounds/);
  assert.throws(() => load({ stacks: [stack, { ...stack, slug: "other", compounds: [...stack.compounds].reverse() }] }), /same compounds/);
});

test("a jurisdiction record cites every fact and dates its check", () => {
  const rule = drafts.jurisdictions[0];
  assert.throws(() => load({ jurisdictions: [{ ...rule, facts: [] }] }), /no cited facts/);
  assert.throws(() => load({ jurisdictions: [{ ...rule, facts: [{ text: "Uncited." }] }] }), /source/);
  assert.throws(() => load({ jurisdictions: [{ ...rule, checked: "2999-01-01" }] }), /future/);
  assert.throws(() => load({ jurisdictions: [{ ...rule, region: "Mars" }] }), /region/);
});
