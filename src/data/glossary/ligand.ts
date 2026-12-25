import type { GlossaryRecord } from "../../../data/kinds";

export const ligand: GlossaryRecord = {
  slug: "ligand",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Ligand",
  aka: [],
  definition: "Any molecule that binds to a receptor or another protein target.",
  body: [
    "Agonists and antagonists are both ligands. The word says a molecule binds, not what happens next.",
    "A ligand the body makes itself is called endogenous. A peptide drug is often a modified copy of one.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: [],
  related: ["agonist", "antagonist", "receptor"],
};
