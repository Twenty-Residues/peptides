import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../app/page";
import { categories } from "./categories";
import { citedRecords, claimCounts } from "./dataset";
import { peptides } from "./peptides";

const html = renderToStaticMarkup(createElement(Home));

test("homepage exposes the three research tools and all topic filters", () => {
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const tools = html.match(/<nav aria-label="Research tools".*?<\/nav>/s)?.[0] ?? "";
  for (const path of ["/atlas", "/receptors", "/structures", "/software"]) {
    assert.ok(tools.includes(`href="${path}"`), path);
  }
  for (const { slug } of categories) {
    assert.ok(html.includes(`href="/peptides?category=${slug}"`), slug);
  }
  assert.equal(html.match(/href="\/map"/g)?.length, 1);
});

test("the header fallback still submits a catalog query without JavaScript", () => {
  const form = html.match(/<form\b[^>]*role="search".*?<\/form>/s)?.[0] ?? "";
  assert.match(form, /action="\/peptides"/);
  assert.match(form, /method="get"/i);
  assert.match(form, /<input\b[^>]*id="home-q"[^>]*name="q"/);
  assert.equal(html.match(/id="home-q"/g)?.length, 1);
});

test("homepage counts agree with the catalog and open dataset", () => {
  const { all } = claimCounts();
  assert.ok(html.includes(`<dt>Peptides</dt><dd>${peptides.length}</dd>`));
  assert.ok(html.includes(`<dt>Claims</dt><dd>${all}</dd>`));
  assert.ok(html.includes(`<dt>Cited records</dt><dd>${citedRecords()}</dd>`));
});
