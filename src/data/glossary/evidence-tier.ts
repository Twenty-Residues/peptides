import type { GlossaryRecord } from "../../../data/kinds";

export const evidenceTier: GlossaryRecord = {
  slug: "evidence-tier",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Evidence tier",
  aka: [],
  definition: "This site’s grade for the kind of evidence behind one claim.",
  body: [
    "Tiers 1 and 2 are human clinical data. Tier 3 is animal and cell work. Tier 4 is early signals and theory.",
    "The tier grades the evidence, not the result. A pivotal trial that found no benefit is still Tier 1.",
  ],
  sources: [],
  compounds: [],
  related: ["preclinical", "pivotal-trial"],
};
