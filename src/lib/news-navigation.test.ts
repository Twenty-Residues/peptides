import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import NewsIndex from "../app/news/page";
import { sortedNews } from "./news";

test("news category links target the first matching story, including the lead", () => {
  const html = renderToStaticMarkup(NewsIndex());
  const stories = sortedNews();
  for (const category of new Set(stories.map(s => s.category))) {
    const first = stories.find(s => s.category === category)!;
    assert.ok(html.includes(`href="/news#${category}"`));
    const parts = html.split(` id="${category}"`);
    assert.equal(parts.length, 2, category);
    assert.equal(parts[1].match(/href="(\/news\/[^"]+)"/)?.[1], `/news/${first.slug}`);
  }
});
