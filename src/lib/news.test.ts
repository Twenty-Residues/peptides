import { test } from "node:test";
import assert from "node:assert/strict";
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
