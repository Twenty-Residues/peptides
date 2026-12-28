import { complexRecords, complexSources } from "./complex-records";
import { receptorRows } from "./receptor-intelligence";
import { site } from "./site";

export const structuralScope = "Selected single-particle cryo-EM complexes of human receptors. These are experimental snapshots of prepared specimens, not structures measured in patients. Reported global resolution is not uniform local precision, affinity, potency or clinical evidence. Unmodeled regions, modifications and stabilizing partners may affect interpretation. Missing entries do not imply absence of a structure or receptor activity.";

type ComplexRecord = { [K in keyof typeof complexRecords[number]]: K extends "resolution" ? number : K extends "citation" ? { label: string; href: string } : string };

export function complexRows(records: readonly ComplexRecord[] = complexRecords) {
  const targets = receptorRows();
  const ids = new Set<string>(), pairs = new Set<string>(), maps = new Set<string>();
  return records.map(r => {
    const target = targets.find(t => t.slug === r.target);
    const edge = target?.ligands.find(e => e.peptide === r.peptide);
    const pair = r.target + "/" + r.peptide;
    if (!target || !edge || target.accession !== r.accession || !["assay", "label"].includes(edge.evidence) ||
        !/^[1-9][A-Z0-9]{3}$/.test(r.pdb) || !/^EMD-[1-9]\d+$/.test(r.map) ||
        !/^\d+\.\d+$/.test(r.revision) || !Number.isFinite(r.resolution) || r.resolution <= 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(r.released) || Number.isNaN(Date.parse(r.released)) ||
        !["Gs", "Gq"].includes(r.coupling) || !/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/.test(r.citation.href) ||
        !r.citation.label.trim() || !r.observation.trim() || !r.limitation.trim() ||
        ids.has(r.pdb) || maps.has(r.map) || pairs.has(pair)) throw new Error("Invalid structural complex: " + r.pdb);
    ids.add(r.pdb); maps.add(r.map); pairs.add(pair);
    return {
      ...r, method: "Single-particle cryo-EM", resolution_unit: "Å", organism: "Homo sapiens (receptor)",
      compound_name: edge.name, receptor_symbol: target.symbol,
      sources: complexSources(r), receptor_observation_url: edge.url,
      monograph_url: edge.monograph_url, url: site.url + "/structures#" + r.pdb.toLowerCase(),
    };
  });
}

// Compact link props only: do not transport the structural dataset to monograph browsers.
export function complexLinksFor(peptide: string, target?: string) {
  return complexRecords.filter(r => r.peptide === peptide && (!target || r.target === target))
    .map(r => ({ pdb: r.pdb, id: r.pdb.toLowerCase(), symbol: r.target.toUpperCase() }));
}
