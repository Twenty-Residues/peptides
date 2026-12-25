import type { StackRecord } from "../../../data/kinds";

// PubMed, Europe PMC and ClinicalTrials.gov searched for the pair on 2026-12-24.
// Of 13 PubMed records, 11 are reviews and two are drug-detection papers. No
// registered trial lists both. The muscle claim in 41476424 has no traceable
// experiment: 43056390 cites that review for it, and 42021992 cites 34411101, a dengue paper.
export const cjc1295Ipamorelin: StackRecord = {
  slug: "cjc-1295-ipamorelin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "CJC-1295 and ipamorelin",
  aka: [],
  compounds: ["cjc-1295", "ipamorelin"],
  evidenceGap: [
    { text: "We found no study, in people or in animals, that tested CJC-1295 and ipamorelin together.", source: null },
    {
      text: "A 2026 review says the pair improved muscle strength in mice given a steroid. We could not find that experiment.",
      source: { label: "Mayfield et al., 2026 (review of injectable peptides)", href: "https://pubmed.ncbi.nlm.nih.gov/41476424/" },
    },
    {
      text: "The closest match in that review’s reference list is a rat study. Its rats received a steroid, ipamorelin or both. Muscle strength was higher with both than with the steroid alone. The abstract names no CJC-1295 group.",
      source: { label: "Andersen et al., 2001 (ipamorelin and a steroid in rats)", href: "https://pubmed.ncbi.nlm.nih.gov/11735244/" },
    },
    {
      text: "The claim has since spread. A later review repeats it, but the paper it cites is about dengue fever.",
      source: { label: "Mavrych et al., 2026 (review of peptides and aging)", href: "https://pubmed.ncbi.nlm.nih.gov/42021992/" },
    },
    {
      text: "The idea behind the pair comes from other molecules. In 18 healthy men, growth hormone-releasing hormone and an early growth hormone-releasing peptide raised growth hormone synergistically. The study measured a short-term hormone response. It did not measure muscle, fat or recovery.",
      source: { label: "Bowers et al., 1990 (hormone response in healthy men)", href: "https://pubmed.ncbi.nlm.nih.gov/2108187/" },
    },
    {
      text: "Related peptides have been taken together for months. In 14 men on testosterone, IGF-1 rose while they took sermorelin with GHRP-2 and GHRP-6. The study looked back at medical records and had no comparison group.",
      source: { label: "Sigalos et al., 2017 (medical records of 14 men)", href: "https://pubmed.ncbi.nlm.nih.gov/28830317/" },
    },
    {
      text: "Two materials share the name CJC-1295. The human trials used the long-acting version, which binds albumin. A 2026 review found no controlled human study of the version without the albumin-binding part, so results for one cannot be assumed for the other.",
      source: { label: "Dominikowski et al., 2026 (review of growth hormone peptides)", href: "https://pubmed.ncbi.nlm.nih.gov/42395176/" },
    },
  ],
};
