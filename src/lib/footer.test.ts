import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Footer } from "../components/Footer";
import { categories } from "./categories";
import { editorial, footerNav, primaryNav } from "./site";

test("footer retains every destination exactly once in server HTML", () => {
  const html = renderToStaticMarkup(createElement(Footer));
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m => m[1]);
  const expected = new Set([
    "/",
    ...[...primaryNav(), ...footerNav].map(item => item.href),
    ...categories.map(({ slug }) => `/peptides?category=${slug}`),
    `mailto:${editorial.contact}`,
    "#top",
  ]);
  assert.deepEqual(links.sort(), [...expected].sort());
});

test("the closed directory leaves core tools, policies and the disclaimer visible", () => {
  const html = renderToStaticMarkup(createElement(Footer));
  assert.match(html, /<details><summary>/);
  const visible = html.replace(/<details>.*?<\/details>/s, "");
  for (const href of [
    "/peptides", "/compare", "/atlas", "/methodology",
    "/about", "/privacy", "/terms", `mailto:${editorial.contact}`, "#top",
  ]) {
    assert.ok(visible.includes(`href="${href}"`), href);
  }
  assert.match(visible, /role="note"/);
});
