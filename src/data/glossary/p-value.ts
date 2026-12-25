import type { GlossaryRecord } from "../../../data/kinds";

export const pValue: GlossaryRecord = {
  slug: "p-value",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "P value",
  aka: ["p-value"],
  definition: "The probability of data at least this extreme if there were no effect and the test’s assumptions held.",
  body: [
    "It is not the chance that the result is a fluke. It is not the chance that the drug works.",
    "It says nothing about size. A tiny effect can have a small P value in a large study.",
  ],
  sources: [
    { label: "Greenland et al., 2016 (P values and intervals)", href: "https://pubmed.ncbi.nlm.nih.gov/27209009/" },
  ],
  compounds: [],
  related: ["confidence-interval"],
};
