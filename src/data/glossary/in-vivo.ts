import type { GlossaryRecord } from "../../../data/kinds";

export const inVivo: GlossaryRecord = {
  slug: "in-vivo",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "In vivo",
  aka: [],
  definition: "Done in a living organism.",
  body: [
    "The phrase covers people and animals. Papers often use it for mice.",
    "Check the species before you read the result.",
  ],
  sources: [
    { label: "Percie du Sert et al., 2020 (ARRIVE explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/32663221/" },
  ],
  compounds: [],
  related: ["in-vitro", "preclinical"],
};
