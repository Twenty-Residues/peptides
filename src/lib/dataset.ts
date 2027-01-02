import { efficacyTiers, peptides, snapshot } from "./peptides";
import { evidenceFloor } from "./evidence";
import { categoriesFor } from "./categories";
import { news } from "./news";
import { glances } from "./glances";
import { monographReferences } from "./monograph-references";
import { compareRow } from "./compare";
import { reviewFields, type ReviewDates } from "./review";
import { site } from "./site";
import { registeredClaims } from "./claim-registry";

/**
 * The open dataset. Everything the site asserts, as rows anyone can reuse:
 * one row per claim with its tier and fixed record, one row per monograph,
 * one row per story. Built from the same data the pages render from, so it
 * can never disagree with the site.
 */

export const DATASET_CREATOR = { "@type": "Organization", name: site.org, url: site.url };

export function dataDownload(path: string) {
  return {
    "@type": "DataDownload",
    contentUrl: `${site.url}/data/${path}`,
    encodingFormat: path.endsWith(".csv") ? "text/csv" : "application/json",
  };
}

export const DATASET_LICENSE = {
  name: "CC BY 4.0",
  url: "https://creativecommons.org/licenses/by/4.0/",
};

/** Version is the newest substantive date anywhere in the record. */
export function datasetVersion(): string {
  const dates = [
    ...peptides.map((p) => p.updated ?? ""),
    ...peptides.flatMap((p) => (p.changelog ?? []).map((c) => c.date)),
    ...news.map((n) => n.updated ?? n.published),
  ].filter(Boolean);
  return dates.sort().at(-1) ?? "";
}

export function citation(): string {
  const v = datasetVersion();
  return `${site.org}. ${site.name} evidence dataset, version ${v}. ${site.url}/data. Licensed ${DATASET_LICENSE.name}.`;
}

export type ClaimRow = {
  peptide: string;
  peptide_name: string;
  claim: string;
  tier: number;
  kind: "efficacy" | "regulatory";
  source_label: string;
  source_url: string;
  updated: string;
  page: string;
  superseded_by_url: string | null;
  supersession_note: string | null;
  claim_id: string;
  claim_url: string;
  revision: number;
  revision_recorded_on: string;
  content_sha256: string;
};

export function claimRows(): ClaimRow[] {
  const out: ClaimRow[] = [];
  for (const p of peptides) {
    for (const { claim: c, id, revisions } of registeredClaims(p)) {
      const latest = revisions.at(-1)!;
      out.push({
        peptide: p.slug,
        peptide_name: p.name,
        claim: c.text,
        tier: c.tier,
        kind: c.kind ?? "efficacy",
        source_label: c.source?.label ?? "",
        source_url: c.source?.href ?? "",
        updated: p.updated ?? "",
        page: `${site.url}/peptides/${p.slug}`,
        superseded_by_url: c.supersededBy ? new URL(c.supersededBy.href, site.url).href : null,
        supersession_note: c.supersededBy?.note ?? null,
        claim_id: id,
        claim_url: `${site.url}/peptides/${p.slug}#claim-${id}`,
        revision: revisions.length,
        revision_recorded_on: latest.recorded_on,
        content_sha256: latest.content_sha256,
      });
    }
  }
  return out;
}

/** Registration history starts at the recorded baseline, not at publication. */
export function claimRevisionRows() {
  return peptides.flatMap(p => registeredClaims(p).flatMap(({ id, revisions }) =>
    revisions.map((r, i) => ({
      claim_id: id,
      claim_url: `${site.url}/peptides/${p.slug}#claim-${id}`,
      revision: i + 1,
      ...r,
    })),
  ));
}

/** What the counts on the home page and /data count, so the two agree. */
export function claimCounts() {
  const rows = claimRows();
  const evidence = rows.filter(r => r.kind === "efficacy").length;
  return { all: rows.length, evidence, regulatory: rows.length - evidence };
}

/** Entries whose best current evidence claim is Tier 1, and those with nothing above Tier 3. */
export function evidenceSpread() {
  const floors = peptides.map(p => {
    const row = compareRow(p);
    return row.state === "current" ? row.floor : null;
  });
  return { pivotal: floors.filter(t => t === 1).length, early: floors.filter(t => t !== null && t >= 3).length };
}

/** Each fixed record once, however many entries cite it. */
export function citedRecords(): number {
  return new Set(peptides.flatMap(p => monographReferences(p).map(s => s.href))).size;
}

