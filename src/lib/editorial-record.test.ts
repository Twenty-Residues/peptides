import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Passages, pageSources, RecordPage, SourceList, type Passage } from "@/components/EditorialRecord";

const a = { label: "First record", href: "https://example.invalid/1" };
const b = { label: "Second record", href: "https://example.invalid/2" };
const items: Passage[] = [
  { text: "One.", source: a },
  { text: "Two.", source: "[CITATION NEEDED: a dated registry search]" },
  { text: "Three.", source: b },
  { text: "Four.", source: a },
  { text: "Five.", source: null },
];

test("a citation marker is visible, names the gap and is not counted as a source", () => {
  const refs = pageSources(items);
  assert.deepEqual(refs, [a, b]);
  const html = renderToStaticMarkup(createElement(Passages, { items, refs }));
  assert.match(html, /Two\.<!-- --> <span|Two\. <span/);
  assert.match(html, /Citation needed: a dated registry search/);
  assert.doesNotMatch(html, /\[CITATION/);
  assert.deepEqual([...html.matchAll(/href="#ref-(\d+)"/g)].map(m => m[1]), ["1", "2", "1"]);
});

test("every citation number lands on its record", () => {
  const refs = pageSources(items);
  const html = renderToStaticMarkup(createElement(SourceList, { refs }));
  assert.match(html, /id="ref-1"[^>]*>.*First record.*id="ref-2"[^>]*>.*Second record/);
  assert.equal(renderToStaticMarkup(createElement(SourceList, { refs: [] })), "");
  assert.throws(() => renderToStaticMarkup(createElement(Passages, { items, refs: [a] })), /Uncited/);
});

test("the visible trail and the structured trail agree", () => {
  const html = renderToStaticMarkup(createElement(RecordPage, {
    title: "Title", trail: [{ name: "Section", path: "/section" }, { name: "</script>", path: "/section/x" }],
  }, null));
  assert.equal(html.match(/<\/script>/g)?.length, 1);
  assert.match(html, /href="\/".*href="\/section".*aria-current="page"/);
  assert.match(html, /"position":3/);
});
