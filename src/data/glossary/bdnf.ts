import type { GlossaryRecord } from "../../../data/kinds";

export const bdnf: GlossaryRecord = {
  slug: "bdnf",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "BDNF",
  aka: ["brain-derived neurotrophic factor"],
  definition: "A protein involved in nerve cell growth and survival, and in how connections between nerve cells change.",
  body: [
    "Blood levels are easy to measure. In a 2022 review, the two studies that compared them with brain levels found no correlation.",
    "A change in BDNF is a marker. It is not a result in memory or mood.",
  ],
  sources: [
    { label: "Binder and Scharfman, 2004 (BDNF review)", href: "https://pubmed.ncbi.nlm.nih.gov/15518235/" },
    { label: "Tikhonova et al., 2022 (blood and brain levels compared)", href: "https://pubmed.ncbi.nlm.nih.gov/36012459/" },
  ],
  compounds: ["semax"],
  related: ["protein"],
};
