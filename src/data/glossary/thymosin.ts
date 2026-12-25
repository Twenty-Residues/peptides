import type { GlossaryRecord } from "../../../data/kinds";

export const thymosin: GlossaryRecord = {
  slug: "thymosin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Thymosin",
  aka: [],
  definition: "A name shared by several peptides first found in extracts of the thymus gland.",
  body: [
    "Thymosin alpha-1 and thymosin beta-4 are different molecules with different sequences.",
    "The shared name is history, not chemistry. Evidence for one says nothing about the other.",
  ],
  sources: [
    { label: "Hannappel and Huff, 2003 (the thymosins)", href: "https://pubmed.ncbi.nlm.nih.gov/12852257/" },
  ],
  compounds: ["bpc-157", "tb-500", "thymosin-alpha-1", "thymosin-beta-4"],
  related: ["fragment"],
};
