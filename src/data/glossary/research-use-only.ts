import type { GlossaryRecord } from "../../../data/kinds";

export const researchUseOnly: GlossaryRecord = {
  slug: "research-use-only",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Research use only",
  aka: ["RUO"],
  definition: "A label statement that a product is meant for laboratory work, not for use in people.",
  body: [
    "US rules set such wording for laboratory diagnostic products. On a vial of peptide, it is the seller’s own statement.",
    "The words are not evidence of quality, and they do not change what is inside.",
  ],
  sources: [
    { label: "21 CFR 809.10 (labeling for diagnostic products)", href: "https://www.govinfo.gov/link/cfr/21/809?sectionnum=10&year=mostrecent" },
  ],
  compounds: [],
  related: [],
};
