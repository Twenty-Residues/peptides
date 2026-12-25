import type { GlossaryRecord } from "../../../data/kinds";

export const inVitro: GlossaryRecord = {
  slug: "in-vitro",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "In vitro",
  aka: [],
  definition: "Done outside a living body, in a dish or tube.",
  body: [
    "Cells in a dish meet a concentration the researcher chose. A living body may never reach it.",
    "It shows what can happen, not what does.",
  ],
  sources: [
    { label: "Liston and Davis, 2017 (laboratory and clinical concentrations)", href: "https://pubmed.ncbi.nlm.nih.gov/28364015/" },
  ],
  compounds: ["ll-37"],
  related: ["preclinical"],
};
