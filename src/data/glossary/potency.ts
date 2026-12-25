import type { GlossaryRecord } from "../../../data/kinds";

export const potency: GlossaryRecord = {
  slug: "potency",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Potency",
  aka: [],
  definition: "How little of a drug is needed to produce a given effect.",
  body: [
    "A more potent molecule works at a lower concentration. It does not necessarily do more.",
    "Potency and efficacy are often confused. Needing less of a drug says nothing about how large its effect can get.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: [],
  related: ["affinity"],
};
