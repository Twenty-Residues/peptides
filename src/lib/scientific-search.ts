import { claimRows } from "./dataset";
import { complexRows } from "./structural-pharmacology";
import { receptorRows, receptorFamilies, receptorEvidence } from "./receptor-intelligence";
import { sourceIdentifier } from "./scientific-identifiers";
import { site } from "./site";
import type { SearchEntry } from "./searchScoring";

const relative = (url: string) => url.slice(site.url.length);
const aliases: Record<string, string[]> = { glp1r: ["glp-1r", "glp-1 receptor"], ghsr: ["ghs-r", "ghs-r1a", "ghsr1a", "ghrelin receptor"] };

/** Additive index, fetched only when the search palette opens. No scientific
 * claim prose, source URLs, or revision fingerprints are copied to the client.
 * Registered claims are exact-ID/source lookups only, never keyword evidence grades. */
export function buildScientificIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const t of receptorRows()) {
    const family = receptorFamilies.find(f => f.id === t.family)!;
    const names = [t.slug, ...(aliases[t.slug] ?? []), t.name.toLowerCase()];
    out.push({
      kind: "receptor", title: t.symbol, sub: t.name, meta: t.accession, href: relative(t.url),
      keywords: [t.name, ...names, family.name, t.native, t.signaling].join(" ").toLowerCase(),
      identifiers: ["uniprot:" + t.accession.toLowerCase(), ...names.map(name => "receptor:" + name)],
    });
    for (const e of t.ligands) {
      out.push({
        kind: "observation", title: e.name + " · " + t.symbol, sub: receptorEvidence[e.evidence].title,
        href: relative(e.url), keywords: [e.name, e.peptide, t.symbol, ...names, family.name, e.system].join(" ").toLowerCase(),
        identifiers: sourceIdentifier(e.source_record.href),
      });
    }
  }
  for (const r of complexRows()) {
    out.push({
      kind: "structure", title: r.pdb + " · " + r.compound_name + "–" + r.receptor_symbol,
      sub: r.method + " · " + r.resolution.toFixed(2) + " Å", href: relative(r.url),
      keywords: [r.compound_name, r.peptide, r.receptor_symbol, "structure", "complex", "cryo-em", "pdb"].join(" ").toLowerCase(),
      identifiers: ["pdb:" + r.pdb.toLowerCase(), "emdb:" + r.map.toLowerCase(), ...sourceIdentifier(r.citation.href)],
    });
  }
  for (const c of claimRows()) {
    const href = relative(c.claim_url);
    out.push({
      kind: "evidence", title: c.peptide_name + " · " + c.claim_id, href,
      sub: c.source_label || "Source not recorded", keywords: "",
      meta: c.superseded_by_url ? "Superseded" : "r" + c.revision,
      identifiers: ["claim:" + c.claim_id, "url:" + href, ...sourceIdentifier(c.source_url)],
    });
  }
  if (new Set(out.map(e => e.href)).size !== out.length) throw new Error("Duplicate scientific search destination");
  return out;
}
