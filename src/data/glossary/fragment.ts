import type { GlossaryRecord } from "../../../data/kinds";

export const fragment: GlossaryRecord = {
  slug: "fragment",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Fragment",
  aka: ["peptide fragment"],
  definition: "A piece of a longer peptide or protein.",
  body: [
    "A fragment may keep an activity of the parent, lose it or gain another.",
    "Results from the full protein do not belong to the fragment. TB-500 and thymosin beta-4 are a common mix-up.",
  ],
  sources: [
    { label: "Rahaman et al., 2024 (TB-500 and metabolites)", href: "https://pubmed.ncbi.nlm.nih.gov/38382158/" },
  ],
  compounds: ["aod-9604", "bpc-157", "tb-500", "kpv", "semax", "thymosin-alpha-1", "thymosin-beta-4"],
  related: ["analog", "protein"],
};
