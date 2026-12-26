import type { GlossaryRecord } from "../../../data/kinds";

export const igf1: GlossaryRecord = {
  slug: "igf-1",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "IGF-1",
  aka: ["insulin-like growth factor 1"],
  definition: "A growth signal made by the liver and most other tissues, partly in response to growth hormone.",
  body: [
    "Blood levels are steadier than those of growth hormone, so trials often measure it instead.",
    "It is a marker. A higher number is not a health outcome.",
  ],
  sources: [
    { label: "Le Roith et al., 2001 (the somatomedin hypothesis)", href: "https://pubmed.ncbi.nlm.nih.gov/11159816/" },
    { label: "Cardoso et al., 2026 (IGF-1 and growth hormone testing)", href: "https://pubmed.ncbi.nlm.nih.gov/41912292/" },
  ],
  compounds: ["tesamorelin", "cjc-1295", "sermorelin", "ghrp-2", "hexarelin"],
  related: ["growth-hormone"],
};
