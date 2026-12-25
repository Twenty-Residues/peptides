import type { GlossaryRecord } from "../../../data/kinds";

export const bioavailability: GlossaryRecord = {
  slug: "bioavailability",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Bioavailability",
  aka: [],
  definition: "The share of a drug that reaches the general circulation.",
  body: [
    "Intravenous delivery is the reference, at 100%. Other routes are compared with it.",
    "Most peptides have low oral bioavailability because digestion breaks them down. A result by injection does not carry over to a capsule.",
  ],
  sources: [
    { label: "Toutain and Bousquet-Mélou, 2004 (bioavailability)", href: "https://pubmed.ncbi.nlm.nih.gov/15601440/" },
    { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" },
  ],
  compounds: [],
  related: [],
};
