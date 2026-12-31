import { test } from "node:test";
import assert from "node:assert/strict";
import sitemap from "../src/app/sitemap";
import { comparisons } from "../src/lib/comparisons";
import { sections } from "../src/lib/editorial";
import { news } from "../src/lib/news";
import { reviews } from "./reviews";
import { loadData } from "./catalog";

test("comparison dates come only from the pair's own editorial record", () => {
  const data = loadData();
  for (const r of reviews) {
    const slug = r.pair.join("-vs-");
    const page = comparisons.find(c => c.slug === slug)!;
    const row = data.comparisons.find(c => c.slug === slug)!;
    assert.equal(page.updated, r.updated, slug);
    assert.equal(row.reviewed_at, r.reviewed ?? null, slug);
    assert.equal(row.updated_at, r.updated ?? null, slug);
    assert.equal(row.medically_reviewed_at, r.reviewedBy?.date ?? null, slug);
  }
});

test("sitemap modification dates exclude reviews and use publication only for unrevised news", () => {
  const urls = sitemap();
  for (const [path, updated] of [
    ...reviews.map(r => ["/compare/" + r.pair.join("-vs-"), r.updated] as const),
    ...news.map(n => ["/news/" + n.slug, n.updated ?? n.published] as const),
  ]) {
    const entry = urls.find(u => u.url.endsWith(path));
    assert.ok(entry, path);
    assert.equal(entry.lastModified?.valueOf(), updated ? Date.parse(updated) : undefined, path);
  }
});

test("listing dates reflect the latest published content and omit undated lists", () => {
  const urls = sitemap();
  function check(path: string, dates: (string | null | undefined)[]) {
    const entry = urls.find(u => new URL(u.url).pathname === path);
    assert.ok(entry, path);
    const latest = dates.filter((d): d is string => !!d).sort().at(-1);
    assert.equal(entry.lastModified?.valueOf(), latest ? Date.parse(latest) : undefined, path);
  }
  check("/news", news.map(n => n.updated ?? n.published));
  for (const section of sections().filter(s => s.count)) {
    check(section.path, section.entries.map(e => e.updated));
  }
});
