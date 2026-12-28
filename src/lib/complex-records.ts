// Checked against the deposited PDB entry, associated map and primary citation.
// These are experimental complexes, not predictions or clinical evidence.
export const complexRecords = [
  {
    pdb: "7KI0", revision: "1.2", map: "EMD-22882", resolution: 2.50, released: "2021-08-04",
    peptide: "semaglutide", target: "glp1r", accession: "P43220", coupling: "Gs",
    citation: { label: "Zhang et al. · Cell Reports (2021)", href: "https://pubmed.ncbi.nlm.nih.gov/34260945/" },
    observation: "The deposited semaglutide-bound GLP-1 receptor–Gs complex provides an experimental model of peptide engagement.",
    limitation: "The captured Gs-associated configuration does not represent every receptor conformation or quantify signaling in patients.",
  },
  {
    pdb: "7RGP", revision: "1.1", map: "EMD-24453", resolution: 2.90, released: "2022-04-13",
    peptide: "tirzepatide", target: "glp1r", accession: "P43220", coupling: "Gs",
    citation: { label: "Sun et al. · PNAS (2022)", href: "https://pubmed.ncbi.nlm.nih.gov/35333651/" },
    observation: "A tirzepatide-bound GLP-1 receptor complex was resolved in the same study as the GIP receptor complex (7RBT).",
    limitation: "The two deposited structures are separate experimental specimens; they do not measure relative receptor occupancy, signaling bias or efficacy.",
  },
  {
    pdb: "7RBT", revision: "1.1", map: "EMD-24401", resolution: 3.08, released: "2022-04-13",
    peptide: "tirzepatide", target: "gipr", accession: "P48546", coupling: "Gs",
    citation: { label: "Sun et al. · PNAS (2022)", href: "https://pubmed.ncbi.nlm.nih.gov/35333651/" },
    observation: "A human GIP receptor bound to tirzepatide was deposited alongside the GLP-1 receptor model (7RGP).",
    limitation: "Differences in map resolution are not differences in affinity or receptor potency.",
  },
  {
    pdb: "8YW3", revision: "1.1", map: "EMD-39621", resolution: 2.68, released: "2024-09-18",
    peptide: "retatrutide", target: "glp1r", accession: "P43220", coupling: "Gs",
    citation: { label: "Li et al. · Cell Discovery (2024)", href: "https://pubmed.ncbi.nlm.nih.gov/39019866/" },
    observation: "The retatrutide-bound GLP-1 receptor is one of three independently deposited receptor complexes from the same structural study.",
    limitation: "An engineered active-state complex cannot isolate the GLP-1 receptor's contribution to clinical outcomes.",
  },
  {
    pdb: "8YW4", revision: "1.2", map: "EMD-39622", resolution: 3.26, released: "2024-09-18",
    peptide: "retatrutide", target: "gipr", accession: "P48546", coupling: "Gs",
    citation: { label: "Li et al. · Cell Discovery (2024)", href: "https://pubmed.ncbi.nlm.nih.gov/39019866/" },
    observation: "The GIP receptor–retatrutide complex provides a separate structural observation for the GIP receptor.",
    limitation: "The deposit does not imply equal activity at GLP-1R, GIPR and GCGR.",
  },
  {
    pdb: "8YW5", revision: "1.1", map: "EMD-39623", resolution: 2.84, released: "2024-08-07",
    peptide: "retatrutide", target: "gcgr", accession: "P47871", coupling: "Gs",
    citation: { label: "Li et al. · Cell Discovery (2024)", href: "https://pubmed.ncbi.nlm.nih.gov/39019866/" },
    observation: "The glucagon receptor bound to retatrutide completes the three structural records from the reported study.",
    limitation: "This separate complex is not a simultaneous three-receptor assembly and does not establish clinical benefit attributable to GCGR.",
  },
  {
    pdb: "7F9Z", revision: "2.2", map: "EMD-31501", resolution: 3.20, released: "2021-08-18",
    peptide: "ghrp-6", target: "ghsr", accession: "Q92847", coupling: "Gq",
    citation: { label: "Wang et al. · Nature Communications (2021)", href: "https://pubmed.ncbi.nlm.nih.gov/34417468/" },
    observation: "The GHRP-6-bound ghrelin receptor complex places the peptide in the receptor's orthosteric binding pocket.",
    limitation: "The archive records a coordinate replacement in 2022 due to a sequence discrepancy. Use the revised entry, and do not generalize this complex to other secretagogues.",
  },
  {
    pdb: "7F4F", revision: "1.3", map: "EMD-31449", resolution: 2.90, released: "2021-09-08",
    peptide: "afamelanotide", target: "mc1r", accession: "Q01726", coupling: "Gs",
    citation: { label: "Ma et al. · Cell Research (2021)", href: "https://pubmed.ncbi.nlm.nih.gov/34453129/" },
    observation: "The afamelanotide-bound MC1 receptor was resolved with Gs and the stabilizing antibody fragment scFv16.",
    limitation: "This stabilized MC1R complex is not a melanocortin subtype selectivity panel or a measure of clinical photoprotection.",
  },
] as const;

// Deterministic fixed archive addresses; shared by UI, export and link checker.
export function complexSources(record: { pdb: string; map: string; citation: { label: string; href: string } }) {
  return {
    pdb: { label: "PDB " + record.pdb, href: "https://www.rcsb.org/structure/" + record.pdb },
    map: { label: record.map, href: "https://www.ebi.ac.uk/emdb/" + record.map },
    viewer: { label: "View deposited 3D model", href: "https://www.rcsb.org/3d-view/" + record.pdb },
    paper: record.citation,
  };
}
