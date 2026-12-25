import { test } from "node:test";
import assert from "node:assert/strict";
import * as drafts from "../src/data";
import { glances } from "../src/lib/glances";
import { peptides, type Contraindication } from "../src/lib/peptides";
import { loadEditorial, weakestTier } from "./catalog";
import { checkContraindications, citation, citationGap } from "./kinds";

const HOLE = "[CITATION NEEDED: a dated registry search]";
// Fixed here so publishing a fixture cannot change what the tests assert.
const term = { ...drafts.glossary[0], status: "draft", updated: null, reviewed: null };
// The real guides link to real terms, so a stand-in glossary loads without them.
const load = (patch: object) =>
  loadEditorial({ ...drafts, ...("glossary" in patch && { guides: [] }), ...patch });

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

test("a comparator is ungraded, paired with one peptide and free of amounts", () => {
  const c = { ...drafts.comparators[0], status: "draft", updated: null, reviewed: null };
  const one = (patch: object) => load({ comparators: [{ ...c, ...patch }] });
  const [view] = one({}).comparators;
  assert.equal(view.page, "ghk-cu-vs-tretinoin");
  assert.equal(view.shared.length, 2);
  assert.throws(() => one({ tier: 1 }), /unknown field/);
  assert.throws(() => one({ slug: "bpc-157" }), /catalog peptide/);
  assert.throws(() => one({ compounds: ["ghk-cu", "bpc-157"] }), /exactly one/);
  assert.throws(() => one({ topics: [c.topics[0]] }), /two shared/);
  assert.throws(() => one({ direct: [] }), /missing direct/);
  assert.throws(() => one({ hook: [{ text: "Uncited.", source: null }] }), /comparators/);
  for (const text of ["They took 15 g daily.", "It cost $90."])
    assert.throws(() => one({ hook: [{ ...c.hook[0], text }] }), /amount or price/);
  assert.throws(() => one({ status: "published" }), /editorial review/);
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

test("the register carries every monograph notice without a second copy", () => {
  const { register } = loadEditorial();
  const notices = glances.flatMap(g => (g.notices ?? []).map(n => ({ ...n, slug: g.slug })));
  assert.ok(notices.length);
  for (const n of notices) {
    const row = register.find(r => r.kind === n.kind && r.affected.href === n.affected)!;
    assert.equal(row.from, "monograph");
    assert.ok(row.compounds.includes(n.slug));
    assert.ok(row.notices.length && row.notices.every(s => s.href !== n.affected));
  }
  assert.equal(new Set(register.map(r => r.slug)).size, register.length);
});

test("an authored notice is new, separately cited and named after its paper", () => {
  const entry = drafts.register[0];
  const { kind, affected } = glances.flatMap(g => g.notices ?? [])[0];
  const copy = { ...entry, kind, affected: { label: "Paper", href: affected }, slug: `${kind}-${affected.match(/(\w+)\/?$/)![1].toLowerCase()}` };
  assert.throws(() => load({ register: [copy] }), /already recorded/);
  assert.throws(() => load({ register: [{ ...entry, slug: "other" }] }), /expected slug/);
  assert.throws(() => load({ register: [{ ...entry, notices: [] }] }), /no notice/);
  assert.throws(() => load({ register: [{ ...entry, notices: [entry.affected] }] }), /own notice/);
});

// The fixture stays here: adding the block to a live monograph changes signed-off content.
test("contraindications cite a record or name the gap", () => {
  const label = peptides.find(p => p.slug === "semaglutide")!.safety![0].source!;
  const listed: Contraindication = {
    basis: "label", source: label,
    text: "The label lists a personal or family history of medullary thyroid carcinoma, and MEN 2.",
  };
  const silent: Contraindication = {
    basis: "unresolved", source: "[CITATION NEEDED: any human study reporting who was excluded]",
    text: "No record cited here says who should avoid it.",
  };
  const check = (rows: unknown) => checkContraindications([{ slug: "fixture", contraindications: rows as Contraindication[] }]);
  check([listed, silent]);
  check(undefined);
  assert.throws(() => check([]), /empty/);
  assert.throws(() => check([{ ...listed, source: silent.source }]), /go together/);
  assert.throws(() => check([{ ...silent, source: label }]), /go together/);
  assert.throws(() => check([{ ...listed, source: undefined }]), /source/);
});
