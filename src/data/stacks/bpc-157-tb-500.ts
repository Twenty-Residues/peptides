import type { StackRecord } from "../../../data/kinds";

export const bpc157Tb500: StackRecord = {
  slug: "bpc-157-tb-500",
  status: "draft",
  name: "BPC-157 and TB-500",
  aka: ["Wolverine"],
  compounds: ["bpc-157", "tb-500"],
  evidenceGap: [
    {
      text: "Neither monograph cites a study of BPC-157 and TB-500 given together. What each one does alone cannot show what they do as a pair.",
      source: "[CITATION NEEDED: a dated PubMed and ClinicalTrials.gov search for BPC-157 given with TB-500]",
    },
    {
      text: "The nearest human record used a different molecule. In one knee pain report, four patients received BPC-157 with thymosin β4, the full-length protein rather than the TB-500 fragment. The study had no untreated group, so it cannot isolate the effect of each peptide.",
      source: { label: "Lee and Padgett, 2021 (knee pain)", href: "https://pubmed.ncbi.nlm.nih.gov/34324435/" },
    },
  ],
};
