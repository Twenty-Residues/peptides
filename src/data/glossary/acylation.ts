import type { GlossaryRecord } from "../../../data/kinds";

export const acylation: GlossaryRecord = {
  slug: "acylation",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Acylation",
  aka: [],
  definition: "Attaching an acyl group, such as a fatty acid, to a molecule.",
  body: [
    "Acetylation is one kind. Adding a fatty acid is another.",
    "The stomach hormone ghrelin needs an acyl group on one residue to activate its receptor.",
  ],
  sources: [
    { label: "Kojima et al., 1999 (discovery of ghrelin)", href: "https://pubmed.ncbi.nlm.nih.gov/10604470/" },
  ],
  compounds: ["semaglutide", "tirzepatide"],
  related: ["acetylation", "lipidation"],
};
