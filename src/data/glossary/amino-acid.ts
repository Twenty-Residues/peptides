import type { GlossaryRecord } from "../../../data/kinds";

export const aminoAcid: GlossaryRecord = {
  slug: "amino-acid",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Amino acid",
  aka: [],
  definition: "A small molecule with an amino group and an acid group. Peptides and proteins are built from them.",
  body: [
    "The standard genetic code uses twenty. Chemists can add others to a peptide by design.",
    "Each has a three-letter and a one-letter code, so Gly-His-Lys and GHK name the same chain.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: ["ghk-cu", "kpv", "epithalon", "selank", "ghrp-2", "ghrp-6", "humanin"],
  related: ["peptide", "protein"],
};
