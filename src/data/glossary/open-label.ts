import type { GlossaryRecord } from "../../../data/kinds";

export const openLabel: GlossaryRecord = {
  slug: "open-label",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Open-label",
  aka: [],
  definition: "A trial in which participants and researchers know which treatment is given.",
  body: [
    "Expectation can shape the result, above all for outcomes people report themselves.",
    "It can still answer some questions, such as how drug levels change over time.",
  ],
  sources: [
    { label: "Hopewell et al., 2025 (CONSORT explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/40228832/" },
  ],
  compounds: ["semaglutide", "tesamorelin", "thymosin-alpha-1", "bremelanotide", "liraglutide", "sermorelin", "ghrp-6", "afamelanotide", "ll-37", "ss-31", "kisspeptin"],
  related: ["double-blind"],
};
