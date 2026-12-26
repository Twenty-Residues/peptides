import type { GlossaryRecord } from "../../../data/kinds";

export const crossoverTrial: GlossaryRecord = {
  slug: "crossover-trial",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Crossover trial",
  aka: ["crossover study"],
  definition: "A trial in which each participant receives every treatment, one after another.",
  body: [
    "People act as their own comparison, so fewer are needed.",
    "The first treatment has to wear off before the second starts. If it does not, the results mix.",
  ],
  sources: [
    { label: "Dwan et al., 2019 (CONSORT, crossover trials)", href: "https://pubmed.ncbi.nlm.nih.gov/31366597/" },
  ],
  compounds: ["melanotan-ii", "ghrp-2", "ss-31", "dsip", "kisspeptin"],
  related: ["randomized-controlled-trial"],
};
