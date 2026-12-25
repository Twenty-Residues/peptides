import type { StackRecord } from "../../../data/kinds";

// PubMed, Europe PMC and ClinicalTrials.gov searched on 2026-12-24 for all three,
// and for GHK-Cu with BPC-157, TB-500 or thymosin β4. Of nine PubMed records,
// eight are reviews and one is the scalp study below. No registered trial matched.
export const ghkCuBpc157Tb500: StackRecord = {
  slug: "ghk-cu-bpc-157-tb-500",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "GHK-Cu, BPC-157 and TB-500",
  aka: [],
  compounds: ["ghk-cu", "bpc-157", "tb-500"],
  evidenceGap: [
    { text: "We found no study, in people or in animals, that tested GHK-Cu, BPC-157 and TB-500 together.", source: null },
    { text: "Our search also found no study pairing GHK-Cu with BPC-157, or GHK-Cu with TB-500.", source: null },
    {
      text: "Two of the three have been tested as a pair. In rats with a repaired Achilles tendon, BPC-157 with TB-500 did no better than either peptide alone. Each test used four tendons per group. GHK-Cu was not part of the study.",
      source: { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" },
    },
    {
      text: "Three dental patients also received BPC-157 with TB-500, mixed with a third peptide, a steroid and a local anesthetic. The report had no comparison group, so it cannot show what the pair did.",
      source: { label: "Froum et al., 2026 (three dental nerve injury cases)", href: "https://pubmed.ncbi.nlm.nih.gov/42876687/" },
    },
    {
      text: "A copper peptide has been mixed with a relative of TB-500. In a scalp study of 1,000 people with hair loss, the mixture held copper tripeptide-1, thymosin β4 and four growth factors. It lists neither BPC-157 nor the TB-500 fragment. There was no comparison group, so no result can be credited to one ingredient.",
      source: { label: "Kapoor and Shome, 2018 (scalp injections for hair loss)", href: "https://pubmed.ncbi.nlm.nih.gov/29482481/" },
    },
    {
      text: "The human study behind GHK-Cu’s own tier tested skin care after laser treatment. Thirteen people finished it. Those using GHK-Cu were more satisfied, but objective skin measures showed no significant advantage. It does not address injury repair or a mixture.",
      source: { label: "Miller et al., 2006 (randomized post-laser skin study)", href: "https://pubmed.ncbi.nlm.nih.gov/16847171/" },
    },
  ],
};
