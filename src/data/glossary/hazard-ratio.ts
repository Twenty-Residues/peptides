import type { GlossaryRecord } from "../../../data/kinds";

export const hazardRatio: GlossaryRecord = {
  slug: "hazard-ratio",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Hazard ratio",
  aka: [],
  definition: "A comparison of how quickly events happen in two groups over the course of a study.",
  body: [
    "A ratio below 1 means events came at a lower rate in the first group than in the second.",
    "It is an average over the follow-up. It can hide a benefit that fades or a harm that comes early.",
  ],
  sources: [
    { label: "Hernán, 2010 (the hazards of hazard ratios)", href: "https://pubmed.ncbi.nlm.nih.gov/20010207/" },
  ],
  compounds: ["thymosin-alpha-1", "liraglutide"],
  related: ["relative-risk", "confidence-interval"],
};
