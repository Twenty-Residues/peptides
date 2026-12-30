import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Header } from "../components/Header";
import { buildSearchIndex } from "./search";

test("one primary navigation and one search control serve all screen sizes", () => {
  const html = renderToStaticMarkup(createElement(Header));
  assert.deepEqual(
    [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m => m[1]),
    ["#main", "/", "/peptides", "/compare", "/atlas"],
  );
  assert.equal(html.match(/<nav\b/g)?.length, 1);
  assert.equal(html.match(/aria-haspopup="dialog"/g)?.length, 1);
  assert.match(html, /action="\/#home-q"/);
});

test("each primary destination remains a unique page in site search", () => {
  const pages = buildSearchIndex().filter(entry => entry.kind === "page");
  for (const href of ["/peptides", "/compare", "/atlas"]) {
    assert.equal(pages.filter(entry => entry.href === href).length, 1, href);
  }
});
