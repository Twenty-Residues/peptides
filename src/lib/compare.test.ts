import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CompareTable } from "../components/CompareTable";
import { categories } from "./categories";
import { compareGroups, compareRow, compareSort, type CompareRow } from "./compare";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import { getPeptide, snapshot } from "./peptides";
import { resolveGlance } from "./resolve-glance";

function render(row: CompareRow) {
  return renderToStaticMarkup(createElement(CompareTable, {
    group: { category: categories[0], rows: [row] },
  }));
}

test("each category reuses the same cited D1 research, trial and notice lines", () => {
  const seen = new Map<string, CompareRow>();
  for (const { rows } of compareGroups()) {
    for (const r of rows) {
      assert.ok(r.state === "current");
      if (seen.has(r.slug)) assert.equal(r, seen.get(r.slug));
      seen.set(r.slug, r);
      const p = getPeptide(r.slug)!;
      const g = resolveGlance(p, glances.find(x => x.slug === r.slug)!);
      assert.deepEqual([r.human, r.trial, r.notices], [g.human, g.trial, g.notices]);
      const html = render(r);
      assert.doesNotMatch(html, /None yet|Human-tested|<script|sourceId|reviewedWith/);
      for (const anchor of ["glance", "regulatory"]) {
        assert.ok(html.includes(`href="/peptides/${r.slug}#${anchor}"`));
      }
      const expected = [g.human, g.trial, ...g.notices].flatMap(line =>
        line.citations.map(n => `/peptides/${r.slug}#ref-${n}`));
      assert.deepEqual([...html.matchAll(/href="([^"]+#ref-\d+)"/g)].map(m => m[1]), expected);
    }
  }
});

test("zero Tier 1–2 claims can coexist with human research", () => {
  for (const [slug, text] of [
    ["aod-9604", "502 adults"], ["bpc-157", "two-person IV"],
    ["selank", "62 patients"], ["semax", "110 people"],
  ]) {
    const row = compareRow(getPeptide(slug)!);
    assert.ok(row.state === "current");
    assert.equal(row.humanClaims, 0);
    assert.ok(render(row).includes(text));
  }
  const html = render(compareRow(getPeptide("mots-c")!));
  assert.match(html, /naturally occurring MOTS-c/);
  assert.match(html, /no posted results/);
});

test("ETASS drops out of comparison sorting without moving TESTS or its correction", () => {
  const p = getPeptide("thymosin-alpha-1")!;
  const row = compareRow(p);
  assert.ok(row.state === "current");
  assert.equal(row.floor, 1);
  assert.equal(row.humanClaims, 11);
  assert.equal(snapshot(p).humanClaims, 12);
  assert.match(row.trial.text, /no clear survival benefit/);
  const refs = monographReferences(p);
  assert.match(refs[row.notices[0].citations[0] - 1].href, /PMC12123687/);
  assert.match(render(row), /Publication history/);
});

test("the Dihexa notices stay separate and a retracted study cannot raise the tier", () => {
  const p = getPeptide("dihexa")!;
  const retraction = glances.find(g => g.slug === p.slug)!.notices!.find(n => n.kind === "retraction")!;
  const row = compareRow({ ...p, claims: [...p.claims, {
    text: "Retracted", tier: 1, source: { label: "Original", href: retraction.affected },
  }] });
  assert.ok(row.state === "current");
  // Tier 2 comes from the LIFT-AD trial of fosgonimeton, not from the retracted Tier 1 claim.
  assert.equal(row.floor, 2);
  assert.equal(row.humanClaims, 1);
  assert.equal(row.notices.length, 2);
  assert.match(render(row).replace(/<[^>]+>/g, ""), /notice of concern/);
  assert.match(render(row), /retracted the separate 2014/);
});

test("inactive rows show no badge or stale summary and follow current rows", () => {
  const p = getPeptide("kpv")!;
  const replacement = { href: "/news/example", note: "Updated evidence" };
  const inactive = compareRow({ ...p, supersededBy: replacement });
  const missing = compareRow({ ...p, slug: "missing" });
  const current = compareRow(p, "2099-01-01");
  assert.match(render(current), /Review overdue/);
  assert.match(render(inactive), /href="\/news\/example">Updated evidence/);
  assert.match(render(missing), /Evidence summary unavailable/);
  for (const row of [inactive, missing]) {
    assert.doesNotMatch(render(row), /Strongest claim|#glance|#ref-/);
    assert.ok(compareSort(row, current) > 0);
  }
  assert.throws(() => compareRow({ ...p, reviewed: "2000-01-01" }), /review date/);
});
