import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { NewsCard } from "../components/NewsCard";
import { news } from "./news";
import { compactNewsCard } from "./news-card";

test("compact news cards preserve rendered copy, links, date and source counts", () => {
  for (const story of news) {
    const card = compactNewsCard(story);
    assert.equal(card.primaries + card.secondaries, story.sources.length);
    assert.equal(card.primaries, story.sources.filter(s => s.grade === "primary").length);
    assert.deepEqual(JSON.parse(JSON.stringify(card)), card);
    assert.equal(renderToStaticMarkup(createElement(NewsCard, { story: card })),
      renderToStaticMarkup(createElement(NewsCard, { story })));
    assert.ok(JSON.stringify(card).length < JSON.stringify(story).length);
  }
});
