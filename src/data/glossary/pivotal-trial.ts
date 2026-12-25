import type { GlossaryRecord } from "../../../data/kinds";

export const pivotalTrial: GlossaryRecord = {
  slug: "pivotal-trial",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Pivotal trial",
  aka: ["pivotal study"],
  definition: "A trial meant to give a regulator the main evidence for a decision on approval.",
  body: [
    "It is usually a phase 3 trial.",
    "The word describes the job, not the result. A pivotal trial can find no benefit.",
  ],
  sources: [
    { label: "Downing et al., 2014 (pivotal trials behind FDA approvals)", href: "https://pubmed.ncbi.nlm.nih.gov/24449315/" },
  ],
  compounds: ["tesamorelin"],
  related: ["phase-3"],
};
