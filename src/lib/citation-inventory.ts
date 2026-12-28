import { claimRows } from "./dataset";
import { peptides } from "./peptides";
import { monographReferences } from "./monograph-references";
import { molecularRecord, molecularSources } from "./molecular-records";
import { reviewedStructure } from "./structures";
import { comparisons } from "./comparisons";
import { news } from "./news";
import { published } from "./editorial";
import { receptorRows } from "./receptor-intelligence";
import { complexRows } from "./structural-pharmacology";
import { sourceIdentifier } from "./scientific-identifiers";
import { sourceId } from "../../data/sources";
import { loadData } from "../../data/catalog";
import { site } from "./site";

type Context = {
  path: string;
  role: string;
  claim_id?: string;
  revision?: number;
  tier?: number;
  superseded?: boolean;
};
type Citation = { source_id: string; url: string; identifier: string | null; contexts: Context[] };
const relative = (url: string) => url.slice(site.url.length);

/** Server/CLI-only, derived from the exact rendered records. No public
 * health status, and no automated mutation of editorial or review fields. */
export function citationInventory() {
  const byUrl = new Map<string, Citation>();
  const note = (url: string, context: Context) => {
    if (!url.startsWith("https://")) throw new Error("Non-HTTPS citation in " + context.path);
    const row = byUrl.get(url) ?? { source_id: sourceId(url), url, identifier: sourceIdentifier(url.split("#")[0])[0] ?? null, contexts: [] };
    if (!row.contexts.some(c => JSON.stringify(c) === JSON.stringify(context))) row.contexts.push(context);
    byUrl.set(url, row);
  };
  // Every registered claim is individually attributable, including its current registered revision.
  const uncitedClaims: string[] = [];
  for (const c of claimRows()) {
    if (!c.source_url) { uncitedClaims.push(c.claim_id); continue; }
    note(c.source_url, { path: relative(c.claim_url), role: "claim", claim_id: c.claim_id, revision: c.revision,
      tier: c.tier, superseded: c.superseded_by_url !== null });
  }
  for (const p of peptides) {
    const path = "/peptides/" + p.slug;
    for (const s of monographReferences(p)) note(s.href, { path, role: "monograph reference" });
    for (const s of molecularSources(molecularRecord(p.slug, p.sequence))) note(s.href, { path, role: "molecular record" });
    const diagram = p.sequence && reviewedStructure(p.slug, p.sequence)?.basedOn.source;
    if (diagram) note(diagram.href, { path, role: "structure diagram" });
  }
  for (const c of comparisons) for (const s of c.sources) note(s.href, { path: "/compare/" + c.slug, role: "comparison" });
  for (const n of news) for (const s of n.sources) note(s.href, { path: "/news/" + n.slug, role: "news" });
  for (const t of receptorRows()) {
    note(t.identity.href, { path: relative(t.url), role: "receptor identity" });
    for (const e of t.ligands) note(e.source_record.href, { path: relative(e.url), role: "receptor observation" });
  }
  const complexes = complexRows();
  for (const c of complexes) for (const s of Object.values(c.sources)) note(s.href, { path: relative(c.url), role: "experimental complex" });
  // Published editorial records only; visit their actual source objects,
  // not arbitrary URLs embedded in editorial prose.
  function references(value: unknown, path: string) {
    if (!value || typeof value !== "object") return;
    if ("href" in value && typeof value.href === "string" && value.href.startsWith("https://")) note(value.href, { path, role: "editorial reference" });
    for (const child of Object.values(value)) references(child, path);
  }
  for (const kind of ["glossary", "guides", "stacks", "jurisdictions"] as const)
    for (const entry of published[kind]) references(entry, "/" + kind + "/" + entry.slug);
  for (const entry of published.comparators) references(entry, "/compare/" + entry.page);
  const known_notices = published.register.map(n => {
    const path = "/retractions#" + n.slug;
    note(n.affected.href, { path, role: "affected publication" });
    for (const s of n.notices) note(s.href, { path, role: "publication notice" });
    return { path, kind: n.kind, affected: n.affected.href, notices: [...new Set(n.notices.map(s => s.href))].sort() };
  });
  for (const j of loadData().jurisdictions) note(j.citation_url, { path: "/regulatory", role: "regional status: " + j.id });
  return {
    schema: 1,
    sources: [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url, "en")),
    known_notices,
    uncited_claims: uncitedClaims,
    structures: complexes.map(c => ({ pdb: c.pdb, revision: c.revision, map: c.map, resolution: c.resolution, path: relative(c.url) })),
  };
}
