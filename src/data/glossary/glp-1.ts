import type { GlossaryRecord } from "../../../data/kinds";

export const glp1: GlossaryRecord = {
  slug: "glp-1",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "GLP-1",
  aka: ["glucagon-like peptide-1"],
  definition: "A gut hormone that raises insulin release when glucose is high and slows stomach emptying.",
  body: [
    "It also reduces food intake. Enzymes break the natural hormone down within minutes.",
    "GLP-1 is the hormone. Semaglutide and liraglutide are drugs that act at its receptor.",
  ],
  sources: [
    { label: "Müller et al., 2019 (GLP-1 review)", href: "https://pubmed.ncbi.nlm.nih.gov/31767182/" },
  ],
  compounds: ["semaglutide", "tirzepatide", "retatrutide", "mots-c", "liraglutide", "cagrilintide"],
  related: ["dpp-4", "receptor"],
};
