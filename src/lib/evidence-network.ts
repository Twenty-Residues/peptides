import { peptides } from "./peptides";
import { registeredClaims } from "./claim-registry";

export type SourceKind =
  | "PubMed"
  | "PubMed Central"
  | "ClinicalTrials.gov"
  | "PubChem"
  | "RCSB PDB"
  | "UniProt"
  | "FDA"
  | "DOI"
  | "Other fixed record";

export type EvidenceNode =
  | { id: string; type: "peptide"; label: string; slug: string }
  | { id: string; type: "claim"; label: string; peptide: string; claimId: string; tier: number; kind: "efficacy" | "regulatory" }
  | { id: string; type: "statement"; label: string; peptide: string; statementId: string; statementKind: "safety" }
  | { id: string; type: "source"; label: string; url: string; sourceKind: SourceKind; recordId: string | null };

export type EvidenceEdge = {
  from: string;
  to: string;
  relation: "has-claim" | "cites" | "has-regulatory-record" | "has-sequence-record" | "has-safety-record";
};

function sourceMetadata(href: string, label: string) {
  const url = new URL(href);
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let sourceKind: SourceKind = "Other fixed record";
  let recordId: string | null = null;

  if (host === "pubmed.ncbi.nlm.nih.gov") {
    sourceKind = "PubMed";
    recordId = url.pathname.match(/\/(\d+)\/?/)?.[1] ?? null;
  } else if (host === "pmc.ncbi.nlm.nih.gov") {
    sourceKind = "PubMed Central";
    recordId = url.pathname.match(/articles\/(PMC\d+)/)?.[1] ?? null;
  } else if (host === "clinicaltrials.gov") {
    sourceKind = "ClinicalTrials.gov";
    recordId = url.pathname.match(/\/study\/(NCT\d+)/)?.[1] ?? null;
  } else if (host === "pubchem.ncbi.nlm.nih.gov") {
    sourceKind = "PubChem";
    recordId = url.pathname.match(/\/compound\/(\d+)/)?.[1] ?? null;
  } else if (host === "www.rcsb.org" || host === "rcsb.org") {
    sourceKind = "RCSB PDB";
    recordId = url.pathname.match(/\/structure\/(\w{4})/)?.[1]?.toUpperCase() ?? null;
  } else if (host === "www.uniprot.org" || host === "uniprot.org") {
    sourceKind = "UniProt";
    recordId = url.pathname.match(/\/uniprotkb\/([A-Z0-9]+)/)?.[1] ?? null;
  } else if (host === "accessdata.fda.gov" || host === "www.fda.gov") {
    sourceKind = "FDA";
    recordId = url.pathname.split("/").filter(Boolean).at(-1) ?? null;
  } else if (/doi\.org$/.test(host)) {
    sourceKind = "DOI";
    recordId = decodeURIComponent(url.pathname.replace(/^\//, "")) || null;
  }

  return { id: `source:${href}`, type: "source" as const, label, url: href, sourceKind, recordId };
}

/**
 * A provenance graph, not a knowledge graph of biological truth: edges mean
 * only that an authored page element cites a fixed external record.
 */
export function evidenceNetwork() {
  const nodes: EvidenceNode[] = [];
  const edges: EvidenceEdge[] = [];
  const sources = new Map<string, ReturnType<typeof sourceMetadata>>();

  function addSource(ownerId: string, source: { label: string; href: string }, relation: EvidenceEdge["relation"]) {
    let node = sources.get(source.href);
    if (!node) {
      node = sourceMetadata(source.href, source.label);
      sources.set(source.href, node);
    }
    edges.push({ from: ownerId, to: node.id, relation });
  }

  for (const peptide of peptides) {
    const peptideId = `peptide:${peptide.slug}`;
    nodes.push({ id: peptideId, type: "peptide", label: peptide.name, slug: peptide.slug });

    for (const { claim, id } of registeredClaims(peptide)) {
      const claimId = `claim:${id}`;
      nodes.push({
        id: claimId,
        type: "claim",
        label: claim.text,
        peptide: peptide.slug,
        claimId: id,
        tier: claim.tier,
        kind: claim.kind ?? "efficacy",
      });
      edges.push({ from: peptideId, to: claimId, relation: "has-claim" });
      if (claim.source) addSource(claimId, claim.source, "cites");
    }

    if (peptide.regulatory?.source) addSource(peptideId, peptide.regulatory.source, "has-regulatory-record");
    if (peptide.sequence?.source) addSource(peptideId, peptide.sequence.source, "has-sequence-record");
    for (const [index, item] of (peptide.safety ?? []).entries()) {
      if (item.source) {
        const safetyId = `safety:${peptide.slug}:${index + 1}`;
        nodes.push({ id: safetyId, type: "statement", label: item.text, peptide: peptide.slug, statementId: safetyId, statementKind: "safety" });
        edges.push({ from: peptideId, to: safetyId, relation: "has-claim" });
        addSource(safetyId, item.source, "has-safety-record");
      }
    }
  }

  nodes.push(...sources.values());
  return {
    schema: 1,
    dataset: "peptides.info/research-evidence-network",
    generatedFrom: "Published Peptides.info monographs and registered claims",
    relationshipNote: "A citation edge records source attribution only. It does not imply that the source supports every interpretation, proves efficacy, or establishes causality.",
    nodes,
    edges,
    counts: {
      peptides: nodes.filter(node => node.type === "peptide").length,
      claims: nodes.filter(node => node.type === "claim" || node.type === "statement").length,
      sources: nodes.filter(node => node.type === "source").length,
      citationEdges: edges.filter(edge => edge.relation !== "has-claim").length,
    },
  };
}
