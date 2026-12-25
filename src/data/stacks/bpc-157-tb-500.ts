import type { StackRecord } from "../../../data/kinds";

// PubMed, Europe PMC and ClinicalTrials.gov searched for the pair on 2026-12-24:
// 19 PubMed records. One is an animal test of the pair and one a report of three
// patients who received both. No registered trial lists both.
export const bpc157Tb500: StackRecord = {
  slug: "bpc-157-tb-500",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "BPC-157 and TB-500",
  aka: ["Wolverine"],
  compounds: ["bpc-157", "tb-500"],
  evidenceGap: [
    { text: "We found no controlled human trial of BPC-157 and TB-500 together.", source: null },
    {
      text: "One rat study did test the pair, after Achilles tendon repair. The combination did no better than either peptide alone, and each test used four tendons per group. The paper calls its TB-500 synthetic thymosin beta-4 and gives no sequence, so which molecule the rats received is unclear.",
      source: { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" },
    },
    {
      text: "Three people did receive both, for numbness after dental surgery. The same injections also held a third peptide, a steroid and a local anesthetic. All three recovered most of their feeling. There was no comparison group, and the authors say natural recovery could explain it. The report cannot show what the pair did.",
      source: { label: "Froum et al., 2026 (three dental nerve injury cases)", href: "https://pubmed.ncbi.nlm.nih.gov/42876687/" },
    },
    {
      text: "An earlier knee pain report used a different molecule. Four patients received BPC-157 with thymosin β4, the full-length protein rather than the TB-500 fragment. The study had no untreated group, so it cannot isolate the effect of each peptide.",
      source: { label: "Lee and Padgett, 2021 (knee pain)", href: "https://pubmed.ncbi.nlm.nih.gov/34324435/" },
    },
    {
      text: "Some people use both anyway. In one set of US clinical notes, 134 of 1,039 confirmed BPC-157 users were also recorded as using TB-500. A language model read the notes, and the authors say the study cannot establish benefit or safety.",
      source: { label: "Venkatakrishnan et al., 2026 (US clinical notes)", href: "https://pubmed.ncbi.nlm.nih.gov/43122278/" },
    },
  ],
};
