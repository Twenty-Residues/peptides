import type { GlossaryRecord } from "../../../data/kinds";

export const mitochondrialPeptide: GlossaryRecord = {
  slug: "mitochondrial-peptide",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Mitochondrial peptide",
  aka: ["mitochondrial-derived peptide", "MDP"],
  definition: "A small peptide encoded by the DNA inside mitochondria.",
  body: [
    "MOTS-c and humanin are examples.",
    "Where a peptide is encoded says nothing about whether giving it to people helps.",
  ],
  sources: [
    { label: "Lee et al., 2015 (discovery of MOTS-c)", href: "https://pubmed.ncbi.nlm.nih.gov/25738459/" },
  ],
  compounds: [],
  related: ["peptide"],
};
