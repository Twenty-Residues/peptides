import type { GlossaryRecord } from "../../../data/kinds";

export const auc: GlossaryRecord = {
  slug: "auc",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "AUC",
  aka: ["area under the curve"],
  definition: "Total exposure to a drug over time, measured as the area under its concentration curve.",
  body: [
    "Comparing the AUC of two routes, adjusted for the amount given, shows the bioavailability of one against the other.",
    "Equal areas can hide different shapes. A short high peak and a long low plateau can match.",
  ],
  sources: [
    { label: "Pond and Tozer, 1984 (first-pass elimination)", href: "https://pubmed.ncbi.nlm.nih.gov/6362950/" },
  ],
  compounds: [],
  related: ["cmax", "bioavailability"],
};
