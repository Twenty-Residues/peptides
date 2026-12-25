import type { GlossaryRecord } from "../../../data/kinds";

export const metaAnalysis: GlossaryRecord = {
  slug: "meta-analysis",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Meta-analysis",
  aka: [],
  definition: "A calculation that combines the results of several studies into one estimate.",
  body: [
    "Adding numbers gains precision. It does not remove flaws the studies share.",
    "Check whether the studies were alike enough to combine.",
  ],
  sources: [
    { label: "Page et al., 2021 (PRISMA 2020)", href: "https://pubmed.ncbi.nlm.nih.gov/33782057/" },
  ],
  compounds: [],
  related: ["systematic-review"],
};
