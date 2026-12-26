import type { GlossaryRecord } from "../../../data/kinds";

export const doubleBlind: GlossaryRecord = {
  slug: "double-blind",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Double-blind",
  aka: [],
  definition: "A trial in which the participants and the people treating them do not know who got what.",
  body: [
    "The phrase is used inconsistently. CONSORT asks authors to say exactly who was blinded.",
    "Blinding matters most for outcomes that people judge or report themselves, such as pain.",
  ],
  sources: [
    { label: "Hopewell et al., 2025 (CONSORT explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/40228832/" },
  ],
  compounds: ["thymosin-alpha-1", "ll-37", "dsip"],
  related: ["placebo", "randomized-controlled-trial"],
};
