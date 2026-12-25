import type { GlossaryRecord } from "../../../data/kinds";

export const copperComplex: GlossaryRecord = {
  slug: "copper-complex",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Copper complex",
  aka: ["copper peptide"],
  definition: "A molecule holding a copper ion, such as the peptide GHK bound to copper.",
  body: [
    "GHK and GHK-Cu are not two names for one thing. The first is the free peptide. The second carries the metal.",
    "A result for the complex does not show which part did the work.",
  ],
  sources: [
    { label: "Gruchlik et al., 2014 (GHK and GHK-Cu in skin cells)", href: "https://pubmed.ncbi.nlm.nih.gov/25745767/" },
  ],
  compounds: ["ghk-cu"],
  related: ["peptide"],
};