export function monographDates(entry: ReviewDates & { slug: string }) {
  const dates = reviewFields(entry);
  return {
    updated: dates.updated_at,
    editorially_reviewed_at: dates.reviewed_at,
    medical_review: entry.reviewedBy ? {
      name: entry.reviewedBy.name,
      credential: entry.reviewedBy.credential,
      date: entry.reviewedBy.date,
    } : null,
  };
}

export function peptideRows() {
  return peptides.map((p) => {
    const snap = snapshot(p);
    const summary = glances.find(g => g.slug === p.slug);
    const comparison = compareRow(p);
    const current = comparison.state === "current" ? comparison : null;
    const refs = monographReferences(p);
    return {
      slug: p.slug,
      name: p.name,
      aka: p.aka ?? [],
      class: p.class,
      categories: categoriesFor(p).map((c) => c.slug),
      regulatory_status: p.regulatory?.status ?? null,
      evidence_floor: evidenceFloor(efficacyTiers(p)),
      human_claims: snap.humanClaims,
      total_claims: snap.totalClaims,
      references: snap.references,
      sequence: p.sequence?.residues ?? null,
      open_questions: p.openQuestions ?? [],
      ...monographDates(p),
      page: `${site.url}/peptides/${p.slug}`,
      regulatory_detail: p.regulatory?.detail ?? null,
      regulatory_source_label: p.regulatory?.source?.label ?? null,
      regulatory_source_url: p.regulatory?.source?.href ?? null,
      current_evidence: current ? {
        evidence_floor: current.floor,
        human_claims: current.humanClaims,
        total_claims: current.claims.length,
      } : null,
      publication_notices: current && summary?.notices ? summary.notices.map((notice, i) => ({
        kind: notice.kind,
        text: notice.text,
        affected_url: notice.affected,
        source_urls: current.notices[i].citations.map(n => refs[n - 1].href),
      })) : [],
    };
  });
}

export function newsRows() {
  return news.map((n) => ({
    slug: n.slug,
    title: n.title,
    category: n.category,
    status: n.status,
    published: n.published,
    updated: n.updated ?? null,
    compounds: n.compounds,
    documented: n.documented,
    not_established: n.notEstablished,
    would_change: n.wouldChange,
    open_question: n.openQuestion,
    sources: n.sources.map((s) => ({
      grade: s.grade,
      kind: s.kind,
      label: s.label,
      url: s.href,
    })),
    page: `${site.url}/news/${n.slug}`,
  }));
}

export function envelope<T>(name: string, rows: T[]) {
  return {
    dataset: `${site.name} ${name}`,
    version: datasetVersion(),
    generated: new Date().toISOString().slice(0, 10),
    license: DATASET_LICENSE,
    citation: citation(),
    methodology: `${site.url}/methodology`,
    rows: rows.length,
    data: rows,
  };
}

export function toCsv<T extends Record<string, unknown>>(rows: T[]): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => {
    const s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return (
    [
      cols.join(","),
      ...rows.map((r) => cols.map((c) => cell(r[c])).join(",")),
    ].join("\n") + "\n"
  );
}

export type DataFile = { path: string; what: string };

const CORE_FILES: DataFile[] = [
  {
    path: "claims.json",
    what: "One row per claim, with stable ID, permalink, revision, text, tier, source and supersession context.",
  },
  { path: "claims.csv", what: "The same rows as CSV, for spreadsheets." },
  { path: "receptor-structures.json", what: "Selected experimental receptor–ligand complexes: PDB versions, EMDB maps, global resolution, sources and limitations." },
  { path: "receptors.json", what: "Human receptor identities and ligand observations with evidence types, fixed sources, limits and claim permalinks." },
  { path: "evidence-network.json", what: "Peptide, registered-claim and source-record nodes with explicit citation relationships; edges record provenance, not proof." },
  { path: "sequences.json", what: "Published monograph sequence representations, editorial caveats, source links and explicit missing-field status." },
  { path: "biological-atlas.json", what: "Biological families, relationship types, mechanism passages and linked claim records." },
  {
    path: "claim-revisions.json",
    what: "Claim registration and revision history, with dates, notes and content fingerprints.",
  },
  {
    path: "peptides.json",
    what: "One row per monograph: class, categories, regulatory status with context and source, historical and current evidence tiers and counts, sequence, open questions, publication notices and review dates.",
  },
  {
    path: "news.json",
    what: "One row per story: the three blocks, open question, graded sources.",
  },
];

export function dataFiles(): DataFile[] {
  return CORE_FILES;
}
