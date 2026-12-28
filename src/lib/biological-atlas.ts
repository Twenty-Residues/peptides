import { createHash } from "node:crypto";
import selections from "../../data/biological-atlas.json";
import { peptides, type Peptide } from "./peptides";
import { claimFingerprint, registeredClaims } from "./claim-registry";
import { site } from "./site";

/** Navigation taxonomy, not an ontology, treatment category, or efficacy ranking. */
export const atlasFamilies = [
  { id: "metabolic", name: "Incretin & amylin signaling", detail: "GLP-1, GIP and glucagon receptor agonism compared with a separate amylin signal." },
  { id: "growth-axis", name: "Growth hormone axis", detail: "GHRH analogs, ghrelin-receptor secretagogues and a GH-derived fragment are distinct mechanisms." },
  { id: "melanocortin", name: "Melanocortin signaling", detail: "Related receptor agonists with different receptor profiles, clinical records and limitations." },
  { id: "reproductive", name: "Reproductive signaling", detail: "Kisspeptin and the hypothalamic reproductive hormone axis." },
  { id: "tissue-biology", name: "Cytoskeleton & tissue biology", detail: "Actin interactions, fragments, metal binding and injury-model findings; not a shared receptor." },
  { id: "immune", name: "Immune & host defense", detail: "Transport, cell signaling and membrane activity are different biological observations." },
  { id: "mitochondrial", name: "Mitochondrial biology", detail: "Mitochondrial-derived peptides and a membrane-targeting peptide must not be treated as equivalent." },
  { id: "cellular-aging", name: "Telomere biology", detail: "Cultured-cell telomerase findings, not evidence of human lifespan extension." },
  { id: "neural", name: "Neural signaling & unresolved targets", detail: "Expression studies, proposed mechanisms and historical hypotheses, including retracted work." },
] as const;
export const relations = ["Receptor agonism", "Hormone signal", "Molecular interaction", "Model finding", "Unresolved", "Retracted hypothesis"] as const;
export type AtlasSelection = typeof selections[number];
export const atlasSelections: readonly AtlasSelection[] = selections;

export function atlasRows(catalog: readonly Peptide[] = peptides, records: readonly AtlasSelection[] = atlasSelections) {
  const used = new Set<string>();
  const rows = records.map(entry => {
    const p = catalog.find(p => p.slug === entry.slug);
    const family = atlasFamilies.find(f => f.id === entry.family);
    if (!p || !family || used.has(entry.slug) || !relations.some(r => r === entry.relation) ||
        !["mechanism", "context"].includes(entry.source_role) || !entry.focus.trim()) {
      throw new Error(`Invalid atlas selection: ${entry.slug}`);
    }
    used.add(entry.slug);
    const record = registeredClaims(p).find(r => r.id === entry.claim_id);
    if (!p.mechanism || createHash("sha256").update(p.mechanism).digest("hex") !== entry.mechanism_sha256 ||
        !record?.claim.source || record.claim.supersededBy || claimFingerprint(record.claim) !== entry.claim_sha256) {
      throw new Error(`Atlas selection needs editorial recheck: ${entry.slug}`);
    }
    if (entry.relation === "Retracted hypothesis" && (entry.source_role !== "mechanism" || !/retract/i.test(record.claim.text))) {
      throw new Error(`Historical atlas record must cite its retraction: ${entry.slug}`);
    }
    const page = `${site.url}/peptides/${p.slug}`;
    return {
      slug: p.slug,
      name: p.name,
      family: family.id,
      family_name: family.name,
      relation: entry.relation,
      focus: entry.focus,
      mechanism: p.mechanism,
      mechanism_url: page + "#how-it-works",
      claim_id: record.id,
      claim_url: page + "#claim-" + record.id,
      claim_revision: record.revisions.length,
      claim_text: record.claim.text,
      source_role: entry.source_role,
      source_label: record.claim.source.label,
      source_url: record.claim.source.href,
      atlas_url: `${site.url}/atlas#${entry.slug}`,
      page,
    };
  });
  if (used.size !== catalog.length || catalog.some(p => !used.has(p.slug))) throw new Error("Atlas coverage differs from catalog");
  for (const family of atlasFamilies) if (!rows.some(r => r.family === family.id)) throw new Error(`Empty atlas family: ${family.id}`);
  return rows;
}

export function atlasFamilyFor(slug: string) {
  return atlasFamilies.find(f => f.id === atlasSelections.find(r => r.slug === slug)?.family);
}
