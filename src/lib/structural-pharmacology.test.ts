import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import StructuralPharmacology from "../app/structures/page";
import ReceptorDossier from "../app/receptors/[slug]/page";
import { GET } from "../app/data/receptor-structures.json/route";
import { complexRecords } from "./complex-records";
import { complexRows, complexLinksFor, structuralScope } from "./structural-pharmacology";
import { receptorRows } from "./receptor-intelligence";

test("experimental pilot pins PDB identity, revision, map, reported resolution and exact ligand–target pair", async () => {
  const rows = complexRows();
  assert.deepEqual(rows.map(r => [r.pdb, r.revision, r.map, r.resolution, r.peptide, r.target]), [
    ["7KI0", "1.2", "EMD-22882", 2.50, "semaglutide", "glp1r"],
    ["7RGP", "1.1", "EMD-24453", 2.90, "tirzepatide", "glp1r"],
    ["7RBT", "1.1", "EMD-24401", 3.08, "tirzepatide", "gipr"],
    ["8YW3", "1.1", "EMD-39621", 2.68, "retatrutide", "glp1r"],
    ["8YW4", "1.2", "EMD-39622", 3.26, "retatrutide", "gipr"],
    ["8YW5", "1.1", "EMD-39623", 2.84, "retatrutide", "gcgr"],
    ["7F9Z", "2.2", "EMD-31501", 3.20, "ghrp-6", "ghsr"],
    ["7F4F", "1.3", "EMD-31449", 2.90, "afamelanotide", "mc1r"],
  ]);
  const targets = receptorRows();
  for (const r of rows) {
    const target = targets.find(t => t.slug === r.target)!;
    assert.equal(target.accession, r.accession);
    assert.equal(r.receptor_observation_url, target.ligands.find(e => e.peptide === r.peptide)?.url);
    assert.equal(r.sources.pdb.href, "https://www.rcsb.org/structure/" + r.pdb);
    assert.equal(r.sources.map.href, "https://www.ebi.ac.uk/emdb/" + r.map);
    assert.equal(r.sources.viewer.href, "https://www.rcsb.org/3d-view/" + r.pdb);
    assert.equal(r.sources.paper.href, r.citation.href);
    assert.ok(complexLinksFor(r.peptide, r.target).some(c => c.pdb === r.pdb));
  }
  const exported = await GET().json();
  assert.equal(exported.rows, 8);
  assert.deepEqual(exported.data, rows);
  assert.equal(exported.scope, structuralScope);
});

test("structure validator rejects wrong targets, unassessed relationships and duplicate deposits", () => {
  const [first, ...rest] = complexRecords;
  for (const edit of [
    { ...first, target: "mc1r" }, { ...first, accession: "Q01726" },
    { ...first, peptide: "kpv" }, { ...first, peptide: "ipamorelin", target: "ghsr", accession: "Q92847" },
    { ...first, pdb: "UNKNOWN" }, { ...first, map: "bogus" }, { ...first, resolution: 0 },
    { ...first, citation: { label: "search", href: "https://pubmed.ncbi.nlm.nih.gov/?term=test" } },
    { ...first, limitation: "" },
  ]) assert.throws(() => complexRows([edit, ...rest]), /Invalid structural complex/);
  assert.throws(() => complexRows([...complexRecords, first]), /Invalid structural complex/);
  assert.throws(() => complexRows([{ ...first, map: rest[0].map }, ...rest]), /Invalid structural complex/);
  assert.deepEqual(complexLinksFor("ipamorelin"), []);
  assert.deepEqual(complexLinksFor("retatrutide", "mc1r"), []);
});

test("matrix and receptor dossiers contain fixed source links and reciprocal native anchors", async () => {
  const html = renderToStaticMarkup(createElement(StructuralPharmacology));
  assert.match(html, /not a multi-receptor assembly/);
  assert.match(html, /not uniform local precision/);
  for (const r of complexRows()) {
    const id = r.pdb.toLowerCase();
    assert.ok(html.includes(`id="${id}"`));
    assert.ok(html.includes(`href="#${id}"`));
    assert.ok(html.includes(`href="/receptors/${r.target}#${r.peptide}"`));
    for (const src of Object.values(r.sources)) assert.ok(html.includes(src.href));
    const dossier = renderToStaticMarkup(await ReceptorDossier({ params: Promise.resolve({ slug: r.target }) }));
    assert.ok(dossier.includes(`href="/structures#${id}"`));
  }
});
