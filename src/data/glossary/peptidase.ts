import type { GlossaryRecord } from "../../../data/kinds";

export const peptidase: GlossaryRecord = {
  slug: "peptidase",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Peptidase",
  aka: ["protease"],
  definition: "An enzyme that cuts peptide bonds.",
  body: [
    "Peptidases in the gut, blood and tissues are a main reason unmodified peptides are short-lived.",
    "Many design changes, such as D-amino acids and fatty chains, aim to slow them.",
  ],
  sources: [
    { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" },
  ],
  compounds: [],
  related: ["peptide-bond", "half-life", "d-amino-acid"],
};
