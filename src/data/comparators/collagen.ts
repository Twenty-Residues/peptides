import type { ComparatorRecord } from "../../../data/kinds";

// PubMed searched for BPC-157 with collagen peptides on 2026-12-25. None of the
// 18 records tests one against the other; "collagen" there is an outcome.
const bicer = { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" };
const staresinic = { label: "Staresinic et al., 2003 · cut Achilles tendon in rats", href: "https://pubmed.ncbi.nlm.nih.gov/14554208/" };
const vasireddi = { label: "Vasireddi et al., 2025 (orthopedic systematic review)", href: "https://pubmed.ncbi.nlm.nih.gov/40756949/" };
const hamstring = { label: "ClinicalTrials.gov – hamstring injury (NCT07437547)", href: "https://clinicaltrials.gov/study/NCT07437547" };
const praet = { label: "Praet et al., 2019 · collagen peptides in Achilles tendinopathy", href: "https://pubmed.ncbi.nlm.nih.gov/30609761/" };
const latini = { label: "Latini et al., 2026 · review of tendon and ligament tears", href: "https://pubmed.ncbi.nlm.nih.gov/42666580/" };
const balshaw = { label: "Balshaw et al., 2023 · collagen peptides with weight training", href: "https://pubmed.ncbi.nlm.nih.gov/37436929/" };
const miyamoto = { label: "Miyamoto et al., 2025 · muscle and tendon stiffness", href: "https://pubmed.ncbi.nlm.nih.gov/40623147/" };
const shaw = { label: "Shaw et al., 2017 · gelatin and collagen synthesis", href: "https://pubmed.ncbi.nlm.nih.gov/27852613/" };

export const collagen: ComparatorRecord = {
  slug: "collagen",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  name: "Collagen peptides",
  type: "supplement",
  description: "Collagen peptides are a food supplement made by breaking collagen protein into small pieces. They are a mixture, not one defined peptide.",
  compounds: ["bpc-157"],
  topics: ["Tendon strength", "Collagen remodeling"],
  hook: [
    { text: "Collagen has small, mixed human tendon trials;", source: latini },
    { text: "BPC-157’s tendon evidence is animal work.", source: vasireddi },
  ],
  summary: [
    { text: "Collagen peptides have been tested in people with tendon problems, but a 2026 review rated the evidence for tears as sparse and low certainty.", source: latini },
    { text: "BPC-157 has mostly been tested in animals.", source: vasireddi },
    { text: "Its rat tendon studies disagree. One reported stronger tendons.", source: staresinic },
    { text: "A newer one found no significant gain.", source: bicer },
    { text: "That review called for larger placebo-controlled trials before drawing firm conclusions.", source: latini },
  ],
  direct: [
    { text: "We found none. One trial of collagen peptides enrolled people with Achilles tendon pain.", source: praet },
    { text: "The BPC-157 tendon studies used rats with a cut tendon. Tendon strength meant breaking load in those animals.", source: staresinic },
    { text: "In people taking collagen, researchers measured stiffness instead.", source: miyamoto },
  ],
  mechanism: [
    { text: "BPC-157 is a synthetic chain of 15 amino acids. In rats it was linked to more collagen and repair cells at the injury.", source: staresinic },
    { text: "Collagen supplements supply amino acids. After people took gelatin, a related collagen product, before exercise, a blood marker of collagen production doubled.", source: shaw },
  ],
  differences: [
    {
      aspect: "Tested in people with tendon problems",
      a: { text: "A trial in hamstring injury is recruiting. It has no posted results.", source: hamstring },
      b: { text: "Yes. Six studies met the criteria of a 2026 review, and three of them covered tears or surgery.", source: latini },
    },
    {
      aspect: "Best result",
      a: { text: "Rats with a cut Achilles tendon had stronger tendons and moved better than control rats.", source: staresinic },
      b: { text: "In 20 people with Achilles pain, function and pain scores improved more during collagen periods than placebo periods. Everyone also did calf exercises.", source: praet },
    },
    {
      aspect: "Result that found no benefit",
      a: { text: "In rats with a repaired Achilles tendon, strength did not differ significantly from controls. Each test used four tendons per group.", source: bicer },
      b: { text: "In 39 healthy men, 15 weeks of weight training changed tendons equally with collagen and placebo.", source: balshaw },
    },
    {
      aspect: "Known safety",
      a: { text: "Unsettled. A 2025 orthopedic review found one clinical study against 35 preclinical ones.", source: vasireddi },
      b: { text: "No adverse events were reported in the 20-person Achilles trial. That is too few people to find uncommon harms.", source: praet },
    },
  ],
  focusA: [
    { text: "The BPC-157 question is whether results in rats carry over to injured people. A placebo-controlled hamstring trial is recruiting and has no posted results.", source: hamstring },
  ],
  focusB: [
    { text: "The collagen question is whether a supplement adds anything to exercise. One small trial in Achilles pain suggests it may.", source: praet },
    { text: "A trial in healthy men found no added change in tendons.", source: balshaw },
  ],
  combination: [
    { text: "None of the studies cited here gave BPC-157 with a collagen supplement. The effect of using both is unknown.", source: vasireddi },
  ],
  findings: [
    { study: "Systematic review", text: "Collagen products were associated with better pain and function after tendon and ligament injury. Most oral products held several ingredients, so the effect of collagen alone is unclear.", source: latini },
    { study: "Randomized crossover pilot", text: "In 20 people with Achilles tendon pain, function scores improved more while they took collagen peptides.", source: praet },
    { study: "Randomized, placebo-controlled trial", text: "In 50 healthy inactive men, Achilles tendon stiffness rose with collagen and not with placebo. Tendon size and maximum strength did not change.", source: miyamoto },
    { study: "Randomized, placebo-controlled trial", text: "Collagen added nothing to weight training on tendon size or mechanical properties.", source: balshaw },
    { study: "Randomized crossover study", text: "In eight healthy men, gelatin with vitamin C raised a blood marker of collagen production. The study did not measure injuries.", source: shaw },
  ],
  faqs: [
    { q: "Is BPC-157 a type of collagen?", a: [
      { text: "No. BPC-157 is one synthetic 15-residue peptide.", source: staresinic },
      { text: "Collagen supplements are mixtures of protein fragments.", source: latini },
    ] },
    { q: "Does collagen help a torn tendon heal?", a: [
      { text: "The evidence is limited. A 2026 review found a cautiously positive signal, and only one tear study tested a clearly defined peptide product.", source: latini },
    ] },
  ],
};
