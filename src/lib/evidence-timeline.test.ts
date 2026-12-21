import assert from "node:assert/strict";
import { test } from "node:test";
import { historySnapshot } from "../components/EvidenceHistory";
import { resolveTimeline, timelines } from "./evidence-timeline";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides } from "./peptides";

test("only the three timelines replace D4 presentation, keeping each archive", () => {
  const expected: Record<string, string[]> = {
    semaglutide: ["2021", "2022", "2023", "2026-05"],
    "thymosin-alpha-1": ["2013", "2025-01-15", "2025-05-30"],
    dihexa: ["2013", "2014", "2021", "2021", "2025"],
  };
  for (const p of peptides) {
    const { html, date } = historySnapshot(p)!;
    assert.ok(html.includes("Entry updated") && p.changelog!.some(n => n.date === date));
    assert.equal(html.includes("data-timeline"), !!expected[p.slug]);
    assert.deepEqual(resolveTimeline(p)?.map(e => e.date), expected[p.slug]);
    assert.doesNotMatch(html, /<script|onclick/);
  }
  assert.match(historySnapshot(getPeptide("ll-37")!)!.html, /Excluded study NCT05608187/);
});

test("affected papers retain their own notices, even when sources move", () => {
  const p = getPeptide("dihexa")!;
  const next = { ...p, claims: [...p.claims].reverse() };
  const refs = monographReferences(next);
  const rows = resolveTimeline(next)!;
  assert.deepEqual(rows.map(r => r.warning), [true, true, true, false, true]);
  assert.deepEqual(rows.map(r => r.citations.map(n => refs[n - 1].href.split("/").at(-2))), [
    ["23055539", "34551989"], ["40312093"], ["34551989"], ["34827486"], ["40312093"],
  ]);
  const bad = timelines.dihexa!.map(e => e.action === "concern" ? { ...e, target: "25187433" as const } : e);
  assert.throws(() => resolveTimeline(p, bad), /notice target/);
});

test("ETASS points forward to TESTS and the correction stays with TESTS", () => {
  const p = getPeptide("thymosin-alpha-1")!;
  const rows = resolveTimeline(p)!;
  assert.equal(rows[0].replacedBy, rows[1].source);
  assert.equal(rows[2].target, rows[1].source);
  assert.ok(rows[1].citations.includes(rows[2].citations[0]));
  assert.throws(() => resolveTimeline(p, timelines[p.slug]!.slice(1)), /history links/);
});

test("invalid ordering, duplicate sources, stale reviews and unsupported findings fail", () => {
  const p = getPeptide("semaglutide")!;
  const rows = timelines.semaglutide!;
  assert.throws(() => resolveTimeline(p, [...rows].reverse()), /date/);
  assert.throws(() => resolveTimeline(p, [...rows, rows[0]]), /duplicate/);
  assert.throws(() => resolveTimeline({ ...p, reviewed: "2026-12-20" }), /review/);
  assert.throws(() => resolveTimeline({ ...p, claims: p.claims.map(c => ({ ...c, text: "" })) }), /support/);
});
