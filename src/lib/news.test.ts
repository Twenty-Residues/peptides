import { test } from "node:test";
import assert from "node:assert/strict";
import { getPeptide } from "./peptides";
import { cardTitle, news } from "./news";
import { headlineSize } from "./og-headline";

test("short titles stay short and differ from the title", () => {
  for (const n of news) {
    if (n.shortTitle === undefined) continue;
    assert.ok(n.shortTitle.trim().length > 0, `${n.slug}: empty shortTitle`);
    assert.ok(n.shortTitle.length <= 80, `${n.slug}: shortTitle is ${n.shortTitle.length} chars`);
    assert.ok(n.shortTitle.length < n.title.length, `${n.slug}: shortTitle is not shorter`);
  }
});

test("every long headline has a short title", () => {
  for (const n of news) {
    if (n.title.length > 90) assert.ok(n.shortTitle, `${n.slug}: ${n.title.length}-char title, no shortTitle`);
  }
});

test("cardTitle falls back to the full title", () => {
  assert.equal(cardTitle({ title: "Full" }), "Full");
  assert.equal(cardTitle({ title: "Full", shortTitle: "Short" }), "Short");
});

test("OG headline steps 62 → 50 → 42 at 90 and 140 characters", () => {
  assert.equal(headlineSize("x".repeat(90)), 62);
  assert.equal(headlineSize("x".repeat(91)), 50);
  assert.equal(headlineSize("x".repeat(140)), 50);
  assert.equal(headlineSize("x".repeat(141)), 42);
  for (const n of news) assert.ok(cardTitle(n).length <= 140, `${n.slug}: card headline over 140 chars`);
});

test("bremelanotide coverage cites the current label alongside the primary records", () => {
  const entry = getPeptide("bremelanotide")!;
  const label = entry.regulatory!.source!.href;
  assert.match(label, /210557s005lbl\.pdf$/);
  assert.equal(entry.sequence?.source?.href, label);
  for (const slug of [
    "vyleesi-bremelanotide-lactation-label-2026",
    "bremelanotide-reconnect-desire-distress-sexual-events",
    "fda-warning-letters-five-peptide-sellers-august-2026",
  ]) {
    const story = news.find(n => n.slug === slug)!;
    assert.ok(story.compounds.includes(entry.slug));
    assert.ok(story.newsReflected?.bremelanotide);
    assert.ok(story.sources.some(s => s.grade === "primary" && s.href === label));
  }
});

test("RECONNECT story identifies the uncontrolled extension and attrition", () => {
  const story = news.find(n => n.slug.startsWith("bremelanotide-reconnect"))!;
  assert.ok(story.sources.some(s => s.href.endsWith("/31599847/")));
  assert.match(story.documented.join(" "), /52-week open-label.*684.*272.*no placebo group/);
});

test("the knee story uses the monograph's TRIUMPH-4 safety counts and registry", () => {
  const story = news.find(n => n.slug.startsWith("retatrutide-knee-"))!;
  const row = getPeptide("retatrutide")!.safety!.find(r => r.source?.href.endsWith("NCT05931367"))!;
  assert.ok(story.documented.includes(row.text));
  assert.ok(story.sources.some(s => s.href === row.source!.href));
});
