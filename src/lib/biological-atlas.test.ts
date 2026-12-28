import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BiologicalAtlas from "../app/atlas/page";
import { GET } from "../app/data/biological-atlas.json/route";
import { atlasFamilies, atlasFamilyFor, atlasRows, atlasSelections } from "./biological-atlas";
import { claimRows } from "./dataset";
import { peptides } from "./peptides";
import { site } from "./site";

test("atlas is a complete nonduplicated catalog navigation layer", () => {
  const rows = atlasRows();
  assert.equal(rows.length, peptides.length);
  assert.deepEqual(rows.map(r => r.slug).sort(), peptides.map(p => p.slug).sort());
  for (const r of rows) {
    assert.equal(atlasFamilyFor(r.slug)?.id, r.family);
    assert.ok(atlasFamilies.some(f => f.id === r.family));
  }
});

test("every atlas row resolves to original mechanism and registered claim provenance", async () => {
  const current = claimRows();
  const { data, rows } = await GET().json();
  assert.equal(rows, peptides.length);
  assert.deepEqual(data, atlasRows());
  for (const r of atlasRows()) {
    const claim = current.find(c => c.claim_id === r.claim_id)!;
    assert.equal(r.claim_url, claim.claim_url);
    assert.equal(r.claim_revision, claim.revision);
    assert.equal(r.claim_text, claim.claim);
    assert.equal(r.source_url, claim.source_url);
    assert.equal(r.mechanism, peptides.find(p => p.slug === r.slug)?.mechanism);
    assert.equal(r.atlas_url, site.url + "/atlas#" + r.slug);
  }
});

test("taxonomy separates related but noninterchangeable compounds and historical proposals", () => {
  const rows = atlasRows();
  const find = (slug: string) => rows.find(r => r.slug === slug)!;
  assert.notEqual(find("kpv").family, find("afamelanotide").family);
  assert.notEqual(find("tb-500").relation, find("thymosin-beta-4").relation);
  assert.notEqual(find("aod-9604").relation, find("tesamorelin").relation);
  assert.notEqual(find("cagrilintide").relation, find("semaglutide").relation);
  assert.equal(find("dihexa").relation, "Retracted hypothesis");
  assert.match(find("dihexa").claim_text, /retracted/);
  assert.equal(find("dsip").relation, "Unresolved");
});

test("atlas rejects coverage, source and mechanism drift rather than relabeling silently", () => {
  const first = atlasSelections[0];
  assert.throws(() => atlasRows(peptides, atlasSelections.slice(1)), /coverage/);
  assert.throws(() => atlasRows(peptides, [...atlasSelections, first]), /Invalid atlas/);
  for (const edit of [{ ...first, claim_sha256: "broken" }, { ...first, mechanism_sha256: "broken" }]) {
    assert.throws(() => atlasRows(peptides, [edit, ...atlasSelections.slice(1)]), /editorial recheck/);
  }
});

test("atlas renders native anchors and source paths without client scripts", () => {
  const html = renderToStaticMarkup(createElement(BiologicalAtlas));
  for (const row of atlasRows()) {
    assert.ok(html.includes(`id="${row.slug}"`));
    assert.ok(html.includes(`href="/peptides/${row.slug}#how-it-works"`));
    assert.ok(html.includes(`href="${row.claim_url}"`));
  }
  for (const family of atlasFamilies) assert.ok(html.includes(`id="${family.id}"`));
});
