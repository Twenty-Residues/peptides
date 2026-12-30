import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import ComparePage from "../app/compare/page";
import CatalogPage from "../app/peptides/page";
import { peptides } from "./peptides";
import { selectionUrl, validPicks } from "./selection";

const ids = ["tirzepatide", "semaglutide", "dihexa", "ghk-cu"];
test("comparison URLs keep order and exclude invalid sets", () => {
  for (const path of ["/peptides", "/compare"] as const) {
    const url = new URL(selectionUrl(path, ids), "https://peptides.info");
    assert.deepEqual(validPicks(url.searchParams.getAll("pick"), peptides), ids);
    assert.deepEqual([...url.searchParams.keys()], ids.map(() => "pick"));
  }
  for (const bad of [["unknown", ids[0]], [ids[0], ids[0]], [...ids, "kpv"]]) {
    assert.deepEqual(validPicks(bad, peptides), []);
  }
});

test("shared selections preserve source links, publication notices and molecular identity", async () => {
  for (const size of [2, 3, 4]) {
    const pick = ids.slice(0, size);
    const html = renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve({ pick }) }));
    assert.match(html, /semaglutide#ref-\d+/);
    assert.match(html, /semaglutide#regulatory/);
    assert.match(html, /semaglutide#molecular-identity/);
    assert.ok(html.indexOf("Tirzepatide") < html.indexOf("Semaglutide"));
    assert.equal(html.includes("dihexa#ref-"), size >= 3);
    if (size >= 3) assert.match(html, /Publication history/);
    if (size === 4) assert.match(html, /Prezatide copper/);
    const edit = renderToStaticMarkup(await CatalogPage({ searchParams: Promise.resolve({ pick }) }));
    assert.equal(edit.match(/checked=""/g)?.length, size);
    assert.match(edit, /href="\/compare\?pick=tirzepatide&amp;pick=semaglutide/);
  }
});

test("incomplete comparisons keep the full group directory", async () => {
  const html = renderToStaticMarkup(await ComparePage({ searchParams: Promise.resolve({ pick: "kpv" }) }));
  assert.match(html, /id="head-to-head"/);
  assert.doesNotMatch(html, /class="comparison-sheet"/);
});
