import type { GlossaryRecord } from "../../../data/kinds";

export const placebo: GlossaryRecord = {
  slug: "placebo",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Placebo",
  aka: [],
  definition: "An inactive version of a treatment, given so that the comparison group has the same experience.",
  body: [
    "People change for reasons other than the drug. A placebo group shows how much.",
    "Without a comparison group, a before-and-after change cannot be credited to the peptide.",
  ],
  sources: [
    { label: "Hopewell et al., 2025 (CONSORT explanation)", href: "https://pubmed.ncbi.nlm.nih.gov/40228832/" },
  ],
  compounds: ["semaglutide", "tirzepatide", "retatrutide", "aod-9604", "tesamorelin", "ipamorelin", "bpc-157", "tb-500", "ghk-cu", "mots-c", "selank", "semax", "thymosin-alpha-1", "bremelanotide", "melanotan-ii", "liraglutide", "cagrilintide", "ghrp-2", "ghrp-6", "hexarelin", "afamelanotide", "ll-37", "thymosin-beta-4", "dihexa", "ss-31", "dsip", "kisspeptin"],
  related: ["randomized-controlled-trial"],
};
