import type { ComparatorRecord } from "../../../data/kinds";

// PubMed searched for the pair on 2026-12-25: one record, the cell study.
// The 1998 pilot is not in PubMed and its DOI record has no abstract. We read
// only the account in the 2018 review, so the text says so.
const cells = { label: "McCormack et al., 2001 · skin cells in the laboratory", href: "https://pubmed.ncbi.nlm.nih.gov/11176716/" };
const review = { label: "Pickart & Margolina, 2018 (review, PMC)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6073405/" };
const miller = { label: "Miller et al., 2006 (randomized post-laser skin study)", href: "https://pubmed.ncbi.nlm.nih.gov/16847171/" };
const trials = { label: "Sitohang et al., 2022 · review of tretinoin trials", href: "https://pubmed.ncbi.nlm.nih.gov/35620028/" };
const weiss = { label: "Weiss et al., 1988 · tretinoin and sun-damaged skin", href: "https://pubmed.ncbi.nlm.nih.gov/3336176/" };
const griffiths = { label: "Griffiths et al., 1993 · tretinoin and collagen formation", href: "https://pubmed.ncbi.nlm.nih.gov/8336752/" };

export const tretinoin: ComparatorRecord = {
  slug: "tretinoin",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "Tretinoin",
  type: "drug",
  description: "Tretinoin is a drug applied to the skin. It is not a peptide.",
  compounds: ["ghk-cu"],
  topics: ["Wrinkles and skin quality", "Collagen production in skin"],
  hook: [
    { text: "Trials back tretinoin for sun damage;", source: trials },
    { text: "GHK-Cu’s trial showed no wrinkle advantage.", source: miller },
  ],
  summary: [
    { text: "A review of seven randomized trials found that tretinoin improved wrinkles and uneven color in sun-damaged skin.", source: trials },
    { text: "GHK-Cu has far less behind it. In a study of 13 people after laser treatment, adding it made no measured difference to wrinkles.", source: miller },
    { text: "That study tested healing after a laser, not sun damage, so the results cannot be ranked against each other.", source: miller },
  ],
  direct: [
    { text: "Two small studies did, and neither settles the question.", source: review },
    { text: "In a 1998 pilot, more women showed increased collagen production in thigh skin with a copper peptide cream (70%) than with tretinoin (40%). We could not open the original paper. This account comes from a later review.", source: review },
    { text: "In a 2001 laboratory study, the two changed growth signals in skin cells in different ways. It did not test skin on people.", source: cells },
  ],
  mechanism: [
    { text: "GHK-Cu is three amino acids bound to copper. Cell and tissue studies link it to collagen production.", source: review },
    { text: "Tretinoin is retinoic acid. In sun-damaged skin, it partly restored the formation of collagen I, the main structural protein in skin.", source: griffiths },
  ],
  differences: [
    {
      aspect: "Main trials",
      a: { text: "A randomized study in which 13 people finished.", source: miller },
      b: { text: "Seven randomized trials in one review. The formulas and outcomes varied.", source: trials },
    },
    {
      aspect: "Wrinkles",
      a: { text: "No difference between groups 12 weeks after laser treatment.", source: miller },
      b: { text: "Improved in all seven trials, with treatment lasting 3 to 24 months.", source: trials },
    },
    {
      aspect: "Collagen in people",
      a: { text: "A review describes a 1998 pilot with an increase in 70% of the women treated.", source: review },
      b: { text: "Collagen I formation rose 80% with tretinoin and fell 14% with the plain cream, in 29 people.", source: griffiths },
    },
    {
      aspect: "Known harms",
      a: { text: "Redness after laser treatment cleared no faster with GHK-Cu. The study was too small and short to show long-term safety.", source: miller },
      b: { text: "Skin irritation was the reported side effect in a 16-week trial.", source: weiss },
    },
  ],
  focusA: [
    { text: "The GHK-Cu question is whether the laboratory effect on collagen shows up on a face. Blinded assessors saw no advantage after laser treatment, although users were more satisfied.", source: miller },
    { text: "A review also cites a study of 41 women that favored a GHK-Cu eye cream over placebo. It was reported at a 2002 meeting, and we could not check it.", source: review },
  ],
  focusB: [
    { text: "The tretinoin question is how much sun damage it can reverse. In a 16-week trial, 14 of 15 people improved on the face. None improved with the plain cream.", source: weiss },
  ],
  combination: [
    { text: "The laboratory study tested each one separately. None of the studies cited here tested the two together on skin.", source: cells },
  ],
  findings: [
    { study: "Systematic review of randomized trials", text: "All seven trials reported better-looking sun-damaged skin. The authors noted that trials used different formulas and measures.", source: trials },
    { study: "Randomized, placebo-controlled trial", text: "All 30 people who finished showed improvement on the forearm treated with tretinoin. The other forearm, treated with a plain cream, did not improve significantly.", source: weiss },
    { study: "Controlled biopsy study", text: "After 10 to 12 months, skin samples showed more collagen I formation with tretinoin than with the plain cream.", source: griffiths },
  ],
  faqs: [
    { q: "Is GHK-Cu a gentler version of tretinoin?", a: [
      { text: "No. They are unrelated molecules, and in skin cells they changed growth signals differently.", source: cells },
      { text: "The cited trials did not compare irritation between them.", source: miller },
    ] },
    { q: "Does GHK-Cu build more collagen than tretinoin?", a: [
      { text: "That is not established. The claim rests on one small 1998 pilot in thigh skin. It counted how many women responded, not whether wrinkles changed.", source: review },
    ] },
  ],
};
