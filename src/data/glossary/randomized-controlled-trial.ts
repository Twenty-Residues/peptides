import type { GlossaryRecord } from "../../../data/kinds";

export const randomizedControlledTrial: GlossaryRecord = {
  slug: "randomized-controlled-trial",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Randomized controlled trial",
  aka: ["RCT", "randomized trial"],
  definition: "A study that assigns people to groups by chance and compares the results.",
  body: [
    "Chance makes the groups alike on average, so a difference can be credited to the treatment.",
    "Randomization does not fix a small trial, a short one or a poorly chosen outcome.",
  ],
  sources: [
    { label: "Hopewell et al., 2025 (CONSORT explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/40228832/" },
  ],
  compounds: ["aod-9604", "tesamorelin", "ipamorelin", "ghk-cu", "kpv", "mots-c", "semax", "thymosin-alpha-1", "bremelanotide", "melanotan-ii", "liraglutide", "ghrp-6", "afamelanotide", "ll-37", "ss-31", "humanin", "dsip"],
  related: [],
};
