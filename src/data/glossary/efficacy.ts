import type { GlossaryRecord } from "../../../data/kinds";

export const efficacy: GlossaryRecord = {
  slug: "efficacy",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Efficacy",
  aka: [],
  definition: "The largest response a drug can produce at its target, or how well it performs in a trial.",
  body: [
    "The two uses are different. In a receptor assay the word means maximum response. In a trial it means the result under the conditions of the study.",
    "Neither one tells you how a product performs outside the study.",
  ],
  sources: [
    { label: "Salahudeen and Nishtala, 2017 (pharmacodynamics overview)", href: "https://pubmed.ncbi.nlm.nih.gov/28344466/" },
  ],
  compounds: ["selank", "ll-37", "ss-31"],
  related: ["potency", "agonist"],
};
