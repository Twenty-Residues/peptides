import type { GlossaryRecord } from "../../../data/kinds";

export const publicationBias: GlossaryRecord = {
  slug: "publication-bias",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Publication bias",
  aka: [],
  definition: "The tendency for studies with positive results to be published more often than others.",
  body: [
    "In one survey of 285 analyzed projects, those with statistically significant results were more likely to be published. The link did not show in the randomized trials among them.",
    "A run of small positive studies should make you ask what is missing. Trial registries can help show it.",
  ],
  sources: [
    { label: "Easterbrook et al., 1991 (publication bias)", href: "https://pubmed.ncbi.nlm.nih.gov/1672966/" },
  ],
  compounds: [],
  related: ["p-value", "meta-analysis"],
};
