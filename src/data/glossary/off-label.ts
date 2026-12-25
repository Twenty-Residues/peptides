import type { GlossaryRecord } from "../../../data/kinds";

export const offLabel: GlossaryRecord = {
  slug: "off-label",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Off-label",
  aka: ["off-label use"],
  definition: "Use of an approved drug for a purpose its label does not cover.",
  body: [
    "It is common in US practice, and the evidence behind it varies.",
    "An unapproved peptide has no approved label, so its use is not off-label. It is unapproved.",
  ],
  sources: [
    { label: "Radley et al., 2006 (off-label prescribing)", href: "https://pubmed.ncbi.nlm.nih.gov/16682577/" },
  ],
  compounds: [],
  related: [],
};
