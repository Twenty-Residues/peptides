import type { GlossaryRecord } from "../../../data/kinds";

export const confidenceInterval: GlossaryRecord = {
  slug: "confidence-interval",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Confidence interval",
  aka: ["CI"],
  definition: "A range around an estimate that shows how precisely a study measured it.",
  body: [
    "If a valid study were repeated many times, about 95% of its 95% intervals would contain the true value. Any one interval either does or does not.",
    "A wide interval means the study cannot say much.",
  ],
  sources: [
    { label: "Greenland et al., 2016 (P values and intervals)", href: "https://pubmed.ncbi.nlm.nih.gov/27209009/" },
  ],
  compounds: ["thymosin-alpha-1", "cagrilintide", "ghrp-6"],
  related: [],
};
