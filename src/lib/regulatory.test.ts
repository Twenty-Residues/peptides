import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RegulatoryTable } from "../components/RegulatoryTable";
import { getComparison } from "./comparisons";
import { getPeptide, peptides } from "./peptides";
import { regulatoryRows } from "./regulatory";
import { STATUSES, filterRows } from "./regulatory-status";

test("the regulatory table lists every monograph once, with its record", () => {
  const rows = regulatoryRows();
  assert.deepEqual(rows.map(r => r.slug).sort(), peptides.filter(p => !p.supersededBy).map(p => p.slug).sort());
  const html = renderToStaticMarkup(createElement(RegulatoryTable, { rows }));
  for (const r of rows) {
    assert.ok(html.includes(`href="/peptides/${r.slug}"`), r.slug);
    assert.equal(r.status, getPeptide(r.slug)!.regulatory!.status);
    assert.ok(r.tier, r.slug);
  }
  const order = rows.map(r => STATUSES.findIndex(s => s.key === r.status));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
});

test("status and name filters combine", () => {
  const rows = regulatoryRows();
  assert.equal(STATUSES.reduce((n, s) => n + filterRows(rows, s.key, "").length, 0), rows.length);
  assert.deepEqual(filterRows(rows, "", " elamiPRETIDE ").map(r => r.slug), ["ss-31"]);
  assert.deepEqual(filterRows(rows, "approved", "elamipretide").map(r => r.slug), ["ss-31"]);
  assert.deepEqual(filterRows(rows, "research-only", "elamipretide"), []);
  assert.equal(filterRows(rows, "", "").length, rows.length);
});

test("the table does not send the catalog to the browser", () => {
  for (const file of ["regulatory-status.ts", "../components/RegulatoryTable.tsx"]) {
    const code = readFileSync(new URL(file, import.meta.url), "utf8");
    const imports = [...code.matchAll(/^import (?!type)[^;]*from "([^"]+)"/gm)].map(m => m[1]);
    assert.ok(imports.length);
    assert.ok(!imports.some(i => /(peptides|regulatory|compare)$/.test(i)), file);
  }
});

test("thin evidence stays labeled as thin in the December 2026 entries", () => {
  const claims = (slug: string) => getPeptide(slug)!.claims.filter(c => c.kind !== "regulatory");
  const text = (slug: string) => claims(slug).map(c => c.text).join(" ");
  // Elamipretide's only Tier 1 research claim is a negative phase 3 trial.
  const pivotal = claims("ss-31").filter(c => c.tier === 1);
  assert.equal(pivotal.length, 1);
  assert.match(pivotal[0].text, /missed both primary endpoints/);
  // Nobody received humanin in the cited human studies.
  assert.match(getPeptide("humanin")!.summary, /No study cited here gave humanin to people/);
  assert.match(text("humanin"), /Participants did not receive humanin/);
  assert.match(text("humanin"), /accelerated tumor growth/);
  assert.match(text("dsip"), /Subjective sleep quality did not change/);
  for (const slug of ["humanin", "dsip", "kisspeptin"]) assert.ok(claims(slug).every(c => c.tier > 1), slug);
});

test("the BPC-157 and TB-500 page says the pair lacks controlled human data", () => {
  const page = getComparison("bpc-157-vs-tb-500")!;
  const faq = JSON.stringify(page.faqs!.find(f => /Wolverine/.test(f.q)));
  assert.match(faq, /no controlled human trial of the two together/);
  assert.match(faq, /no better than either peptide alone/);
});

test("both monographs report the rat study of the pair and its limits", () => {
  const rat = (slug: string) => getPeptide(slug)!.claims.find(c => c.source?.href.endsWith("/42542926/"))!;
  assert.match(rat("bpc-157").text, /not significantly stronger.*no further benefit.*four tendons per group/);
  assert.match(rat("tb-500").text, /no further benefit.*no sequence.*identity is uncertain/);
  for (const slug of ["bpc-157", "tb-500"]) assert.equal(rat(slug).tier, 3);
  const gummies = getPeptide("bpc-157")!.claims.find(c => c.source?.href.endsWith("NCT07752381"))!;
  assert.equal(gummies.tier, 4);
  assert.match(gummies.text, /no posted results.*no control group/);
});
