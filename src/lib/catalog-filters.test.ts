import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CatalogPage from "../app/peptides/page";
import { catalogHref, filterCatalog, readFilters } from "./catalog-filters";
import { catalogCard } from "./discovery";
import { getPeptide, peptides } from "./peptides";
import { categories, inCategory } from "./categories";
import { molecularRecord } from "./molecular-records";
import { parseSequence } from "./sequence";
import { PeptideCard } from "../components/PeptideCard";

const cards = peptides.map(catalogCard);

test("shared filters preserve first values, encode queries, and omit defaults", () => {
  assert.equal(catalogHref(readFilters({ category: "missing", tier: "01", sort: "bad", q: " " })), "/peptides");
  const filters = readFilters({
    category: ["metabolic", "repair"], tier: ["1", "4"],
    sort: ["name", "other"], q: ["  GLP-1 & GIP  ", "ignore"],
  });
  const url = catalogHref(filters);
  assert.equal(url, "/peptides?q=GLP-1+%26+GIP&category=metabolic&tier=1&sort=name");
  assert.deepEqual(readFilters(Object.fromEntries(new URL(url, "https://peptides.info").searchParams)), filters);
});

test("category, current evidence tier and sort intersect without changing the source array", () => {
  const order = cards.map(c => c.slug);
  for (const category of categories) {
    for (const tier of [1, 2, 3, 4]) {
      const filters = readFilters({ category: category.slug, tier: String(tier), sort: "name" });
      const expected = cards.filter(p => inCategory(p, category) && p.floor === tier)
        .sort((a, b) => a.name.localeCompare(b.name, "en"));
      assert.deepEqual(filterCatalog(cards, filters), expected);
    }
  }
  assert.deepEqual(cards.map(c => c.slug), order);
  assert.equal(filterCatalog(cards, readFilters({ q: "semaglutide", category: "metabolic" }))[0].slug, "semaglutide");
  assert.equal(filterCatalog(cards, readFilters({ q: "semaglutide", category: "repair" })).length, 0);
});

test("shared catalog pages render exactly the selected profiles before hydration", async () => {
  const params = { category: "metabolic", tier: "1", sort: "name" };
  const html = renderToStaticMarkup(await CatalogPage({ searchParams: Promise.resolve(params) }));
  const links = [...html.matchAll(/href="\/peptides\/([^"]+)"/g)].map(m => m[1]);
  const expected = filterCatalog(cards, readFilters(params)).map(c => c.slug);
  assert.ok(expected.length > 0);
  assert.deepEqual(links, expected);
});

test("catalog cards expose only supported identity facts, including accessible residue counts", () => {
  for (const p of peptides) {
    const card = catalogCard(p);
    const identity = molecularRecord(p.slug, p.sequence);
    const sequence = p.sequence && parseSequence(p.sequence.residues);
    const count = identity?.residueCount ?? (sequence && sequence.kind !== "prose" ? sequence.residues.length : null);
    const html = renderToStaticMarkup(createElement(PeptideCard, { p: card }));
    assert.equal(card.molecule?.count ?? null, count, p.slug);
    if (count) assert.ok(html.includes(`${count} residues`), p.slug);
    if (identity) assert.ok(html.includes(identity.form), p.slug);
    assert.doesNotMatch(JSON.stringify(card), /coordinateSha256|imageSha256|sequenceNote/);
  }
  const p = getPeptide("semaglutide")!;
  assert.equal(catalogCard({ ...p, sequence: { ...p.sequence!, note: "different" } }).molecule, null);
});
