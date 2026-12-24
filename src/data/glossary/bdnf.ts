import type { GlossaryRecord } from "../../../data/kinds";

export const bdnf: GlossaryRecord = {
  slug: "bdnf",
  status: "draft",
  term: "BDNF",
  aka: ["brain-derived neurotrophic factor"],
  definition: "A protein involved in nerve cell growth and survival, and in how connections between nerve cells change.",
  body: [
    "Blood levels are easy to measure. What they say about the brain is less certain.",
    "A change in BDNF is a marker. It is not a result in memory or mood.",
  ],
  sources: [
    { label: "Binder and Scharfman, 2004 (BDNF review)", href: "https://pubmed.ncbi.nlm.nih.gov/15518235/" },
  ],
  compounds: ["semax"],
  related: ["protein"],
};
