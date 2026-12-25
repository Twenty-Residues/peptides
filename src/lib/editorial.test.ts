import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GlossaryEntry } from "@/components/GlossaryEntry";
import { GuideArticle } from "@/components/GuideArticle";
import { JurisdictionRecord } from "@/components/JurisdictionRecord";
import { RetractionRegister } from "@/components/RetractionRegister";
import { StackRecord } from "@/components/StackRecord";
import * as drafts from "../data";
import { loadEditorial } from "../../data/catalog";
import { ComparatorPage } from "@/components/ComparatorPage";
import { comparatorPairs, publish, published, sectionMetadata, sections } from "./editorial";
import { footerNav } from "./site";

test("the footer lists exactly the sections with published records", () => {
  const all = new Set(sections().map(s => s.path));
  assert.deepEqual(
    footerNav.map(f => f.href).filter(href => all.has(href)).sort(),
    sections().filter(s => s.count).map(s => s.path).sort(),
  );
});

test("a section without published records is noindex", () => {
  for (const s of sections()) assert.equal(!!sectionMetadata(s).robots, s.count === 0);
  assert.deepEqual(sectionMetadata({ ...sections()[0], count: 0 }).robots, { index: false, follow: true });
});

test("drafts never publish", () => {
  const all = loadEditorial();
  for (const [kind, rows] of Object.entries(all)) {
    const live = new Set((published[kind as keyof typeof published] as { slug: string }[]).map(r => r.slug));
    for (const r of rows) assert.equal(live.has(r.slug), r.status === "published", `${kind}/${r.slug}`);
  }
});

test("a draft comparator lists nowhere, and a published one lists its pair", () => {
  const list = (status: string) => comparatorPairs(publish(loadEditorial({ ...drafts,
    comparators: [{ ...drafts.comparators[0], status, updated: null, reviewed: "2026-01-01" }] })));
  assert.deepEqual(list("draft"), []);
  assert.deepEqual(list("published").map(c => [c.slug, c.peptide.slug]), [["ghk-cu-vs-tretinoin", "ghk-cu"]]);
});

test("a comparator page says it is ungraded, answers the direct question and cites every passage", () => {
  for (const record of loadEditorial().comparators) {
    const html = renderToStaticMarkup(createElement(ComparatorPage, { record }));
    assert.match(html, /has no evidence tier here/);
    assert.match(html, /Has a study compared them directly\?/);
    assert.ok(html.includes(`href="/peptides/${record.peptide.slug}"`));
    const refs = html.match(/id="ref-\d+"/g) ?? [];
    for (let n = 1; n <= refs.length; n++) assert.ok(html.includes(`href="#ref-${n}"`), record.slug + n);
  }
});

test("published records do not link to drafts", () => {
  const term = { ...drafts.glossary[0], status: "draft", updated: null, reviewed: null };
  const live = { ...term, status: "published", reviewed: "2026-01-01" };
  const view = publish(loadEditorial({
    ...drafts,
    glossary: [{ ...live, related: ["other"] }, { ...term, slug: "other", term: "Other", aka: [] }],
    guides: [{ ...drafts.guides[0], status: "published", updated: null, reviewed: "2026-01-01", glossary: [term.slug, "other"] }],
  }));
  assert.deepEqual(view.glossary.map(g => g.related), [[]]);
  assert.deepEqual(view.guides.map(g => g.glossary), [[term.slug]]);
});

test("the register shows each notice once, at its own anchor, with both links", () => {
  const { register } = loadEditorial();
  const html = renderToStaticMarkup(createElement(RetractionRegister, { entries: register }));
  for (const r of register) {
    const row = html.split(`id="${r.slug}"`);
    assert.equal(row.length, 2);
    const item = row[1].slice(0, row[1].indexOf("</li>"));
    for (const href of [r.affected.href, ...r.notices.map(n => n.href), ...r.compounds.map(c => "/peptides/" + c)]) {
      assert.ok(item.includes(`href="${href}"`), r.slug + " " + href);
    }
  }
});

test("a glossary page gives the definition and links, with no tier", () => {
  const [record] = loadEditorial().glossary;
  const html = renderToStaticMarkup(createElement(GlossaryEntry, { record, terms: [{ slug: "other", term: "Other" }] }));
  assert.ok(html.includes(record.definition));
  assert.match(html, /href="\/glossary\/other"/);
  for (const c of record.compounds) assert.ok(html.includes(`href="/peptides/${c}"`));
  assert.doesNotMatch(html, /Tier \d|>T\d</);
});

test("a guide page anchors every heading and shows open citations", () => {
  const [guide] = loadEditorial().guides;
  const record = { ...guide, sections: ["a", "b", "c"].map(id => ({ id, heading: "Heading " + id,
    paragraphs: [{ text: "Text.", source: "[CITATION NEEDED: a source]" as const }] })) };
  const html = renderToStaticMarkup(createElement(GuideArticle, { record }));
  for (const { id } of record.sections) assert.ok(html.includes(`href="#${id}"`) && html.includes(`id="${id}"`));
  assert.equal(html.match(/Citation needed: a source/g)?.length, 3);
});

test("a stack page states the gap before any tier", () => {
  const [record] = loadEditorial().stacks;
  const html = renderToStaticMarkup(createElement(StackRecord, { record }));
  const gap = html.indexOf(record.evidenceGap[0].text);
  assert.ok(gap > 0 && gap < html.search(/Tier \d/));
  assert.match(html, /weakest part/);
  for (const p of record.parts) assert.ok(html.includes(`href="/peptides/${p.slug}"`));
  const ungraded = { ...record, tier: null, parts: record.parts.map(p => ({ ...p, tier: null })) };
  assert.doesNotMatch(renderToStaticMarkup(createElement(StackRecord, { record: ungraded })), /Tier \d/);
});

test("a jurisdiction page names the region, the authority and the date it was checked", () => {
  const record = loadEditorial().jurisdictions.find(j => j.slug === "us-import-alert-66-80")!;
  const html = renderToStaticMarkup(createElement(JurisdictionRecord, { record }));
  assert.match(html, /United States · FDA/);
  assert.ok(html.includes(`dateTime="${record.checked}"`));
  assert.match(html, /not legal advice/);
  assert.equal(html.match(/href="#ref-1"/g)?.length, record.facts.length);
});
