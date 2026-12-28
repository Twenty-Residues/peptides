import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReceptorIndex from "../app/receptors/page";
import ReceptorDossier, { generateStaticParams } from "../app/receptors/[slug]/page";
import { GET } from "../app/data/receptors.json/route";
import { receptorRows, receptorTargets, receptorEdges, receptorLinksFor } from "./receptor-intelligence";
import { claimRows } from "./dataset";

test("pilot maps eight named human receptor identities and twenty unique ligand observations", async () => {
  const rows = receptorRows();
  assert.deepEqual(rows.map(t => [t.symbol, t.accession]), [
    ["GLP1R", "P43220"], ["GIPR", "P48546"], ["GCGR", "P47871"], ["GHSR", "Q92847"],
    ["MC1R", "Q01726"], ["MC3R", "P41968"], ["MC4R", "P32245"], ["MC5R", "P33032"],
  ]);
  const edges = rows.flatMap(t => t.ligands);
  assert.equal(edges.length, 20);
  assert.equal(new Set(edges.map(e => e.id)).size, 20);
  assert.equal(new Set(edges.map(e => e.peptide)).size, 11);
  const claims = claimRows();
  for (const edge of edges) {
    const claim = claims.find(c => c.claim_id === edge.context_claim_id);
    assert.ok(claim);
    assert.equal(edge.context_claim_url, claim.claim_url);
    assert.equal(edge.context_claim_revision, claim.revision);
    assert.equal(edge.context_claim_text, claim.claim);
    assert.equal(edge.source_record.kind, edge.evidence);
    assert.ok(edge.source_record.href.startsWith("https://"));
    assert.ok(receptorLinksFor(edge.peptide).some(r => r.slug === edge.target));
  }
  const exported = await GET().json();
  assert.equal(exported.rows, 8);
  assert.deepEqual(exported.data, rows);
});

test("model, curated, label and assay data are not conflated", () => {
  const edges = receptorRows().flatMap(r => r.ligands);
  assert.equal(edges.find(e => e.peptide === "ipamorelin")?.evidence, "model");
  assert.equal(edges.find(e => e.peptide === "hexarelin")?.evidence, "model");
  assert.equal(edges.find(e => e.peptide === "ghrp-2")?.evidence, "curated");
  assert.equal(edges.find(e => e.peptide === "semaglutide")?.evidence, "label");
  assert.equal(edges.find(e => e.peptide === "ghrp-6")?.evidence, "assay");
  for (const slug of ["kpv", "aod-9604", "cagrilintide", "dihexa"]) assert.deepEqual(receptorLinksFor(slug), []);
});

test("relationship validation fails closed for mismatches, duplicates and orphaned edges", () => {
  const [first, ...rest] = receptorEdges;
  for (const edit of [{ ...first, peptide: "kpv" }, { ...first, target: "unknown" }, { ...first, target: "ghsr" }, { ...first, source: "glp1r" as const }, { ...first, limit: "" }]) {
    assert.throws(() => receptorRows(receptorTargets, [edit, ...rest]), /relationship/i);
  }
  assert.throws(() => receptorRows(receptorTargets, [...receptorEdges, first]), /relationship/i);
  assert.throws(() => receptorRows([{ ...receptorTargets[0], accession: "P00000" }, ...receptorTargets.slice(1)]), /identity/i);
});

test("static matrix and dossier markup render the same source and relationship anchors", async () => {
  const matrix = renderToStaticMarkup(createElement(ReceptorIndex));
  assert.match(matrix, /not assessed here/i);
  assert.match(matrix, /not inactive/i);
  assert.equal(generateStaticParams().length, 8);
  for (const target of receptorRows()) {
    const html = renderToStaticMarkup(await ReceptorDossier({ params: Promise.resolve({ slug: target.slug }) }));
    assert.ok(matrix.includes(`href="/receptors/${target.slug}"`));
    assert.ok(html.includes(target.identity.href));
    for (const edge of target.ligands) {
      assert.ok(matrix.includes(`href="/receptors/${target.slug}#${edge.peptide}"`));
      assert.ok(html.includes(`id="${edge.peptide}"`));
      assert.ok(html.includes(edge.source_record.href));
      assert.ok(html.includes(edge.context_claim_url));
    }
  }
});
