import type { GlossaryRecord } from "../../../data/kinds";

export const melanocortin: GlossaryRecord = {
  slug: "melanocortin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Melanocortin",
  aka: [],
  definition: "One of a family of peptide hormones cut from the same precursor. They act at five receptors.",
  body: [
    "The family is involved in pigmentation, inflammation, energy balance and sexual function.",
    "A peptide that activates several of the five receptors makes any one effect hard to isolate.",
  ],
  sources: [
    { label: "Gantz and Fong, 2003 (the melanocortin system)", href: "https://pubmed.ncbi.nlm.nih.gov/12556347/" },
  ],
  compounds: ["kpv", "bremelanotide", "melanotan-ii", "afamelanotide"],
  related: ["prohormone", "receptor"],
};
