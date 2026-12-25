import type { GlossaryRecord } from "../../../data/kinds";

export const relativeRisk: GlossaryRecord = {
  slug: "relative-risk",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Relative risk",
  aka: ["risk ratio"],
  definition: "The risk in one group divided by the risk in another.",
  body: [
    "A relative risk of 0.5 means half the risk. Half of 40% and half of 0.4% are very different.",
    "Look for the starting risk before you read the ratio.",
  ],
  sources: [
    { label: "Noordzij et al., 2017 (relative and absolute risk)", href: "https://pubmed.ncbi.nlm.nih.gov/28339913/" },
  ],
  compounds: [],
  related: [],
};
