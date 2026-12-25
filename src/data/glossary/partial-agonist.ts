import type { GlossaryRecord } from "../../../data/kinds";

export const partialAgonist: GlossaryRecord = {
  slug: "partial-agonist",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Partial agonist",
  aka: [],
  definition: "A molecule that activates a receptor but cannot produce the full response, even at high concentrations.",
  body: [
    "Next to a full agonist, a partial agonist can act as a blocker. It holds receptors the full agonist would have driven harder.",
    "The label depends on the system tested. The same molecule can look partial in one tissue and full in another.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: [],
  related: ["agonist", "antagonist"],
};
