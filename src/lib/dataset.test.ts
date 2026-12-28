import { test } from "node:test";
import assert from "node:assert/strict";
import { GET as claimsJson } from "../app/data/claims.json/route";
import { GET as claimsCsv } from "../app/data/claims.csv/route";
import { GET as claimRevisions } from "../app/data/claim-revisions.json/route";
import { claimFingerprint, registeredClaims } from "./claim-registry";
import { GET } from "../app/data/peptides.json/route";
import { compareRow } from "./compare";
import { citedRecords, claimCounts, claimRows, evidenceSpread, monographDates } from "./dataset";
import { monographReferences } from "./monograph-references";
import { site } from "./site";
import { peptides } from "./peptides";

test("monograph downloads keep regulatory status, qualifications and source together", async () => {
  const { rows, data } = await GET().json();
  assert.equal(rows, peptides.length);
  assert.equal(data.length, rows);
  for (const [i, p] of peptides.entries()) {
    const row = data[i];
    const regulatory = p.regulatory;
    assert.equal(row.slug, p.slug);
    assert.equal(row.regulatory_status, regulatory?.status ?? null, p.slug);
    assert.equal(row.regulatory_detail, regulatory?.detail ?? null, p.slug);
    assert.equal(row.regulatory_source_label, regulatory?.source?.label ?? null, p.slug);
    assert.equal(row.regulatory_source_url, regulatory?.source?.href ?? null, p.slug);
  }
});

test("the home page and data page counts add up", () => {
  const { all, evidence, regulatory } = claimCounts();
  assert.equal(all, claimRows().length);
  assert.equal(evidence + regulatory, all);
  assert.ok(regulatory > 0);
  const { pivotal, early } = evidenceSpread();
  assert.ok(pivotal > 0 && early > 0 && pivotal + early < peptides.length);
  assert.ok(citedRecords() < peptides.reduce((n, p) => n + monographReferences(p).length, 0));
});

test("claims JSON retains the original record and its supersession context", async () => {
  const { data } = await claimsJson().json();
  const claims = peptides.flatMap(p => p.claims);
  assert.equal(data.length, claims.length);
  for (const [i, claim] of claims.entries()) {
    assert.equal(data[i].claim, claim.text);
    assert.equal(data[i].source_url, claim.source?.href ?? "");
    assert.equal(data[i].superseded_by_url, claim.supersededBy ? new URL(claim.supersededBy.href, site.url).href : null);
    assert.equal(data[i].supersession_note, claim.supersededBy?.note ?? null);
  }
});

test("claims CSV keeps ETASS alongside the later inconclusive TESTS finding", async () => {
  const [header, ...rows] = (await claimsCsv().text()).split("\n");
  assert.match(header, /,superseded_by_url,supersession_note,claim_id,claim_url,revision,revision_recorded_on,content_sha256$/);
  const etass = rows.find(row => row.includes("23327199/"));
  assert.ok(etass);
  assert.ok(etass.includes("Statistical significance varied by analysis"));
  assert.ok(etass.includes(",https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/," +
    "The larger phase 3 TESTS trial found no clear reduction in 28-day mortality.,thymosin-alpha-1-c"));
});

test("monograph JSON distinguishes affected papers from the notices about them", async () => {
  const { data } = await GET().json();
  const notices = (slug: string) => data[peptides.findIndex(p => p.slug === slug)].publication_notices;
  const [concern, retraction] = notices("dihexa");
  assert.equal(concern.kind, "concern");
  assert.equal(concern.affected_url, "https://pubmed.ncbi.nlm.nih.gov/23055539/");
  assert.deepEqual(concern.source_urls, ["https://pubmed.ncbi.nlm.nih.gov/34551989/"]);
  assert.equal(retraction.kind, "retraction");
  assert.equal(retraction.affected_url, "https://pubmed.ncbi.nlm.nih.gov/25187433/");
  assert.deepEqual(retraction.source_urls, ["https://pubmed.ncbi.nlm.nih.gov/40312093/"]);
  const [correction] = notices("thymosin-alpha-1");
  assert.equal(correction.kind, "correction");
  assert.match(correction.text, /nine participants/);
  assert.equal(correction.affected_url, "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/");
  assert.deepEqual(correction.source_urls, ["https://pmc.ncbi.nlm.nih.gov/articles/PMC12123687/"]);
  assert.deepEqual(notices("semaglutide"), []);
});

test("monograph JSON separates historical counts from current comparison evidence", async () => {
  const { data } = await GET().json();
  const thymosin = data[peptides.findIndex(p => p.slug === "thymosin-alpha-1")];
  assert.equal(thymosin.human_claims, 12);
  assert.equal(thymosin.total_claims, 12);
  assert.deepEqual(thymosin.current_evidence, {
    evidence_floor: 1, human_claims: 11, total_claims: 11,
  });
  for (const [i, p] of peptides.entries()) {
    const row = compareRow(p);
    assert.deepEqual(data[i].current_evidence, row.state === "current" ? {
      evidence_floor: row.floor,
      human_claims: row.humanClaims,
      total_claims: row.claims.length,
    } : null, p.slug);
  }
});

test("monograph JSON keeps editorial review separate from medical sign-off", async () => {
  const { data } = await GET().json();
  for (const [i, p] of peptides.entries()) {
    assert.equal(data[i].updated, p.updated ?? null, p.slug);
    assert.equal(data[i].editorially_reviewed_at, p.reviewed, p.slug);
    assert.deepEqual(data[i].medical_review, p.reviewedBy ?? null, p.slug);
  }
});

test("monograph dates never substitute a content change for a review or vice versa", () => {
  const { slug, reviewed, updated } = peptides[0];
  assert.deepEqual(monographDates({ slug, updated }), {
    updated, editorially_reviewed_at: null, medical_review: null,
  });
  assert.deepEqual(monographDates({ slug, reviewed }), {
    updated: null, editorially_reviewed_at: reviewed, medical_review: null,
  });
});

test("claim exports join every current finding to its registered revision history", async () => {
  const { data } = await claimsJson().json();
  const { data: history, rows } = await claimRevisions().json();
  assert.equal(history.length, rows);
  assert.equal(data.length, new Set(data.map((row: { claim_id: string }) => row.claim_id)).size);
  let index = 0;
  for (const p of peptides) {
    for (const { claim, id, revisions } of registeredClaims(p)) {
      const row = data[index++];
      const latest = revisions.at(-1)!;
      assert.equal(row.claim_id, id);
      assert.equal(row.page, `${site.url}/peptides/${p.slug}`);
      assert.equal(row.claim_url, row.page + "#claim-" + id);
      assert.equal(row.revision, revisions.length);
      assert.equal(row.revision_recorded_on, latest.recorded_on);
      assert.equal(row.content_sha256, claimFingerprint(claim));
      assert.deepEqual(history.filter((r: { claim_id: string }) => r.claim_id === id),
        revisions.map((r, i) => ({ claim_id: id, claim_url: row.claim_url, revision: i + 1, ...r })));
    }
  }
});
