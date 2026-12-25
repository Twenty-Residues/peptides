import type { GlossaryRecord } from "../../../data/kinds";

export const cyclization: GlossaryRecord = {
  slug: "cyclization",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Cyclization",
  aka: [],
  definition: "Joining parts of a peptide chain into a ring.",
  body: [
    "A ring limits the shapes a chain can take, which can tighten binding and slow breakdown.",
    "It is a design choice with no promised result. A ring in the wrong place can remove activity.",
  ],
  sources: [
    { label: "Zorzi et al., 2017 (cyclic peptide therapeutics)", href: "https://pubmed.ncbi.nlm.nih.gov/28249193/" },
  ],
  compounds: ["bremelanotide", "melanotan-ii", "afamelanotide"],
  related: ["peptide", "affinity"],
};
