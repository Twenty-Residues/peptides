import type { GlossaryRecord } from "../../../data/kinds";

export const disulfideBond: GlossaryRecord = {
  slug: "disulfide-bond",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Disulfide bond",
  aka: ["disulfide bridge"],
  definition: "A link between two sulfur atoms, usually joining two cysteine residues.",
  body: [
    "It can hold a peptide in its active shape or join two chains.",
    "The wrong pairs can link up during manufacture or storage, so the pairing has to be checked.",
  ],
  sources: [
    { label: "Góngora-Benítez et al., 2014 (disulfide bonds in peptides)", href: "https://pubmed.ncbi.nlm.nih.gov/24446748/" },
  ],
  compounds: [],
  related: ["residue", "cyclization"],
};
