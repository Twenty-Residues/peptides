import type { GlossaryRecord } from "../../../data/kinds";

export const pharmacodynamics: GlossaryRecord = {
  slug: "pharmacodynamics",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Pharmacodynamics",
  aka: [],
  definition: "What a drug does to the body, including how the effect changes with concentration.",
  body: [
    "A rise in a hormone after a peptide is given is a pharmacodynamic result.",
    "It is often a step toward the outcome people care about. The step can happen without the outcome.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: [],
  related: ["pharmacokinetics", "efficacy"],
};
