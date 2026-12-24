import type { StackRecord } from "../../../data/kinds";

// PubMed and ClinicalTrials.gov searched for the pair on 2026-12-23: 19 PubMed
// records, one of which tested the combination (in rats), and no registered trial.
export const bpc157Tb500: StackRecord = {
  slug: "bpc-157-tb-500",
  status: "draft",
  name: "BPC-157 and TB-500",
  aka: ["Wolverine"],
  compounds: ["bpc-157", "tb-500"],
  evidenceGap: [
    { text: "This page cites no human study of BPC-157 and TB-500 given together.", source: null },
    {
      text: "One rat study did test the pair, after Achilles tendon repair. The combination did no better than either peptide alone, and each test used four tendons per group. The paper calls its TB-500 synthetic thymosin beta-4 and gives no sequence, so which molecule the rats received is unclear.",
      source: { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" },
    },
    {
      text: "The nearest human record used a different molecule. In one knee pain report, four patients received BPC-157 with thymosin β4, the full-length protein rather than the TB-500 fragment. The study had no untreated group, so it cannot isolate the effect of each peptide.",
      source: { label: "Lee and Padgett, 2021 (knee pain)", href: "https://pubmed.ncbi.nlm.nih.gov/34324435/" },
    },
  ],
};
