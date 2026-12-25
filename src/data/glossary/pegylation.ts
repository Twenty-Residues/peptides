import type { GlossaryRecord } from "../../../data/kinds";

export const pegylation: GlossaryRecord = {
  slug: "pegylation",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "PEGylation",
  aka: [],
  definition: "Attaching chains of polyethylene glycol to a molecule.",
  body: [
    "The added bulk can slow removal by the kidneys and shield the molecule from enzymes.",
    "It can also weaken binding, so a PEGylated peptide needs its own data.",
  ],
  sources: [
    { label: "Turecek et al., 2016 (PEGylation review)", href: "https://pubmed.ncbi.nlm.nih.gov/26869412/" },
  ],
  compounds: [],
  related: ["half-life", "lipidation"],
};
