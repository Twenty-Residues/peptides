import type { Tier } from "./evidence";

/** A verifiable citation. `href` must point to a fixed record (PMID/PMCID/DOI/
 *  label), never a search query. */
export type Source = { label: string; href: string };

export type Claim = {
  text: string;
  tier: Tier;
  /**
   * "regulatory" facts (e.g. approval status) are Tier 1 by provenance but say
   * nothing about efficacy, so they are excluded from the evidence floor.
   */
  kind?: "efficacy" | "regulatory";
  source?: Source;
  /** Set when a newer record overtakes this claim. See {@link Supersession}. */
  supersededBy?: Supersession;
};

/** Regulatory posture — stated as fact, per VOICE.md (replaces "dosage"). */
export type Regulatory = {
  status: "approved" | "approved-abroad" | "research-only" | "withdrawn";
  /** Plain-language detail: what/where it's approved, or why it isn't. */
  detail: string;
  source?: Source;
};

/** Amino-acid sequence, structured so modified / non-natural peptides are
 *  represented honestly rather than as a misleading one-letter string. */
export type Sequence = {
  /** One-letter or three-letter representation, whichever is correct. */
  residues: string;
  /** Modifications / caveats (acylation, D-amino acids, undisclosed, etc.). */
  note?: string;
  source?: Source;
};

export type Safety = { text: string; source?: Source };
export type FAQ = { q: string; a: string };
export type ChangeLogEntry = { date: string; note: string };

/**
 * A pointer from something on the page to the record that has overtaken it.
 * Set on a claim (banner under the claim) or on the entry (banner above the
 * evidence section). The site must not contradict itself: when a news story
 * or a newer record changes what a claim says, either the claim is raised to
 * match or it carries this.
 */
export type Supersession = {
  /** Site path (e.g. /news/…) or a fixed-record URL. */
  href: string;
  /** One line: what changed and what the reader should read instead. */
  note: string;
};

/** A named medical reviewer. Never filled with a placeholder. */
export type Reviewer = { name: string; credential: string };

/** Tiers of the efficacy claims only — what the floor badge should reflect. */
export function efficacyTiers(p: Peptide): Tier[] {
  const efficacy = p.claims.filter((c) => c.kind !== "regulatory");
  return (efficacy.length > 0 ? efficacy : p.claims).map((c) => c.tier);
}

/**
 * Examine-style "research snapshot": quantities computed from the entry so the
 * evidence base is legible at a glance and can never drift from the data.
 */
export type Snapshot = {
  /** Distinct cited sources across claims + regulatory + safety. */
  references: number;
  /** Efficacy claims backed by human data (tier 1–2). */
  humanClaims: number;
  /** Total efficacy claims. */
  totalClaims: number;
  /** Strongest tier any efficacy claim reaches (the floor badge). */
  floor: Tier | null;
};

export function snapshot(p: Peptide): Snapshot {
  const hrefs = new Set<string>();
  for (const c of p.claims) if (c.source) hrefs.add(c.source.href);
  if (p.regulatory?.source) hrefs.add(p.regulatory.source.href);
  for (const s of p.safety ?? []) if (s.source) hrefs.add(s.source.href);
  if (p.sequence?.source) hrefs.add(p.sequence.source.href);

  const efficacy = p.claims.filter((c) => c.kind !== "regulatory");
  const tiers = efficacy.map((c) => c.tier);
  return {
    references: hrefs.size,
    humanClaims: efficacy.filter((c) => c.tier <= 2).length,
    totalClaims: efficacy.length,
    floor: tiers.length ? (Math.min(...tiers) as Tier) : null,
  };
}

export type Peptide = {
  slug: string;
  name: string;
  aka?: string[];
  class: string;
  /** One-line deck: the evidence position, not the sentiment (≤12 words). */
  hook: string;
  /** 2–3 sentence honest summary: mechanism + what it's studied for + status. */
  summary: string;
  /** Accessible "how it works" — one short paragraph. */
  mechanism?: string;
  sequence?: Sequence;
  regulatory?: Regulatory;
  safety?: Safety[];
  faqs?: FAQ[];
  /**
   * Open questions — what the record cannot yet answer, phrased so an
   * enthusiast and a skeptic would each pick it up. We publish the question,
   * never the answer. The share unit of the monograph.
   */
  openQuestions?: string[];
  tags: string[];
  claims: Claim[];
  /**
   * The named medical reviewer. Leave unset until a real person has reviewed
   * the entry: the byline then shows the honest "pending" line.
   */
  reviewedBy?: Reviewer;
  /**
   * ISO date the content last changed — drives "Last updated", the sitemap's
   * lastModified and dateModified. A review that changes nothing does not
   * move it.
   */
  updated?: string;
  /**
   * ISO date an editor last re-read the entry against the record and found it
   * still accurate. Distinct from `updated`; never older than it. Checked by
   * scripts/check-review.mjs (warn past 90 days, fail past 180).
   */
  reviewed: string;
  /** Set when the whole entry is overtaken (banner above the evidence). */
  supersededBy?: Supersession;
  changelog?: ChangeLogEntry[];
};

/**
 * Everything a catalog card or search result needs, and nothing else. The
 * catalog explorer is a client component, so whatever it receives is
 * serialized into the page; sending the full monographs there roughly
 * tripled the payload. Build with `cardData(p)` on the server.
 */
export type CardData = {
  slug: string;
  name: string;
  aka: string[];
  class: string;
  hook: string;
  summary: string;
  tags: string[];
  /** Strongest efficacy tier (the badge). */
  floor: Tier | null;
  humanClaims: number;
  totalClaims: number;
  references: number;
  regulatory: Regulatory["status"] | null;
};

export function cardData(p: Peptide): CardData {
  const snap = snapshot(p);
  return {
    slug: p.slug,
    name: p.name,
    aka: p.aka ?? [],
    class: p.class,
    hook: p.hook,
    summary: p.summary,
    tags: p.tags,
    floor: snap.floor,
    humanClaims: snap.humanClaims,
    totalClaims: snap.totalClaims,
    references: snap.references,
    regulatory: p.regulatory?.status ?? null,
  };
}

/** Date of the sourced-review pass that verified every entry below. */
const REVIEWED = "2026-09-19";
/** December 2026 status review: Drugs@FDA, PubMed and ClinicalTrials.gov re-checked. */
const C1A_REVIEW = "2026-12-20";
const HEALTH_REVIEW = "2026-12-20";
const DEC_REVIEW = "2026-12-15";
/**
 * Backfill for `reviewed`. Inferred, not a fresh review: it is the date of the
 * December 2026 status review, the latest re-check each entry's changelog
 * records. That pass re-checked regulatory status and new trials; it did not
 * re-read every claim. The September batch date (REVIEWED) can't be used: it
 * is older than every entry's `updated`, and ten entries were added after it.
 */
const BACKFILL_REVIEWED = DEC_REVIEW;
const VERIFIED_LOG: ChangeLogEntry[] = [
  {
    date: REVIEWED,
    note: "Sourced review – every claim checked against primary literature; sequence, regulatory status, safety, and FAQs added.",
  },
];

export const peptides: Peptide[] = [
  // ── Metabolic / GLP-1 axis ────────────────────────────────────────────────
  {
    slug: "semaglutide",
    name: "Semaglutide",
    aka: ["Ozempic", "Wegovy", "Rybelsus"],
    class: "GLP-1 receptor agonist",
    hook: "FDA-approved for four indications; ~14.9% mean weight loss in STEP 1.",
    summary:
      "FDA-approved for type 2 diabetes, chronic weight management, cardiovascular risk reduction and a form of fatty liver disease (MASH), with some of the largest randomized outcome data of any peptide in this catalog. A long-acting GLP-1 analog, it turns down appetite and slows gastric emptying.",
    mechanism:
      "Semaglutide mimics GLP-1, a gut hormone released after eating. It boosts glucose-dependent insulin release, slows how fast the stomach empties, and acts on appetite centers in the hypothalamus – so you feel full sooner and stay full longer. A fatty-acid chain lets it bind albumin in the blood, stretching its action to about a week per dose.",
    sequence: {
      residues:
        "GLP-1(7-37) backbone with Aib8, Arg34, and a C18 di-acid on Lys26",
      note: "A modified analog of human GLP-1, not a natural sequence: Aib at position 8 resists DPP-4, and the acylation on Lys26 binds albumin for a ~1-week half-life. Not cleanly representable as plain one-letter code.",
      source: {
        label: "FDA label – Ozempic (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2017/209637lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA-approved: Ozempic injection (type 2 diabetes, 2017); oral semaglutide for type 2 diabetes (2019 as Rybelsus, now labeled Ozempic tablets; cardiovascular risk reduction added 2025, a higher maintenance dose in 2026); Wegovy injection (chronic weight management, 2021; cardiovascular risk reduction, 2024; noncirrhotic MASH with F2–F3 fibrosis under accelerated approval, 2025; a higher dose, 2026); and Wegovy tablets (chronic weight management, 2025).",
      source: {
        label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
      },
    },
    safety: [
      {
        text: "Most common effects are gastrointestinal – nausea, vomiting, diarrhea – usually easing over time. The label carries a boxed warning for thyroid C-cell tumors (seen in rodents) and contraindicates use with a personal or family history of medullary thyroid carcinoma or MEN 2.",
        source: {
          label: "FDA label – Wegovy (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2021/215256s000lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Is semaglutide the same as Ozempic and Wegovy?",
        a: "Yes – those are brand names for semaglutide at different doses and indications. Ozempic (an injection, and tablets formerly sold as Rybelsus) is for type 2 diabetes; Wegovy (an injection or tablets) is for weight management, and the injection is also approved for cardiovascular risk reduction and MASH.",
      },
      {
        q: "Does the weight come back if you stop?",
        a: "Trials show much of the lost weight tends to return after stopping, because the appetite effects depend on continued dosing. It is studied as an ongoing therapy, not a short course.",
      },
    ],
    openQuestions: [
      "SELECT showed fewer cardiovascular events in people without diabetes, and the trial was not designed to separate the weight loss from the molecule. How much of the benefit is each?",
      "Most of the weight returns after stopping. Is that a failure of the drug, or confirmation that obesity behaves like other chronic conditions that need ongoing treatment?",
      "Trial exposure is measured in years; population use will be measured in decades. What would a 20-year signal look like, and who is positioned to see it first?",
    ],
    tags: ["metabolic", "GLP-1", "approved"],
    claims: [
      {
        text: "Produced ~14.9% mean body-weight loss vs ~2.4% on placebo over 68 weeks in adults with obesity (STEP 1).",
        tier: 1,
        source: {
          label: "Wilding et al., 2021 (NEJM, STEP 1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33567185/",
        },
      },
      {
        text: "Cut major adverse cardiovascular events by ~20% in patients with cardiovascular disease and obesity but not diabetes (SELECT).",
        tier: 1,
        source: {
          label: "Lincoff et al., 2023 (NEJM, SELECT)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37952131/",
        },
      },
      {
        text: "FDA-approved as Ozempic tablets (oral semaglutide, formerly Rybelsus) for type 2 diabetes, including a higher maintenance dose approved in December 2026 on the PIONEER PLUS trial.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Ozempic tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s032s035lbl.pdf",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added the MASH accelerated approval (Aug 2025), the oral cardiovascular indication (Oct 2025), Wegovy tablets (Dec 2025), a higher Wegovy injection dose (Mar 2026) and a higher Ozempic tablet dose (Dec 2026)." }],
  },
  {
    slug: "tirzepatide",
    name: "Tirzepatide",
    aka: ["Mounjaro", "Zepbound"],
    class: "GIP / GLP-1 dual receptor agonist",
    hook: "Dual GIP/GLP-1 agonist: ~20.9% mean weight loss on the top dose.",
    summary:
      "In its pivotal obesity trial, SURMOUNT-1, the top dose produced ~20.9% mean body-weight loss at 72 weeks. A once-weekly agonist at both the GIP and GLP-1 receptors, it is FDA-approved for type 2 diabetes, obesity, obstructive sleep apnea, and cardiovascular risk reduction in type 2 diabetes.",
    mechanism:
      "Tirzepatide activates two gut-hormone receptors at once – GIP and GLP-1 – which together improve insulin response, blunt appetite, and slow gastric emptying. Adding GIP to the GLP-1 effect appears to amplify the metabolic response. A C20 fatty-acid chain gives it a ~5-day half-life.",
    sequence: {
      residues:
        "39-residue GIP-based backbone with Aib at positions 2 and 13, a C20 di-acid on Lys20, and a C-terminal amide",
      note: "A synthetic dual agonist containing non-natural residues and acylation – not representable as plain one-letter code.",
      source: {
        label: "FDA label – Mounjaro (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2022/215866s000lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA-approved: Mounjaro (type 2 diabetes, 2022; extended to children 10 and older in 2025; cardiovascular risk reduction in type 2 diabetes at high risk, 2026) and Zepbound (chronic weight management, 2023; moderate-to-severe obstructive sleep apnea in obesity, 2024).",
      source: {
        label: "FDA label – Mounjaro, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
      },
    },
    safety: [
      {
        text: "Dose-related gastrointestinal effects (nausea, diarrhea, constipation) predominate. It carries the same class boxed warning for thyroid C-cell tumors and the same MTC/MEN 2 contraindication as GLP-1 agonists.",
        source: {
          label: "FDA label – Zepbound (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/217806s000lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "How is tirzepatide different from semaglutide?",
        a: "Semaglutide activates one receptor (GLP-1); tirzepatide activates two (GIP and GLP-1). In trials the dual mechanism has produced larger average weight loss.",
      },
    ],
    openQuestions: [
      "SURMOUNT-1 reported ~21% mean loss, a figure long associated with bariatric surgery, which has 30 years of follow-up. How many years of drug follow-up would make the comparison fair?",
      "Dual agonism beat single agonism on weight, and the head-to-head data cannot yet say why. Is GIP adding efficacy, tolerability, or both?",
      "The sleep-apnea approval rests on weight loss improving apnea. Is that a new indication, or the same one measured differently?",
    ],
    tags: ["metabolic", "GLP-1", "GIP", "approved"],
    claims: [
      {
        text: "Produced ~20.9% mean body-weight reduction at 72 weeks on the top dose vs ~3.1% on placebo (SURMOUNT-1).",
        tier: 1,
        source: {
          label: "Jastreboff et al., 2022 (NEJM, SURMOUNT-1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35658024/",
        },
      },
      {
        text: "FDA-approved for type 2 diabetes, chronic weight management, and obstructive sleep apnea in obesity.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Zepbound (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2023/217806s000lbl.pdf",
        },
      },
      {
        text: "FDA-approved (August 2026) to reduce the risk of major adverse cardiovascular events in adults with type 2 diabetes at high risk, based on SURPASS-CVOT against dulaglutide.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Mounjaro, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added pediatric type 2 diabetes (Dec 2025) and the cardiovascular risk-reduction indication from SURPASS-CVOT (Aug 2026)." }],
  },
  {
    slug: "retatrutide",
    name: "Retatrutide",
    aka: ["LY3437943"],
    class: "GIP / GLP-1 / glucagon triple agonist",
    hook: "Phase 3 reported 25.0% mean weight loss at the top dose.",
    summary:
      "In TRIUMPH-1, adults with obesity without diabetes lost an average of 25.0% of body weight at the highest dose versus 3.9% with placebo over 80 weeks. Retatrutide activates three hormone receptors and remains investigational in the US.",
    mechanism:
      "Retatrutide activates GIP, GLP-1 and glucagon receptors. TRIUMPH-1 compared the whole molecule with placebo. It cannot isolate how much the glucagon receptor contributed to weight loss.",
    sequence: {
      residues: "39-residue peptide with Aib at position 2, α-methylleucine at position 13 and a fatty diacid linked to Lys17",
      note: "Figure 1g identifies selected modifications. The full sequence has not been independently verified letter by letter.",
      source: {
        label: "Li et al., 2024",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/#Fig1",
      },
    },
    regulatory: {
      status: "research-only",
      detail: "Retatrutide remains investigational in the US. FDA says federal law prohibits its use in compounding.",
      source: {
        label: "FDA – Unapproved GLP-1 drugs and weight loss",
        href: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss",
      },
    },
    safety: [
      {
        text: "Gastrointestinal symptoms were the most common adverse events in phase 2. Heart rate rose more at higher doses, peaked at week 24 and then declined.",
        source: {
          label: "Jastreboff et al., 2023 (NEJM, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37366315/",
        },
      },
      {
        text: "In both knee osteoarthritis trials, serious adverse events occurred more often with retatrutide than with placebo. These counts include events regardless of cause.",
        source: {
          label: "Schnitzer et al., 2026 (NEJM, TRIUMPH-4)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43001755/",
        },
      },
    ],
    faqs: [
      {
        q: "What do these results tell us about fertility or sexual function?",
        a: "TRIUMPH-1 measured weight, knee pain and sleep apnea. Those results cannot establish changes in desire, erectile function or fertility, or determine pregnancy risk.",
      },
      {
        q: "Are products labeled for research equivalent to the trial drug?",
        a: "FDA warns that products marketed directly to consumers under research labels have unknown quality. The trial results apply to the material studied.",
      },
    ],
    openQuestions: [
      "How much of the weight change persists after treatment ends?",
      "How do cardiovascular outcomes compare with placebo beyond 80 weeks?",
    ],
    tags: ["metabolic", "GLP-1", "GIP", "glucagon", "investigational"],
    claims: [
      {
        text: "Produced 25.0% mean body-weight loss at 80 weeks on the top dose vs 3.9% on placebo (treatment-regimen estimand) in 2,339 adults with obesity without diabetes; it also reduced knee-osteoarthritis pain and sleep-apnea events in prespecified subgroups (TRIUMPH-1, Phase 3).",
        tier: 1,
        source: {
          label: "Jastreboff et al., 2026 (NEJM, TRIUMPH-1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42814954/",
        },
      },
      {
        text: "Reduced knee-osteoarthritis pain by 1.61 to 1.83 points more than placebo on the 0 to 10 WOMAC pain score at 68 weeks (hybrid estimate) in 445 adults with obesity, with more serious adverse events than placebo (TRIUMPH-4, Phase 3).",
        tier: 1,
        source: {
          label: "Schnitzer et al., 2026 (NEJM, TRIUMPH-4)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43001755/",
        },
      },
      {
        text: "Lowered the apnea-hypopnea index by 8.9 to 15.1 more events per hour than placebo at 80 weeks (hybrid estimate) in 448 adults with type 2 diabetes and moderate-to-severe sleep apnea (TRIUMPH-2-OSA, Phase 3).",
        tier: 1,
        source: {
          label: "Grunstein et al., 2026 (NEJM, TRIUMPH sleep apnea)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42904878/",
        },
      },
      {
        text: "In phase 2, 83% of participants in the highest dose group lost at least 15% of body weight by week 48. Mean loss was 24.2% in that group versus 2.1% with placebo.",
        tier: 2,
        source: {
          label: "Jastreboff et al., 2023 (NEJM, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37366315/",
        },
      },
      {
        text: "Triple agonism at the GLP-1, GIP, and glucagon receptors distinguishes it mechanistically from dual agonists.",
        tier: 3,
        source: {
          label: "Structural insights into retatrutide (PMC)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11255275/",
        },
      },
      {
        text: "FDA reports that no FDA-approved drug contains retatrutide.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA – Unapproved GLP-1 drugs and weight loss",
          href: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss",
        },
      },
    ],
    updated: HEALTH_REVIEW,
    reviewed: HEALTH_REVIEW,
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Added the published Phase 3 TRIUMPH-1 result (NEJM, 2026) as Tier 1; confirmed no approval in Drugs@FDA." }, { date: DEC_REVIEW, note: "Added the published TRIUMPH-4 knee-osteoarthritis and TRIUMPH-2 sleep-apnea results (NEJM, 2026) as Tier 1 claims, so the entry matches the news desk. Reviewed against those records." },
      { date: HEALTH_REVIEW, note: "Corrected positions 2 and 13 and the Lys17 attachment against Figure 1g. Updated safety, US status and the limits of the trial outcomes." },
    ],
  },
  {
    slug: "aod-9604",
    name: "AOD-9604",
    aka: ["hGH fragment 176-191"],
    class: "Growth-hormone fragment",
    hook: "Lipolysis in animals; company-run human trials failed to beat placebo.",
    summary:
      "Company-run human weight-loss trials failed to beat placebo, after preclinical work showed fat-metabolism activity. The synthetic fragment of human growth hormone is still marketed for lipolysis on the animal result.",
    mechanism:
      "AOD-9604 copies the tail end of growth hormone (residues 176–191) that is linked to fat breakdown, without the parts that drive growth or affect blood sugar and IGF-1. In animals it nudged fat metabolism; in people that signal did not translate into meaningful weight loss.",
    sequence: {
      residues: "YLRIVQCRSVEGSCGF",
      note: "The hGH 176–191 fragment with an added N-terminal tyrosine. Secondary-sourced – not letter-verified against a primary sequence database.",
    },
    regulatory: {
      status: "research-only",
      detail:
        "Never approved as a drug. The obesity program failed its larger placebo-controlled trial and was discontinued in the late 2000s; it later appeared as a cosmetic/food-additive ingredient.",
      source: {
        label: "AOD-9604 Metabolic – review (PubMed)",
        href: "https://pubmed.ncbi.nlm.nih.gov/15134286/",
      },
    },
    safety: [
      {
        text: "Reported as well-tolerated in trials; the defining limitation was lack of efficacy on hard endpoints, not toxicity. No long-term human safety data exist.",
        source: {
          label: "AOD-9604 Metabolic – review (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/15134286/",
        },
      },
    ],
    faqs: [
      {
        q: "Does AOD-9604 burn fat?",
        a: "In animals it shifted fat metabolism. In the company-run human obesity trials it did not produce significant weight loss against placebo, which is why the drug program was shelved. The preclinical signal is real; the human result is negative.",
      },
      {
        q: "Does AOD-9604 affect blood sugar or IGF-1 like growth hormone does?",
        a: "No. The fragment keeps the lipolytic region of growth hormone and drops the parts responsible for growth, IGF-1 release, and insulin resistance. That selectivity was the whole design rationale.",
      },
    ],
    openQuestions: [
      "The preclinical lipolysis signal was real and the human weight-loss trials failed. Was the hypothesis wrong, or the trials?",
      "It is sold today on animal data that its own developer's human trials did not confirm. What should that pattern tell a reader about any peptide with only preclinical evidence?",
    ],
    tags: ["metabolic", "GH-fragment", "investigational"],
    claims: [
      {
        text: "Stimulated lipolysis and inhibited lipogenesis in preclinical models without affecting IGF-1 or blood glucose.",
        tier: 3,
        source: {
          label: "Ng et al., 2000 (Horm Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11146367/",
        },
      },
      {
        text: "Did not produce statistically significant weight loss versus placebo in human obesity trials.",
        tier: 2,
        source: {
          label: "AOD-9604 Metabolic – review (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/15134286/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: "2026-10-01", note: "Added FAQs." }, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." }],
  },

  // ── GH secretagogues / GHRH ───────────────────────────────────────────────
  {
    slug: "tesamorelin",
    name: "Tesamorelin",
    aka: ["Egrifta", "Egrifta SV"],
    class: "GHRH analog",
    hook: "FDA-approved for visceral fat in HIV lipodystrophy; benefit reverses on stopping.",
    summary:
      "FDA-approved to reduce excess visceral abdominal fat in adults with HIV-associated lipodystrophy, on controlled trials – the best-evidenced GH-axis peptide here. A stabilized analog of growth hormone-releasing hormone (GHRH), it raises the body’s own GH pulses.",
    mechanism:
      "Tesamorelin is a protected copy of GHRH, the hormone that tells the pituitary to release growth hormone. An added acyl cap on the N-terminus shields it from rapid breakdown, so it drives natural GH pulses rather than replacing GH directly. More GH in turn mobilizes visceral fat.",
    sequence: {
      residues:
        "Human GHRH(1-44) with an N-terminal trans-3-hexenoyl cap and C-terminal amide",
      note: "The acyl cap protects against DPP-4 cleavage and is the load-bearing structural feature.",
      source: {
        label: "FDA label – Egrifta SV (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s012s013lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA-approved (2010) to reduce excess visceral abdominal fat in adults with HIV-associated lipodystrophy. Marketed as Egrifta SV and, since 2025, as Egrifta WR, a new multiple-dose formulation.",
      source: {
        label: "FDA label – Egrifta WR, 2025 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
      },
    },
    safety: [
      {
        text: "The label warns of glucose intolerance and diabetes, injection-site reactions, and possible fluid retention; it is contraindicated in active malignancy and pregnancy. Visceral-fat benefit reverses if the drug is stopped.",
        source: {
          label: "FDA label – Egrifta SV (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s012s013lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Is tesamorelin a growth hormone?",
        a: "No – it prompts your own pituitary to release growth hormone, rather than being GH itself. That is why it is described as a GHRH analog.",
      },
    ],
    openQuestions: [
      "Approved for visceral fat in HIV lipodystrophy, with the benefit reversing on discontinuation. Is a drug you cannot stop a treatment, a maintenance therapy, or something else?",
      "The mechanism is not HIV-specific. Why has no one run the pivotal trial in people without HIV, and what would it cost to find out?",
    ],
    tags: ["GH-axis", "GHRH", "approved"],
    claims: [
      {
        text: "FDA-approved to reduce visceral adipose tissue in HIV-associated lipodystrophy, based on two Phase 3 randomized trials.",
        tier: 1,
        source: {
          label: "FDA label – Egrifta SV (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s012s013lbl.pdf",
        },
      },
      {
        text: "Visceral-fat reduction reverses after discontinuation, so benefit depends on continued use.",
        tier: 1,
        source: {
          label: "FDA label – Egrifta SV (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/022505s012s013lbl.pdf",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added the Egrifta WR formulation (Mar 2025); indication unchanged." }],
  },
  {
    slug: "cjc-1295",
    name: "CJC-1295",
    aka: ["CJC-1295 with DAC"],
    class: "Long-acting GHRH analog",
    hook: "Short trials found higher growth hormone and IGF-1 levels for days.",
    summary:
      "Two short trials in healthy adults found that CJC-1295 with DAC raised growth hormone (GH) and insulin-like growth factor 1 (IGF-1) for days. The trials measured hormone levels and drug clearance. They leave long-term safety and clinical benefit unresolved.",
    mechanism:
      "CJC-1295 mimics growth hormone-releasing hormone (GHRH), which stimulates the pituitary to release GH. Its Drug Affinity Complex (DAC) binds albumin in the blood and prolongs circulation.",
    sequence: {
      residues: "GRF(1–29) core with four substitutions and an added C-terminal lysine derivative carrying the albumin-binding group",
      note: "This structure represents CJC-1295 with DAC. The cited abstract does not identify the four substitution sites.",
      source: {
        label: "Jetté et al., 2005",
        href: "https://pubmed.ncbi.nlm.nih.gov/15817669/",
      },
    },
    regulatory: {
      status: "research-only",
      detail: "CJC-1295 has no FDA-approved indication. FDA flags potential immune reactions, peptide impurities and difficulties verifying the active ingredient in compounded products.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    faqs: [
      {
        q: "Does higher GH mean better erections or fertility?",
        a: "The trials measured GH and IGF-1. Neither is a measure of erections, sexual desire or sperm quality. These trials also cannot establish pregnancy or breastfeeding safety.",
      },
      {
        q: "Do the same findings apply to modified GRF without DAC?",
        a: "The albumin-binding group changes how long the molecule circulates. The half-life reported for CJC-1295 with DAC cannot be assigned to a DAC-free peptide.",
      },
    ],
    safety: [
      {
        text: "The two trials lasted 28 and 49 days. Investigators reported no serious adverse reactions in those studies. Short follow-up limits conclusions about longer exposure.",
        source: {
          label: "Teichman et al., 2006 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16352683/",
        },
      },
      {
        text: "FDA separately identified serious events associated with CJC-1295, including increased heart rate and widespread blood vessel dilation. Its summary gives no event rate.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A review found no established improvement in sexual function, strength or recovery in healthy men despite the hormone response.",
        source: {
          label: "Cheng & Witherspoon, 2026 (Canadian Urological Association Journal)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43209787/",
        },
      },
    ],
    openQuestions: [
      "Which clinical outcomes, if any, improve when GH stays elevated for days?",
      "How often do cardiovascular reactions occur in larger groups over longer follow-up?",
    ],
    tags: ["GH-axis", "GHRH", "investigational"],
    claims: [
      {
        text: "Raised GH 2–10× (for ≥6 days) and IGF-1 1.5–3× (for 9–11 days) after a single dose in healthy adults; half-life ~6–8 days.",
        tier: 2,
        source: {
          label: "Teichman et al., 2006 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16352683/",
        },
      },
      {
        text: "In healthy men studied overnight one week after exposure, GH levels between pulses rose while pulse frequency and size remained similar.",
        tier: 2,
        source: {
          label: "Ionescu & Frohman, 2006 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/17018654/",
        },
      },
      {
        text: "FDA lists CJC-1295 among substances with potential safety risks in compounding.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    updated: HEALTH_REVIEW,
    reviewed: HEALTH_REVIEW,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section citing the human PK studies.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, note: "Distinguished DAC from DAC-free peptides, separated hormone changes from sexual outcomes and added FDA safety reports." },
    ],
  },
  {
    slug: "ipamorelin",
    name: "Ipamorelin",
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Selective in animals; its only placebo-controlled efficacy trial missed.",
    summary:
      "Human data are modest but real: a PK study in volunteers and one placebo-controlled surgical trial that found it well tolerated but no better than placebo. A pentapeptide ghrelin-receptor agonist, it triggers growth hormone release with little effect on cortisol or prolactin in preclinical work – the selectivity that made it a research favorite. It works by a different mechanism than the GHRH analogs.",
    mechanism:
      "Ipamorelin acts on the ghrelin receptor (GHS-R1a), the same 'hunger hormone' receptor that stimulates growth-hormone secretion – a distinct route from GHRH analogs like tesamorelin. Its appeal in early studies was selectivity: a clean GH pulse without a matching rise in cortisol or prolactin.",
    sequence: {
      residues: "Aib-His-D-2-Nal-D-Phe-Lys-NH₂",
      note: "A pentapeptide with non-natural residues (Aib, D-2-naphthylalanine, D-Phe), so it has no valid one-letter representation – shown in three-letter form.",
      source: {
        label: "Raun et al., 1998 (Eur J Endocrinol)",
        href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not approved; investigational. Explored for post-operative ileus but never reached approval; no long-term human safety data.",
      source: {
        label: "Raun et al., 1998 (Eur J Endocrinol)",
        href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
      },
    },
    safety: [
      {
        text: "Seven days of twice-daily intravenous ipamorelin was well tolerated in a placebo-controlled surgical trial: adverse-event rates were no higher than placebo in post-operative patients.",
        source: {
          label: "Beck et al., 2014 (Int J Colorectal Dis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25331030/",
        },
      },
      {
        text: "The selectivity claim – GH release without a matching cortisol or prolactin rise – rests on preclinical work and has not been formally characterized in people over time. No long-term human safety data exist.",
        source: {
          label: "Raun et al., 1998 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
        },
      },
    ],
    faqs: [
      {
        q: "Has ipamorelin ever been tested in people?",
        a: "Yes, more than most research peptides. A human PK study mapped its GH response, and a Phase 2 placebo-controlled trial tested it for post-surgical gut recovery. It was well tolerated but did not beat placebo, and the program did not continue.",
      },
      {
        q: "How is ipamorelin different from CJC-1295 or tesamorelin?",
        a: "Different receptor. Ipamorelin mimics ghrelin at the GHS-R1a receptor; CJC-1295 and tesamorelin are GHRH analogs. They are often paired on the theory that the two signals add, but that combination has not been tested in a controlled human trial.",
      },
    ],
    openQuestions: [
      "Selectivity, GH without cortisol, is the whole pitch, and the only placebo-controlled efficacy trial missed its endpoint. Does a clean mechanism count for anything when the outcome trial does not?",
      "The half-life is about two hours. What does a two-hour GH pulse do over months that a longer one would not, and has anyone measured it?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      {
        text: "Selective GH release with little effect on ACTH, cortisol, or prolactin in preclinical models.",
        tier: 3,
        source: {
          label: "Raun et al., 1998 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
        },
      },
      {
        text: "Acts as a ghrelin-receptor (GHS-R1a) agonist – a different mechanism from the GHRH analogs.",
        tier: 3,
        source: {
          label: "Raun et al., 1998 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
        },
      },
      {
        text: "Produced a single, dose-dependent GH pulse in healthy volunteers, with a terminal half-life of about two hours.",
        tier: 2,
        source: {
          label: "Gobburu et al., 1999 (Pharm Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/10496658/",
        },
      },
      {
        text: "Did not shorten time to first tolerated meal versus placebo in a Phase 2 trial of postoperative ileus after bowel resection (n=114).",
        tier: 2,
        source: {
          label: "Beck et al., 2014 (Int J Colorectal Dis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25331030/",
        },
      },
      {
        text: "No approved human indication; remains investigational.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Raun et al., 1998 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9849822/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added the human PK study and the Phase 2 ileus RCT as Tier 2 claims; added safety and FAQs.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
    ],
  },

  // ── Repair / recovery ─────────────────────────────────────────────────────
  {
    slug: "bpc-157",
    name: "BPC-157",
    aka: ["Body Protection Compound-157"],
    class: "Synthetic pentadecapeptide (gastric-derived)",
    hook: "Rodent studies, mostly from one lab; no completed human efficacy trial.",
    summary:
      "No completed placebo-controlled human efficacy trial exists. The healing evidence is from animal models of tendon, muscle, and gut-lining repair, and it comes largely from one research group. BPC-157 is a synthetic 15-amino-acid peptide described as a partial sequence of a protein from gastric juice.",
    mechanism:
      "In animal work, BPC-157 appears to promote healing by encouraging new blood vessel growth and modulating growth factor and nitric oxide signaling at injury sites. The parent 'Body Protection Compound' protein is not well characterized in protein databases, so the peptide is best described as a synthetic fragment.",
    sequence: {
      residues: "GEPPPGKPADDAGLV",
      note: "A 15-residue synthetic peptide (note the three consecutive prolines). No UniProt entry exists for the isolated peptide, so the sequence is secondary-sourced – not letter-verified against a primary database.",
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not approved for human use in any major jurisdiction. A Phase 2 trial for acute hamstring injury and a Phase 1 trial after rotator-cuff repair are registered; neither has results yet.",
      source: {
        label: "Safety of intravenous BPC-157 in humans (PubMed)",
        href: "https://pubmed.ncbi.nlm.nih.gov/40131143/",
      },
    },
    safety: [
      {
        text: "No long-term human safety data exist; the only human exposure of note is a two-person intravenous safety pilot. Because supply is gray-market, identity and purity are not assured.",
        source: {
          label: "Safety of intravenous BPC-157 in humans (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40131143/",
        },
      },
    ],
    faqs: [
      {
        q: "Does BPC-157 heal injuries in people?",
        a: "That hasn't been shown. The healing evidence is from rodent and in-vitro studies, mostly from a single research group. No completed placebo-controlled human efficacy trial exists yet.",
      },
    ],
    openQuestions: [
      "Fifteen years of rodent studies, mostly from one laboratory. Is that a warning sign, or just what happens when nobody else is funded to look?",
      "No controlled trial in injured people has reported results. What has stood in the way: cost, regulation, or the lack of a sponsor with something to gain?",
      "A Phase 2 hamstring trial is now registered. If it misses, does the community update? If it hits, do the skeptics?",
    ],
    tags: ["repair", "gut", "investigational"],
    claims: [
      {
        text: "Accelerated tendon, muscle, and gut-lining healing in rodent injury models.",
        tier: 3,
        source: {
          label: "Chang et al., 2011 (J Appl Physiol) – via PMC",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6271067/",
        },
      },
      {
        text: "No completed placebo-controlled human efficacy trial; the first Phase 2 RCT is only recently registered.",
        tier: 4,
        source: {
          label: "Safety of intravenous BPC-157 in humans (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40131143/",
        },
      },
      {
        text: "No approved human indication in any major regulatory jurisdiction.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Safety of intravenous BPC-157 in humans (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40131143/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered rotator-cuff Phase 1 trial. No new published human trial." }],
  },
  {
    slug: "tb-500",
    name: "TB-500",
    aka: ["Thymosin β4 fragment"],
    class: "Synthetic actin-binding fragment of thymosin β4",
    hook: "A cardiovascular study has yet to report results for this fragment.",
    summary:
      "The registered TB-500 study examines safety and cardiovascular markers in adults with stable atherosclerotic disease. It has no posted results and does not test injury recovery. TB-500 is a seven-residue fragment of thymosin β4.",
    mechanism:
      "TB-500 copies part of the actin-binding region of thymosin β4. Researchers distinguish the acetylated fragment from the full protein, the unacetylated sequence and the smaller peptides formed as TB-500 breaks down.",
    sequence: {
      residues: "Ac-LKKTETQ",
      note: "The acetyl group caps the seven-residue sequence LKKTETQ. The parent protein contains 43 residues.",
      source: {
        label: "Rahaman et al., 2024 (TB-500 and metabolites)",
        href: "https://pubmed.ncbi.nlm.nih.gov/38382158/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "TB-500 is investigational in the US. FDA discusses the LKKTETQ fragment separately from full-length thymosin β4 in its review of compounding risks.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "FDA flags potential immune reactions to compounded thymosin β4 fragments because peptides can aggregate or contain impurities. Its review identifies no human exposure data for products containing the fragment.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "The cardiovascular trial tracks adverse events over 12 weeks on stable background therapy. It excludes pregnancy and breastfeeding. With no results posted, the record cannot establish interactions, reproductive effects or long-term safety.",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
    ],
    faqs: [
      {
        q: "Is TB-500 the same as thymosin β4?",
        a: "No. Studies of the full 43-residue protein cannot establish how its acetylated seven-residue fragment affects healing or safety in people.",
      },
    ],
    openQuestions: [
      "How do adverse event rates compare between the TB-500 and placebo groups?",
      "How do the effects of the intact fragment and its breakdown products differ in human tissue?",
    ],
    tags: ["repair", "investigational"],
    claims: [
      {
        text: "In a fibroblast wound-healing assay, only a breakdown product (Ac-LKKTE) showed significant activity compared with the control. The intact TB-500 fragment did not.",
        tier: 3,
        source: {
          label: "Rahaman et al., 2024 (TB-500 and metabolites)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38382158/",
        },
      },
      {
        text: "A registered phase 1/2 trial in stable atherosclerotic cardiovascular disease is recruiting. Its endpoints do not measure tendon or muscle repair.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
    ],
    updated: C1A_REVIEW,
    reviewed: C1A_REVIEW,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Cited the no-human-trial claim to the 2012 thymosin β4 review, whose trial list covers only the full protein.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the first registered trial of the fragment (NCT07487363, no results). Removed a sequence-identity statement from the evidence claims (it stays under Sequence), so the evidence badge reflects the preclinical record." },
      { date: C1A_REVIEW, note: "Removed two citations to an unrelated fungal identification paper. Separated the acetylated fragment from its metabolites and the full protein." },
    ],
  },
  {
    slug: "ghk-cu",
    name: "GHK-Cu",
    aka: ["Copper tripeptide-1"],
    class: "Copper-binding tripeptide",
    hook: "After laser resurfacing, wrinkle scores showed no advantage with GHK-Cu.",
    summary:
      "In a small randomized study after laser resurfacing, participants using GHK-Cu reported higher satisfaction. Objective assessments found no significant difference in wrinkles or overall skin quality between groups. GHK-Cu is a copper-binding tripeptide.",
    mechanism:
      "The amino acids glycine, histidine and lysine form GHK, which binds copper. Researchers have studied the resulting complex in cell and tissue models of collagen production and repair.",
    sequence: {
      residues: "GHK",
      note: "The active species is the 1:1 GHK–Cu²⁺ chelate, not the bare peptide.",
      source: {
        label: "Pickart & Margolina, 2018 (review, PMC)",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6073405/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "GHK-Cu appears in cosmetic formulations. FDA addresses injectable GHK-Cu separately in its review of substances proposed for compounding.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "Thirteen participants completed the post-laser study. Redness did not resolve significantly faster with GHK-Cu. Twelve weeks of skin assessments cannot establish long-term safety.",
        source: {
          label: "Miller et al., 2006 (randomized post-laser skin study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16847171/",
        },
      },
      {
        text: "A separate wound study requires pregnancy testing and contraception for participants who could become pregnant. It restricts other topical products at the wound site. The protocol cannot establish pregnancy or breastfeeding safety, fertility effects or drug interactions.",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
      {
        text: "FDA identifies limited human data for injectable GHK-Cu and a potential for immune reactions related to aggregation or peptide impurities. Topical studies cannot quantify those risks.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    faqs: [
      {
        q: "Did the study show that GHK-Cu reduced wrinkles?",
        a: "Both groups improved after laser resurfacing. At 12 weeks, the researchers found no significant difference in wrinkle improvement between the skin care regimens. Participants rated the regimen containing GHK-Cu more favorably.",
      },
    ],
    openQuestions: [
      "How would the same formulations compare without laser resurfacing?",
      "How closely do participants’ skin ratings track changes measured by blinded assessors?",
    ],
    tags: ["skin", "repair", "cosmetic", "investigational"],
    claims: [
      {
        text: "After laser resurfacing, the randomized study found higher patient satisfaction with GHK-Cu but no significant advantage in objective wrinkle or skin quality assessments at 12 weeks.",
        tier: 2,
        source: {
          label: "Miller et al., 2006 (randomized post-laser skin study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16847171/",
        },
      },
      {
        text: "Cell and tissue studies link GHK-Cu to collagen production and tissue remodeling.",
        tier: 3,
        source: {
          label: "Pickart & Margolina, 2018 (review, PMC)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6073405/",
        },
      },
      {
        text: "A registered study compares GHK-Cu gel with vehicle gel on acute wounds. Its primary outcome is time to skin closure. No results are posted.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
    ],
    updated: C1A_REVIEW,
    reviewed: C1A_REVIEW,
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: C1A_REVIEW, note: "Removed a skin density claim tied to a moisturizer registry that did not identify GHK-Cu. Separated measured outcomes from satisfaction after laser resurfacing." },
    ],
  },
  {
    slug: "kpv",
    name: "KPV",
    aka: ["α-MSH (11-13)"],
    class: "Anti-inflammatory tripeptide",
    hook: "A three-residue α-MSH fragment; mouse colitis data, no human trials.",
    summary:
      "Human trials are absent; the anti-inflammatory evidence for the gut and skin is preclinical. KPV is a tripeptide from the tail end of alpha-MSH, and its mechanism appears to run largely independent of melanocortin receptors.",
    mechanism:
      "Despite coming from α-MSH, KPV's anti-inflammatory effect looks receptor-independent: it is taken into cells by the PepT1 transporter and dampens NF-κB and related inflammatory signaling from the inside, rather than acting as a melanocortin-receptor agonist.",
    sequence: {
      residues: "KPV",
      note: "The C-terminal tripeptide of α-MSH (residues 11–13).",
      source: {
        label: "Dalmasso et al., 2008 (Gastroenterology)",
        href: "https://pubmed.ncbi.nlm.nih.gov/18061177/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not approved for human use anywhere; research-only. Low production cost has driven gray-market availability well ahead of any clinical validation.",
      source: {
        label: "Dalmasso et al., 2008 (Gastroenterology)",
        href: "https://pubmed.ncbi.nlm.nih.gov/18061177/",
      },
    },
    faqs: [
      {
        q: "Does KPV work through the melanocortin receptors like α-MSH?",
        a: "Evidence suggests mostly not – its anti-inflammatory action appears to be receptor-independent, via cellular uptake and NF-κB inhibition. All of this is preclinical so far.",
      },
    ],
    safety: [
      {
        text: "No human safety data exist for KPV itself. Its appeal in reviews is precisely that it keeps the anti-inflammatory activity of α-MSH while dropping the pigmentary effect, but that profile has only been shown in cells and animals.",
        source: {
          label: "Brzoska et al., 2008 (Endocr Rev)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18612139/",
        },
      },
    ],
    openQuestions: [
      "The mouse colitis data are consistent and the human data are absent. An FDA panel voted narrowly for compounding anyway. What did the panel weigh that the agency's reviewers did not, or the reverse?",
      "KPV appears to act without the melanocortin receptor. If the mechanism is unclear, does that make the preclinical signal more interesting or less trustworthy?",
    ],
    tags: ["anti-inflammatory", "gut", "investigational"],
    claims: [
      {
        text: "Reduced colitis in mouse models; taken up via the PepT1 transporter and suppresses NF-κB inflammatory signaling.",
        tier: 3,
        source: {
          label: "Dalmasso et al., 2008 (Gastroenterology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18061177/",
        },
      },
      {
        text: "Anti-inflammatory activity appears largely independent of melanocortin receptors.",
        tier: 3,
        source: {
          label: "Getting et al., 2003 (dissecting α-MSH, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12750433/",
        },
      },
      {
        text: "No human clinical trials have been conducted; all efficacy evidence is preclinical.",
        tier: 4,
        source: {
          label: "Brzoska et al., 2008 (Endocr Rev)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18612139/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the no-human-trials claim to the Endocrine Reviews overview.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
    ],
  },

  // ── Mitochondrial / longevity ─────────────────────────────────────────────
  {
    slug: "mots-c",
    name: "MOTS-c",
    class: "Mitochondrial-derived peptide",
    hook: "Exercise-like effects in mice; human data so far are correlational.",
    summary:
      "Human data are early and mostly associative; the mechanism work is Western and peer-reviewed. MOTS-c is a 16-amino-acid peptide encoded within mitochondrial DNA that activates AMPK and improves insulin sensitivity in mice, which is why it is called an exercise mimetic.",
    mechanism:
      "MOTS-c is encoded inside the mitochondrial 12S rRNA gene. It activates AMPK – a master energy sensor – shifting cells toward glucose use and metabolic stress resistance, which is why it is described as an 'exercise mimetic'. Most administered-peptide data is from mice; human work is correlational.",
    sequence: {
      residues: "MRWQEMGYIFYPRKLR",
      note: "A 16-residue peptide encoded in mitochondrial 12S rRNA; no standard modifications.",
      source: {
        label: "Lee et al., 2015 (Cell Metabolism)",
        href: "https://pubmed.ncbi.nlm.nih.gov/25738459/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not an approved drug in any jurisdiction; research-only. There is no interventional human safety data on administered MOTS-c; a first Phase 2a trial in prediabetes was registered in 2026 and has no results.",
      source: {
        label: "Lee et al., 2015 (Cell Metabolism)",
        href: "https://pubmed.ncbi.nlm.nih.gov/25738459/",
      },
    },
    safety: [
      {
        text: "No interventional human safety data exist for administered MOTS-c. The human findings to date measure the body's own MOTS-c, which rises with exercise, not the effect of injecting it.",
        source: {
          label: "Reynolds et al., 2021 (Nat Commun)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
        },
      },
      {
        text: "Mice given MOTS-c into old age tolerated intermittent treatment, but rodent tolerability is a weak guide to human safety, and the senior authors hold a commercial interest in the molecule.",
        source: {
          label: "Reynolds et al., 2021 (Nat Commun)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
        },
      },
    ],
    faqs: [
      {
        q: "Is MOTS-c really an exercise mimetic?",
        a: "In mice, yes in the narrow sense: it activates AMPK, improves insulin sensitivity, and raised physical performance even when started late in life. In people, exercise raises natural MOTS-c levels, which is an association, not evidence that taking it reproduces exercise.",
      },
      {
        q: "Has MOTS-c been given to humans in a trial?",
        a: "Not as MOTS-c itself in a published trial. A modified analog was taken into early-phase testing by a biotech company, but those results do not transfer to the native peptide.",
      },
    ],
    openQuestions: [
      "A peptide encoded in mitochondrial DNA that mimics exercise in mice, and human data that are correlational. Does causation in mice plus correlation in humans add up to anything, or is that two half-answers?",
      "Exercise raises MOTS-c on its own. If the goal is the signal, is the injection a shortcut or a substitute for the thing that produces it?",
    ],
    tags: ["metabolic", "longevity", "investigational"],
    claims: [
      {
        text: "A Phase 2a randomized, placebo-controlled trial of injected MOTS-c in adults with prediabetes and overweight was registered in 2026 and is recruiting; it has posted no results.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "Activated AMPK and improved insulin sensitivity, reversing diet-induced obesity in mice.",
        tier: 3,
        source: {
          label: "Lee et al., 2015 (Cell Metabolism)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25738459/",
        },
      },
      {
        text: "Plasma MOTS-c levels tracked with insulin sensitivity in lean but not obese people (cross-sectional).",
        tier: 2,
        source: {
          label: "Cataldo et al., 2018 (J Investig Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29593067/",
        },
      },
      {
        text: "Intermittent treatment begun late in life increased physical capacity in old mice; in humans, exercise raised endogenous MOTS-c in muscle and blood.",
        tier: 3,
        source: {
          label: "Reynolds et al., 2021 (Nat Commun)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety and FAQs; added the 2021 healthspan study.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered Phase 2a trial (NCT07505745, no results)." },
    ],
  },
  {
    slug: "epithalon",
    name: "Epithalon",
    aka: ["Epitalon", "AEDG"],
    class: "Pineal tetrapeptide",
    hook: "Telomerase in a dish; lifespan claims come mostly from one Russian group.",
    summary:
      "The lifespan and clinical longevity claims come almost entirely from older, mostly single-group Russian studies; the published telomerase result is in vitro. Epithalon is a four-amino-acid peptide reported to activate telomerase and modulate melatonin rhythms.",
    mechanism:
      "Epithalon (Ala-Glu-Asp-Gly) is a synthetic version of a pineal-gland extract. In cultured human cells it has been reported to switch on telomerase, the enzyme that maintains chromosome-protecting telomeres – the basis of the longevity narrative, which remains far from established in people.",
    sequence: {
      residues: "AEDG",
      note: "A synthetic pineal tetrapeptide.",
      source: {
        label: "Khavinson et al., 2003 (Bull Exp Biol Med)",
        href: "https://pubmed.ncbi.nlm.nih.gov/12937682/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not approved by any major regulator; not a registered pharmaceutical even in Russia. Research-only, with no modern controlled human safety data.",
      source: {
        label: "Khavinson et al., 2003 (Bull Exp Biol Med)",
        href: "https://pubmed.ncbi.nlm.nih.gov/12937682/",
      },
    },
    faqs: [
      {
        q: "Does epithalon extend lifespan?",
        a: "That claim rests on decades-old, mostly single-group studies and has not been independently replicated at scale. Treat it as an open question, not a demonstrated effect.",
      },
    ],
    safety: [
      {
        text: "No modern, controlled human safety data exist. The long-term clinical reports come from the originating Russian group and are not placebo-controlled by contemporary standards.",
        source: {
          label: "Anisimov & Khavinson, 2010 (Biogerontology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19830585/",
        },
      },
      {
        text: "Telomerase activation is a double-edged mechanism: the same enzyme that lengthens telomeres is reactivated in most cancers. Rodent studies from the originating group report fewer tumors, not more, but the question is unresolved in people.",
        source: {
          label: "Araj et al., 2025 (Int J Mol Sci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40141333/",
        },
      },
    ],
    openQuestions: [
      "The telomerase result is in a dish; the lifespan claims are from decades-old Russian cohorts. Is the right response to replicate, to dismiss, or to ask why nobody has tried to replicate?",
      "A tetrapeptide that activates telomerase would, in principle, interest oncologists as much as longevity researchers. Why has neither field followed up?",
    ],
    tags: ["longevity", "frontier", "investigational"],
    claims: [
      {
        text: "Induced telomerase (hTERT) activity and telomere elongation in cultured human somatic cells.",
        tier: 3,
        source: {
          label: "Khavinson et al., 2003 (Bull Exp Biol Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12937682/",
        },
      },
      {
        text: "Reported lifespan and age-marker effects in rodents and small Russian cohorts; not independently replicated at scale.",
        tier: 4,
        source: {
          label: "Anisimov & Khavinson, 2010 (Biogerontology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19830585/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the longevity claim to the originating group's review.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
    ],
  },

  // ── Neuro / cognition ─────────────────────────────────────────────────────
  {
    slug: "selank",
    name: "Selank",
    class: "Tuftsin-derived heptapeptide",
    hook: "Registered in Russia for anxiety; the trial data are small and unreplicated.",
    summary:
      "A registered prescription drug in Russia, its home market; rigorous international trial data are scarce. Selank is a synthetic analog of the immunopeptide tuftsin, developed in Russia as an anxiolytic and studied for anxiety and cognition.",
    mechanism:
      "Selank extends the natural tetrapeptide tuftsin with a Pro-Gly-Pro tail that makes it more stable. It is reported to influence GABA/serotonin signaling and enkephalin turnover, producing anxiety relief without the sedation associated with benzodiazepines – chiefly in Russian studies.",
    sequence: {
      residues: "TKPRPGP",
      note: "Tuftsin (TKPR) plus a stabilizing Pro-Gly-Pro tail. Widely reported but secondary-sourced.",
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "Registered as a prescription anxiolytic in Russia. Not approved by the FDA or EMA.",
      source: {
        label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
        href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
      },
    },
    faqs: [
      {
        q: "Is Selank proven to treat anxiety?",
        a: "It is used clinically in Russia and small studies there report anxiolytic effects, but it has not been validated in large independent Western trials.",
      },
    ],
    safety: [
      {
        text: "In the Russian clinical literature it is described as free of sedation, dependence, and withdrawal, the usual liabilities of GABAergic anxiolytics. Those reports are small and not independently replicated.",
        source: {
          label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
        },
      },
      {
        text: "The proposed mechanism is allosteric modulation of GABA-A receptors, which means interactions with benzodiazepines and other GABAergic drugs are plausible and have not been systematically studied in people.",
        source: {
          label: "Vyunova et al., 2018 (Protein Pept Lett)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30255741/",
        },
      },
    ],
    openQuestions: [
      "A registered prescription drug in Russia with almost no trial data indexed in the West. Is that a regulatory gap, a translation gap, or evidence of a lower bar?",
      "The comparator in its key study was a benzodiazepine. Matching one on anxiety without sedation would matter if replicated. What would replication need to look like to convince either side?",
    ],
    tags: ["neuro", "anxiolytic", "frontier", "approved-abroad"],
    claims: [
      {
        text: "Comparable anxiolytic effect to a benzodiazepine, with added anti-asthenic effects, in a small Russian study of generalized anxiety and neurasthenia.",
        tier: 4,
        source: {
          label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
        },
      },
      {
        text: "Registered as a prescription anxiolytic in Russia; not approved by the FDA or EMA.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      { date: "2026-10-01", note: "Added safety section." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register). The Russian registration was not re-verified: the Russian state register was unreachable from our checks." },
    ],
  },
  {
    slug: "semax",
    name: "Semax",
    class: "ACTH (4-10) analog",
    hook: "Used in Russian stroke care; the efficacy data are Russian and unreplicated.",
    summary:
      "The clinical efficacy data are overwhelmingly Russian and unreplicated abroad, though it is used clinically in Russia, including in stroke. Semax is a short peptide derived from ACTH and studied for neuroprotection and cognition; the mechanism work on BDNF and dopamine signaling is Western-indexed.",
    mechanism:
      "Semax is ACTH(4-7) with a Pro-Gly-Pro tail that removes the hormone activity and adds stability. In animal work it raises BDNF and TrkB signaling – pathways tied to neuron survival and plasticity – the mechanistic basis for its nootropic and neuroprotective reputation.",
    sequence: {
      residues: "MEHFPGP",
      note: "ACTH(4-7) (Met-Glu-His-Phe) plus a stabilizing Pro-Gly-Pro tail.",
      source: {
        label: "Dolotov et al., 2006 (Neuroscience)",
        href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
      },
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "Registered in Russia as an intranasal drug for cognitive/cerebrovascular indications and stroke. Not approved by the FDA or EMA.",
      source: {
        label: "Dolotov et al., 2006 (Neuroscience)",
        href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
      },
    },
    faqs: [
      {
        q: "Is Semax an approved stroke treatment?",
        a: "In Russia it is used clinically, including in stroke care. It has not been approved or validated in large Western randomized trials.",
      },
    ],
    safety: [
      {
        text: "Decades of Russian clinical use, including in stroke patients, have not produced reports of serious drug-related harm, but that record consists of open or lightly controlled studies rather than formal pharmacovigilance.",
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
      {
        text: "Semax raises circulating BDNF in treated patients. Growth-factor elevation is the mechanism behind its claimed benefits and also the reason long-term effects outside the Russian data are an open question.",
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
    ],
    openQuestions: [
      "The mechanism work on BDNF and TrkB is Western-indexed; the efficacy work is entirely Russian. Should a reader weight the two literatures differently, and on what basis?",
      "Used in Russian stroke care for decades. If it worked as described, what would the Western literature look like today? If it did not, what would the Russian literature look like?",
    ],
    tags: ["neuro", "nootropic", "frontier", "approved-abroad"],
    claims: [
      {
        text: "Regulated BDNF and TrkB expression in rat hippocampus – the mechanistic basis for its nootropic claims.",
        tier: 3,
        source: {
          label: "Dolotov et al., 2006 (Neuroscience)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
        },
      },
      {
        text: "Neuroprotective and pro-cognitive effects reported in Russian clinical studies; not independently replicated in Western RCTs.",
        tier: 4,
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
      {
        text: "Registered in Russia as an intranasal drug; not approved by the FDA or EMA.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Dolotov et al., 2006 (Neuroscience)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the Russian stroke data.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register). The Russian registration was not re-verified: the Russian state register was unreachable from our checks." },
    ],
  },

  // ── Immune ────────────────────────────────────────────────────────────────
  {
    slug: "thymosin-alpha-1",
    name: "Thymosin alpha-1",
    aka: ["Thymalfasin", "Zadaxin"],
    class: "Immunomodulatory peptide",
    hook: "The phase 3 sepsis trial found no clear survival benefit.",
    summary:
      "In TESTS, adults with sepsis who received thymosin alpha-1 or placebo had similar mortality at 28 days. The trial tested this immune peptide alongside usual care. Separate studies examined chronic viral hepatitis.",
    mechanism:
      "Thymosin alpha-1 is an acetylated fragment of prothymosin alpha. Researchers have studied its effects on immune cells. A change in an immune marker alone cannot establish whether more patients survive.",
    sequence: {
      residues: "Ac-SDAAVDTSSEITTKDLKEKKEVVEEAEN",
      note: "The acetylated N-terminal 28 residues of prothymosin alpha; the N-acetylation is required for activity.",
      source: {
        label: "UniProt – prothymosin alpha (P06454)",
        href: "https://www.uniprot.org/uniprotkb/P06454/entry",
      },
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "Thymosin alpha-1 (thymalfasin) has been marketed abroad as Zadaxin. It has no FDA-approved indication in the US. The sepsis trials do not establish regulatory status.",
      source: {
        label: "Naylor, 1999 (Expert Opin Investig Drugs)",
        href: "https://pubmed.ncbi.nlm.nih.gov/15992078/",
      },
    },
    safety: [
      {
        text: "In TESTS, 26.8% of patients receiving thymosin alpha-1 and 29.3% receiving placebo had serious adverse events. The difference was not statistically significant. These data concern short treatment in intensive care and cannot establish long-term safety.",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "TESTS excluded pregnant or breastfeeding patients, transplant recipients and people taking certain immunosuppressive treatments. The trial cannot establish safety in these groups or interactions with those treatments.",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "The BMJ corrected the survival analyses to include updated follow-up for nine participants. The correction also addressed errors in lymphocyte counts.",
        source: {
          label: "BMJ correction to TESTS, May 2025",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12123687/",
        },
      },
    ],
    faqs: [
      {
        q: "Why do the sepsis trials sound different?",
        a: "In ETASS, the statistical conclusion depended on the analysis. The larger placebo-controlled TESTS trial found no clear reduction in deaths at 28 days.",
      },
      {
        q: "Did the sepsis trial assess fertility or sexual function?",
        a: "Researchers measured 28-day mortality and immune markers. Neither outcome establishes an effect on fertility or sexual function.",
      },
    ],
    openQuestions: [
      "Which immune markers, if any, predict a difference in survival in an independent trial?",
      "How do adverse events vary with the duration of exposure outside intensive care?",
    ],
    tags: ["immune", "antiviral", "approved-abroad"],
    claims: [
      {
        text: "In the phase 3 TESTS trial, 127 of 542 adults with sepsis (23.4%) died within 28 days with thymosin alpha-1 versus 132 of 547 (24.1%) with placebo. The corrected hazard ratio was 0.97 (95% CI 0.76 to 1.24). The trial found no clear mortality benefit.",
        tier: 1,
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "In ETASS, 28-day mortality was 26.0% with thymosin alpha-1 versus 35.0% with usual care. Statistical significance varied by analysis. The unstratified comparison gave P = 0.062 and the log-rank test gave P = 0.049.",
        tier: 2,
        source: {
          label: "Wu et al., 2013 (Critical Care, ETASS)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23327199/",
        },
        supersededBy: {
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
          note: "The larger phase 3 TESTS trial found no clear reduction in 28-day mortality.",
        },
      },
      {
        text: "Researchers studied thymosin alpha-1 alone and with interferon in chronic viral hepatitis.",
        tier: 2,
        source: {
          label: "Naylor, 1999 (Expert Opin Investig Drugs)",
          href: "https://pubmed.ncbi.nlm.nih.gov/15992078/",
        },
      },
    ],
    updated: C1A_REVIEW,
    reviewed: C1A_REVIEW,
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA); no centralized EU authorization (EMA register). Approvals in other countries were not individually re-verified." },
      { date: C1A_REVIEW, note: "Revised the ETASS survival claim and added the corrected TESTS trial. The phase 3 evidence grade describes the trial design, not a demonstrated benefit." },
    ],
  },

  // ── Melanocortin ──────────────────────────────────────────────────────────
  {
    slug: "bremelanotide",
    name: "Bremelanotide",
    aka: ["PT-141", "Vyleesi"],
    class: "Melanocortin receptor agonist",
    hook: "Trials found improved desire and less distress in premenopausal women with HSDD.",
    summary:
      "FDA approved bremelanotide (Vyleesi) for acquired, generalized hypoactive sexual desire disorder (HSDD) in premenopausal women. In two trials, participants reported more desire and less distress than with placebo. The groups showed no statistically significant difference in the change in the number of satisfying sexual events.",
    mechanism:
      "Bremelanotide activates several melanocortin receptors. The FDA label identifies MC1R and MC4R as particularly relevant at clinical exposure. MC1R activity can increase pigmentation. How bremelanotide improves HSDD remains unknown.",
    sequence: {
      residues: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-OH",
      note: "A cyclic lactam heptapeptide with N-acetylation, non-natural Nle, and a D-Phe. It differs from melanotan II only by a C-terminal free acid (vs amide).",
      source: {
        label: "FDA label – Vyleesi (October 2026)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "The US indication covers low desire that causes marked distress or interpersonal difficulty in premenopausal women. It excludes low desire explained by a medical or psychiatric condition, relationship problems, medication or another substance. The approval does not cover men, postmenopausal women or sexual performance enhancement.",
      source: {
        label: "FDA label – Vyleesi (October 2026)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
      },
    },
    safety: [
      {
        text: "Vyleesi temporarily raises blood pressure and slows heart rate. The label lists uncontrolled hypertension and known cardiovascular disease as contraindications and advises against use in people at high cardiovascular risk.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "Nausea affected 40.0% of participants on Vyleesi versus 1.3% on placebo. It led 8% of the Vyleesi group to stop. Overall, 18% stopped because of adverse reactions versus 2% on placebo.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "About 1% reported areas of darker skin or tissue, including on the face, gums or breasts. Risk was higher in people with darker skin. Investigators could not confirm that every change faded after treatment stopped.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "Slower stomach emptying can change absorption of oral medicines. The label advises against combining Vyleesi with oral naltrexone for alcohol or opioid dependence because reduced naltrexone exposure can compromise treatment.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "Seven pregnancies in the clinical program provide too little information to estimate human risk. Animal studies found developmental harm. The label advises effective contraception during treatment and discontinuation if pregnancy is suspected.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "In 10 lactating women after a single dose, estimated infant exposure through milk was 0.132% of the maternal dose adjusted for body weight. Researchers did not assess effects on infants. Data on milk production are unavailable.",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "A urology review found limited early evidence in men with erectile dysfunction. The HSDD trials cannot establish benefits or risks in men.",
        source: {
          label: "Cheng & Witherspoon, 2026 (Canadian Urological Association Journal)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43209787/",
        },
      },
    ],
    faqs: [
      {
        q: "What do acquired and generalized mean?",
        a: "Acquired means low desire developed after a period without that difficulty. Generalized means it occurs across partners, situations and types of stimulation. Low desire alone does not meet the label criteria.",
      },
      {
        q: "Does a higher desire score mean more sex or more orgasms?",
        a: "The desire questions asked about the frequency and intensity of interest. A separate question asked how often low desire bothered participants. Neither score counts sexual activity or orgasms.",
      },
      {
        q: "What about erectile dysfunction in men?",
        a: "Early studies examined erectile responses in men. Evidence remains limited, and FDA has not approved Vyleesi for erectile dysfunction.",
      },
      {
        q: "Does bremelanotide affect fertility?",
        a: "The label reports no impairment of fertility in male or female mice. Those findings cannot establish the effect on human fertility.",
      },
      {
        q: "Are PT-141 and melanotan II interchangeable?",
        a: "PT-141 is another name for bremelanotide. Its chain ends in a free acid. Melanotan II ends in an amide. The Vyleesi trials studied a specific formulation of bremelanotide. A PT-141 listing alone cannot verify product identity or approval.",
      },
    ],
    openQuestions: [
      "How closely do changes in desire scores track the improvements participants consider meaningful?",
      "What happens to distress and tolerability beyond the 24-week placebo-controlled trials?",
    ],
    tags: ["melanocortin", "sexual-health", "approved"],
    claims: [
      {
        text: "FDA approved Vyleesi in 2019 for acquired, generalized HSDD in premenopausal women.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "Across two 24-week RECONNECT trials, desire improved by 0.35 points more than with placebo on a 1.2 to 6 scale. Distress fell by 0.33 points more on a 0 to 4 scale.",
        tier: 1,
        source: {
          label: "Kingsberg et al., 2019 (RECONNECT trials)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6819021/",
        },
      },
      {
        text: "Neither trial found a statistically significant difference from placebo in the change in the number of satisfying sexual events, a secondary outcome.",
        tier: 1,
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
    ],
    updated: HEALTH_REVIEW,
    reviewed: HEALTH_REVIEW,
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA; no change to the indication." },
      { date: HEALTH_REVIEW, note: "Updated to the October 2026 label. Clarified the indication, unknown mechanism, RECONNECT endpoints, adverse reactions, pregnancy and lactation data." },
    ],
  },
  {
    slug: "melanotan-ii",
    name: "Melanotan II",
    aka: ["MT-II"],
    class: "Melanocortin receptor agonist",
    hook: "Never approved; early Phase I data and case reports of serious harm.",
    summary:
      "It has no regulatory approval and carries documented safety concerns from unregulated use. Melanotan II is a broad-spectrum melanocortin agonist studied for pigmentation and sexual function, and its mechanism is well characterized.",
    mechanism:
      "Melanotan II is a potent full agonist across MC1R, MC3R, MC4R, and MC5R. MC1R activation drives melanin production (tanning); MC3R/MC4R activity affects appetite and sexual response. Bremelanotide also activates several melanocortin receptors.",
    sequence: {
      residues: "Ac-Nle-cyclo(Asp-His-D-Phe-Arg-Trp-Lys)-NH₂",
      note: "A cyclic lactam heptapeptide; identical to bremelanotide except for a C-terminal amide (vs free acid).",
      source: {
        label: "Dorr et al., 1996 (Life Sci, Phase I)",
        href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "No regulatory approval for human use in any major jurisdiction; sold only as an unlicensed gray-market injectable. Only early Phase I and small pigmentation studies have been published; a Phase 2 vitiligo trial registered in 2026 is recruiting and has no results.",
      source: {
        label: "Dorr et al., 1996 (Life Sci, Phase I)",
        href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
      },
    },
    safety: [
      {
        text: "Documented adverse events from unregulated use include rhabdomyolysis with renal dysfunction, priapism, and darkening or atypia of moles, with case reports of melanoma. These are case-report grade – real signals, not established frequencies – compounded by contamination risk from unlicensed supply.",
        source: {
          label: "Case report: MT-II toxicity and rhabdomyolysis (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23121206/",
        },
      },
    ],
    faqs: [
      {
        q: "Is Melanotan II safe for tanning?",
        a: "It is unapproved, and case reports link it to serious harms – rhabdomyolysis, priapism, and changes to moles including melanoma. Dermatologists caution against it.",
      },
    ],
    openQuestions: [
      "Rhabdomyolysis and renal dysfunction have been reported after injection, and the case reports cannot separate the molecule from unregulated product. Which one is the reader being warned about?",
      "It never reached approval; its analogs did. What does that history say about the molecule, and what does it say about the development path?",
    ],
    tags: ["melanocortin", "pigmentation", "frontier", "investigational"],
    claims: [
      {
        text: "A randomized, placebo-controlled Phase 2 trial of melanotan II alongside phototherapy for vitiligo was registered in 2026 and is recruiting; it has posted no results.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "A broad-spectrum α-MSH analog and potent agonist at MC1R/MC3R/MC4R, driving pigmentation and sexual response (early human Phase I).",
        tier: 2,
        source: {
          label: "Dorr et al., 1996 (Life Sci, Phase I)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
        },
      },
      {
        text: "Systemic toxicity including rhabdomyolysis and renal dysfunction has been reported after injection.",
        tier: 2,
        source: {
          label: "Case report: MT-II toxicity and rhabdomyolysis (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23121206/",
        },
      },
      {
        text: "No approved human indication in any jurisdiction.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Dorr et al., 1996 (Life Sci, Phase I)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered Phase 2 vitiligo trial (NCT07437560, no results)." }],
  },
  // ── Added 2026-10-01: a deliberate widening, one batch per browse gap ──
  {
    slug: "liraglutide",
    name: "Liraglutide",
    aka: ["Saxenda", "Victoza"],
    class: "GLP-1 receptor agonist",
    hook: "8.0% mean weight loss in SCALE; fewer cardiovascular events in LEADER.",
    summary:
      "FDA-approved for type 2 diabetes (2010) and chronic weight management (2014), with a completed cardiovascular outcomes trial and a long safety record. It delivers less weight loss than its weekly successors. The once-daily acylated GLP-1 analog is now largely a generic-era benchmark.",
    mechanism:
      "Liraglutide is native GLP-1 with a fatty-acid chain attached, so it binds albumin and survives about a day instead of minutes. It slows gastric emptying, raises glucose-dependent insulin release, and acts on appetite circuits in the brain – the same mechanism semaglutide later stretched to a weekly schedule.",
    sequence: {
      residues: "HAEGTFTSDVSSYLEGQAAKEFIAWLVRGRG",
      note: "GLP-1(7-37) with Lys34→Arg and a C16 palmitoyl chain on Lys26 via a γ-glutamyl spacer.",
      source: {
        label: "FDA label – Saxenda (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2014/206321Orig1s000lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA-approved as Victoza for type 2 diabetes (2010) and as Saxenda for chronic weight management (2014). Generic liraglutide is now available.",
      source: {
        label: "FDA label – Saxenda (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2014/206321Orig1s000lbl.pdf",
      },
    },
    safety: [
      {
        text: "Nausea, diarrhea and constipation lead the adverse-event list and fade for most people. The label carries the class boxed warning for thyroid C-cell tumors seen in rodents, and contraindicates use with a personal or family history of medullary thyroid carcinoma or MEN 2.",
        source: {
          label: "FDA label – Saxenda (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2014/206321Orig1s000lbl.pdf",
        },
      },
      {
        text: "In the LEADER outcomes trial, serious adverse events were no more frequent than placebo over a median of nearly four years, the longest controlled exposure for any GLP-1 agonist at the time.",
        source: {
          label: "Marso et al., 2016 (NEJM, LEADER)",
          href: "https://pubmed.ncbi.nlm.nih.gov/27295427/",
        },
      },
    ],
    faqs: [
      {
        q: "Why choose liraglutide over semaglutide?",
        a: "Usually cost or availability: it is older and generic. On weight loss it is clearly weaker. On cardiovascular protection in type 2 diabetes it has its own positive outcomes trial, so it is not a lesser drug on every axis.",
      },
      {
        q: "Is the daily injection a disadvantage?",
        a: "For adherence, yes, compared with weekly agents. Pharmacologically the daily schedule just reflects a shorter half-life; the receptor and the effects are the same.",
      },
    ],
    openQuestions: [
      "Less weight loss than its successors, more years of safety data. For a reader comparing GLP-1s, which number should carry more weight?",
      "Now a generic-era benchmark. Does going generic change how the newer trials that used it as the comparator should be read?",
    ],
    tags: ["metabolic", "GLP-1", "approved"],
    claims: [
      {
        text: "Produced 8.0% mean body-weight loss vs 2.6% on placebo over 56 weeks in adults without diabetes (SCALE).",
        tier: 1,
        source: {
          label: "Pi-Sunyer et al., 2015 (NEJM, SCALE)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26132939/",
        },
      },
      {
        text: "Reduced major adverse cardiovascular events (hazard ratio 0.87) in type 2 diabetes at high cardiovascular risk (LEADER).",
        tier: 1,
        source: {
          label: "Marso et al., 2016 (NEJM, LEADER)",
          href: "https://pubmed.ncbi.nlm.nih.gov/27295427/",
        },
      },
      {
        text: "FDA-approved for type 2 diabetes and for chronic weight management.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Saxenda (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2014/206321Orig1s000lbl.pdf",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA; no change to the indications." },
    ],
  },
  {
    slug: "cagrilintide",
    name: "Cagrilintide",
    aka: ["NN9838", "CagriSema (with semaglutide)"],
    class: "Long-acting amylin analog",
    hook: "Cagrilintide alone and with semaglutide have separate weight-loss results.",
    summary:
      "In phase 2, participants taking cagrilintide alone lost 6.0% to 10.8% of body weight on average over 26 weeks. The 20.4% mean loss in REDEFINE 1 came from the combination with semaglutide over 68 weeks. Cagrilintide is an investigational analog of amylin, a hormone involved in fullness.",
    mechanism:
      "The pancreas releases amylin alongside insulin. Cagrilintide mimics amylin signals involved in fullness. Semaglutide acts at the GLP-1 receptor. Trials with separate treatment groups can measure what each contributes.",
    sequence: {
      residues: "37-residue amylin analog with a Cys2–Cys7 disulfide bridge, an N-terminal lipid and a C-terminal amide",
      note: "The diagram shows selected features from Figure 1a. The full sequence has not been independently verified letter by letter.",
      source: {
        label: "Cao et al., 2025",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11982234/#Fig1",
      },
    },
    regulatory: {
      status: "research-only",
      detail: "Cagrilintide remains investigational in the US. REDEFINE 1 studied cagrilintide alone and in combination with semaglutide.",
      source: {
        label: "ClinicalTrials.gov – REDEFINE 1",
        href: "https://clinicaltrials.gov/study/NCT05567796",
      },
    },
    safety: [
      {
        text: "In phase 2, 41% to 63% of participants receiving cagrilintide reported gastrointestinal events versus 32% on placebo. Nausea affected 20% to 47% versus 18%. Injection-site reactions were also common.",
        source: {
          label: "Lau et al., 2021 (Lancet, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34798060/",
        },
      },
      {
        text: "In the Phase 3 combination trial, gastrointestinal adverse events affected 79.6% of participants on CagriSema versus 39.9% on placebo, mostly transient and mild to moderate.",
        source: {
          label: "Garvey et al., 2025 (NEJM, REDEFINE 1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40544433/",
        },
      },
    ],
    faqs: [
      {
        q: "How much did cagrilintide add to semaglutide?",
        a: "The 20.4% figure measures change from baseline on both drugs. The 3.0% comparator was placebo. Estimating the additional effect requires the semaglutide-only group in the same trial.",
      },
      {
        q: "Do the results in women show a fertility benefit?",
        a: "A change in body weight does not measure ovulation, fertility or sexual desire. The reported weight outcomes also cannot establish safety during pregnancy or breastfeeding.",
      },
    ],
    openQuestions: [
      "How does weight maintenance compare between cagrilintide alone and the combination beyond 68 weeks?",
      "How often do gastrointestinal symptoms lead participants to stop each treatment?",
    ],
    tags: ["metabolic", "amylin", "investigational"],
    claims: [
      {
        text: "Produced 6.0% to 10.8% mean weight loss across doses vs 3.0% on placebo over 26 weeks, with 10.8% at the top dose versus 9.0% with liraglutide (phase 2, trial product estimate).",
        tier: 2,
        source: {
          label: "Lau et al., 2021 (Lancet, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34798060/",
        },
      },
      {
        text: "Combined with semaglutide (CagriSema), produced 20.4% mean weight loss vs 3.0% on placebo at 68 weeks in a Phase 3 trial of 3,417 adults.",
        tier: 2,
        source: {
          label: "Garvey et al., 2025 (NEJM, REDEFINE 1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40544433/",
        },
      },
      {
        text: "The REDEFINE 1 registry describes a phase 3 study of investigational treatments.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "ClinicalTrials.gov – REDEFINE 1",
          href: "https://clinicaltrials.gov/study/NCT05567796",
        },
      },
    ],
    updated: HEALTH_REVIEW,
    reviewed: HEALTH_REVIEW,
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Confirmed no approval in Drugs@FDA; noted the December 2025 US filing for CagriSema." },
      { date: HEALTH_REVIEW, note: "Separated single-agent and combination results, quantified gastrointestinal events and clarified what weight outcomes can establish." },
    ],
  },
  {
    slug: "sermorelin",
    name: "Sermorelin",
    aka: ["GHRH(1-29)", "Geref"],
    class: "GHRH analog",
    hook: "Approved for children, discontinued in 2008; adult anti-aging use is unstudied.",
    summary:
      "The pediatric evidence is real; the adult anti-aging use is not studied. Sermorelin, the shortest fragment of growth hormone-releasing hormone that keeps full activity, was an FDA-approved diagnostic and pediatric treatment (Geref) until the manufacturer discontinued it in 2008. It is now widely compounded for adult use that was never on the label.",
    mechanism:
      "Sermorelin is the first 29 residues of native GHRH(1-44). It binds the GHRH receptor on pituitary somatotrophs and triggers a physiological pulse of growth hormone, subject to the body's own feedback – which is the argument made for it over injecting GH directly.",
    sequence: {
      residues: "YADAIFTNSYRKVLGQLSARKLLQDIMSR-NH₂",
      note: "Human GHRH(1-29) amide, unmodified. Tesamorelin and CJC-1295 are both built on this backbone.",
      source: {
        label: "Prakash & Goa, 1999 (BioDrugs review)",
        href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
      },
    },
    regulatory: {
      status: "withdrawn",
      detail:
        "Approved in the US as Geref for diagnosis and then treatment of pediatric growth hormone deficiency; the manufacturer discontinued it in 2008 for reasons unrelated to safety or effectiveness. No approved product exists today, and compounded sermorelin is unapproved.",
      source: {
        label: "Prakash & Goa, 1999 (BioDrugs review)",
        href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
      },
    },
    safety: [
      {
        text: "In the pediatric program the main adverse effects were injection-site reactions and transient flushing; no serious drug-related harm emerged in the trials reviewed. Adult, long-term, or anti-aging use has no controlled safety data.",
        source: {
          label: "Prakash & Goa, 1999 (BioDrugs review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
        },
      },
    ],
    faqs: [
      {
        q: "Is sermorelin FDA-approved?",
        a: "It was. The approved product was withdrawn from the market in 2008 for commercial reasons, so what is prescribed today is compounded and unapproved. The approval covered children with growth hormone deficiency, not adults.",
      },
      {
        q: "Does it work for anti-aging in adults?",
        a: "That has not been tested in a controlled trial. It reliably raises growth hormone, which is a different thing from improving an outcome.",
      },
    ],
    openQuestions: [
      "Approved for children, withdrawn for business reasons, now compounded for adults. The pediatric evidence is real. Does any of it transfer to an adult anti-aging use that was never studied?",
      "A discontinued drug is not a disproven one. How should a reader treat 'withdrawn' when the reason was commercial?",
    ],
    tags: ["GH-axis", "GHRH", "frontier"],
    claims: [
      {
        text: "Increased height velocity over 12 months in prepubertal children with idiopathic GH deficiency, with limited data suggesting the effect persists to 36 months.",
        tier: 2,
        source: {
          label: "Prakash & Goa, 1999 (BioDrugs review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
        },
      },
      {
        text: "Produces a rapid, relatively specific GH response used diagnostically for GH deficiency.",
        tier: 2,
        source: {
          label: "Prakash & Goa, 1999 (BioDrugs review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
        },
      },
      {
        text: "Formerly FDA-approved (Geref) for pediatric GH deficiency; discontinued in 2008, no approved product today.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Prakash & Goa, 1999 (BioDrugs review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [{ date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: Geref remains listed as discontinued in Drugs@FDA; no other approved product." }],
  },
  {
    slug: "ghrp-2",
    name: "GHRP-2",
    aka: ["Pralmorelin", "KP-102"],
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "A diagnostic GH test in Japan; never approved as a treatment anywhere.",
    summary:
      "Japan uses it as a stimulation test for GH deficiency; it has never been approved as a treatment anywhere. The synthetic hexapeptide, from the growth hormone-releasing peptide family, acts on the ghrelin receptor and produces a strong GH pulse in children and adults.",
    mechanism:
      "GHRP-2 is a ghrelin-receptor (GHS-R1a) agonist that acts directly on pituitary somatotrophs and on the hypothalamus. Given with GHRH the two signals are synergistic, which is the physiological basis for the secretagogue-plus-GHRH combinations now sold in gray markets.",
    sequence: {
      residues: "D-Ala-D-2-Nal-Ala-Trp-D-Phe-Lys-NH₂",
      note: "A hexapeptide with three D-amino acids and a naphthylalanine, so no one-letter form applies.",
      source: {
        label: "Pihoker et al., 1995 (J Clin Endocrinol Metab)",
        href: "https://pubmed.ncbi.nlm.nih.gov/7559885/",
      },
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "Used in Japan as a GH stimulation test (pralmorelin) for diagnosing adult GH deficiency. Not approved as a treatment anywhere, and not approved in any form by the FDA or EMA.",
      source: {
        label: "Kinoshita et al., 2013 (Endocr J)",
        href: "https://pubmed.ncbi.nlm.nih.gov/23079545/",
      },
    },
    safety: [
      {
        text: "Single diagnostic doses have been well tolerated in children and adults, including intranasally. Nothing is known about long-term or repeated use, and secretagogues of this family also stimulate ACTH and cortisol.",
        source: {
          label: "Pihoker et al., 1995 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7559885/",
        },
      },
    ],
    faqs: [
      {
        q: "Is GHRP-2 approved?",
        a: "Only as a one-off diagnostic test in Japan. There is no approved therapeutic use of GHRP-2 anywhere, and the diagnostic record says nothing about what repeated dosing does.",
      },
    ],
    openQuestions: [
      "Strong enough to serve as a diagnostic test in Japan, never approved as a treatment anywhere. Is that because the GH pulse does not translate into outcomes, or because nobody ran the outcome trial?",
      "Intranasal doses worked in children in controlled studies. Why did that route go nowhere?",
    ],
    tags: ["GH-axis", "secretagogue", "approved-abroad"],
    claims: [
      {
        text: "Produced GH responses in children equal to GHRH and synergistic with it; intranasal doses were effective and well tolerated.",
        tier: 2,
        source: {
          label: "Pihoker et al., 1995 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7559885/",
        },
      },
      {
        text: "As a stimulation test, produced higher peak GH than the insulin tolerance test with high sensitivity and specificity for severe adult GH deficiency.",
        tier: 2,
        source: {
          label: "Kinoshita et al., 2013 (Endocr J)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23079545/",
        },
      },
      {
        text: "Used as a diagnostic agent in Japan; no approved therapeutic indication anywhere.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Kinoshita et al., 2013 (Endocr J)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23079545/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [{ date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: Japan's PMDA still lists pralmorelin as a diagnostic agent (label revised July 2025); no US approval or EU authorization." }],
  },
  {
    slug: "ghrp-6",
    name: "GHRP-6",
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Raises GH and cortisol in people; never developed as a drug.",
    summary:
      "It releases GH in people by every route tested, raises cortisol as well, and was never developed as a drug. The original growth hormone-releasing peptide, a synthetic hexapeptide, was designed in the 1980s before anyone knew what receptor it hit. The hunt for that receptor produced ghrelin.",
    mechanism:
      "GHRP-6 is a ghrelin-receptor (GHS-R1a) agonist. It was built by trial and error from enkephalin fragments; its receptor was cloned in 1996 and the natural ligand, ghrelin, was found in 1999. It stimulates GH directly at the pituitary and through the hypothalamus, and in people it also stimulates ACTH and cortisol and provokes hunger.",
    sequence: {
      residues: "His-D-Trp-Ala-Trp-D-Phe-Lys-NH₂",
      note: "A hexapeptide with two D-amino acids, so no one-letter form applies.",
      source: {
        label: "Bowers, 2001 (J Clin Endocrinol Metab review)",
        href: "https://pubmed.ncbi.nlm.nih.gov/11297568/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Never approved in any jurisdiction. A research tool with a short human-study record in the 1990s, now sold in gray markets.",
      source: {
        label: "Bowers, 2001 (J Clin Endocrinol Metab review)",
        href: "https://pubmed.ncbi.nlm.nih.gov/11297568/",
      },
    },
    safety: [
      {
        text: "In healthy men it raised ACTH and cortisol overnight alongside GH, the opposite of GHRH, which blunts cortisol. That is the clearest difference from ipamorelin, and the reason 'selective' secretagogues were developed.",
        source: {
          label: "Frieboes et al., 1995 (Neuroendocrinology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7617137/",
        },
      },
      {
        text: "No long-term human safety data exist. The hunger-promoting effect of ghrelin-receptor agonists is well documented and is a feature, not a side effect, of the mechanism.",
        source: {
          label: "Bowers, 2001 (J Clin Endocrinol Metab review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11297568/",
        },
      },
    ],
    faqs: [
      {
        q: "How does GHRP-6 differ from ipamorelin?",
        a: "Same receptor, different selectivity. GHRP-6 raises cortisol and prolactin along with GH in human studies; ipamorelin was engineered to avoid that, at least in preclinical work. GHRP-6 is also the stronger appetite stimulant.",
      },
    ],
    openQuestions: [
      "It led to the discovery of ghrelin and was never developed as a drug. Does a molecule's scientific importance say anything about its therapeutic value?",
      "It raises cortisol along with GH, and the sleep-study data do not settle what that means. Is the cortisol a side effect, or part of the effect?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      {
        text: "Raised overnight GH, ACTH and cortisol and increased stage 2 sleep in healthy men (placebo-controlled).",
        tier: 2,
        source: {
          label: "Frieboes et al., 1995 (Neuroendocrinology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7617137/",
        },
      },
      {
        text: "Given orally to short-statured children, produced a GH response comparable to intravenous GHRH.",
        tier: 2,
        source: {
          label: "Bellone et al., 1995 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7581965/",
        },
      },
      {
        text: "Acts at the ghrelin receptor; its discovery led to the identification of GHS-R and of ghrelin itself.",
        tier: 3,
        source: {
          label: "Bowers, 2001 (J Clin Endocrinol Metab review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11297568/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [{ date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." }],
  },
  {
    slug: "hexarelin",
    name: "Hexarelin",
    aka: ["Examorelin"],
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Potent GH release in people; heart claims rest on isolated rat hearts.",
    summary:
      "The cardioprotective claims that circulate rest on isolated rat hearts. Human studies in the 1990s and early 2000s mapped its GH, prolactin and cortisol effects in detail. A methylated analog of GHRP-6, it is one of the strongest peptide GH secretagogues tested in people.",
    mechanism:
      "Hexarelin is GHRP-6 with a methyl group on the tryptophan, making it more stable and more potent. It acts at the ghrelin receptor to release GH, and in people also drives ACTH and cortisol, apparently through vasopressin. A separate cardiac binding site (CD36) is proposed to explain its effects on heart tissue in animals.",
    sequence: {
      residues: "His-D-2-Me-Trp-Ala-Trp-D-Phe-Lys-NH₂",
      note: "GHRP-6 with 2-methyl-D-tryptophan in position 2. Three-letter form; no one-letter equivalent.",
      source: {
        label: "Maccario et al., 2002 (Eur J Endocrinol)",
        href: "https://pubmed.ncbi.nlm.nih.gov/11888836/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Never approved in any jurisdiction. Studied as a diagnostic test of pituitary reserve and as an experimental secretagogue; no therapeutic program reached registration.",
      source: {
        label: "Korbonits et al., 1999 (Clin Endocrinol)",
        href: "https://pubmed.ncbi.nlm.nih.gov/10469018/",
      },
    },
    safety: [
      {
        text: "Single doses in healthy volunteers raise ACTH and cortisol as well as GH and prolactin, and produce a small acute rise in appetite. Repeated daily injections blunted the GH response within a day, an early sign of tachyphylaxis.",
        source: {
          label: "Maccario et al., 2002 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11888836/",
        },
      },
      {
        text: "No long-term human safety data exist. The cardiac effects reported in animals have not been examined in people.",
        source: {
          label: "Torsello et al., 2001 (Endocrine)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11322492/",
        },
      },
    ],
    faqs: [
      {
        q: "Is hexarelin good for the heart?",
        a: "In isolated rat hearts it protected against damage from calcium deprivation, independently of GH. No human study has tested a cardiac outcome. That is a hypothesis with a mechanism, not a benefit.",
      },
    ],
    openQuestions: [
      "One of the strongest GH secretagogues tested in people, and the heart-protection claim rests on isolated rat hearts. Why did the human program stop, and what did it find before it did?",
      "Desensitization with repeated dosing was reported in the 1990s. Does a secretagogue that fades after weeks have any long-term use case?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      {
        text: "Two or three daily injections raised 24-hour GH secretion in healthy men without changing IGF-1, prolactin, ACTH or cortisol over one day.",
        tier: 2,
        source: {
          label: "Maccario et al., 2002 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11888836/",
        },
      },
      {
        text: "Produced higher peak GH than insulin-induced hypoglycemia as a test of pituitary reserve in patients with pituitary disease.",
        tier: 2,
        source: {
          label: "Korbonits et al., 1999 (Clin Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/10469018/",
        },
      },
      {
        text: "Protected isolated rat hearts from calcium-paradox damage, an effect GH itself did not reproduce.",
        tier: 3,
        source: {
          label: "Torsello et al., 2001 (Endocrine)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11322492/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [{ date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." }],
  },
  {
    slug: "afamelanotide",
    name: "Afamelanotide",
    aka: ["Scenesse", "Melanotan I", "[Nle4, D-Phe7]-α-MSH"],
    class: "Melanocortin receptor agonist",
    hook: "FDA-approved for a rare porphyria; online ‘melanotan I’ lacks that safety record.",
    summary:
      "FDA-approved (Scenesse, 2019) as an implant for erythropoietic protoporphyria, a rare disorder where sunlight causes severe pain. The stabilized α-MSH analog darkens skin through MC1R. It is the molecule gray-market ‘melanotan I’ claims to be.",
    mechanism:
      "Two substitutions make α-MSH resistant to breakdown and more potent at the melanocortin-1 receptor on melanocytes. The result is eumelanin production without UV exposure. In protoporphyria the extra pigment and the receptor's antioxidant effects raise the threshold for phototoxic reactions.",
    sequence: {
      residues: "Ac-Ser-Tyr-Ser-Nle-Glu-His-D-Phe-Arg-Trp-Gly-Lys-Pro-Val-NH₂",
      note: "α-MSH with Met4→Nle and Phe7→D-Phe; linear, 13 residues.",
      source: {
        label: "FDA label – Scenesse (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210797s000lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA-approved (Scenesse, 2019) as a subcutaneous implant to increase pain-free light exposure in adults with erythropoietic protoporphyria; approved by the EMA in 2014.",
      source: {
        label: "FDA label – Scenesse (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210797s000lbl.pdf",
      },
    },
    safety: [
      {
        text: "The label lists implant-site reactions, nausea, headache and skin hyperpigmentation, and recommends full-body skin examination because the drug darkens existing moles and may make skin cancers harder to spot.",
        source: {
          label: "FDA label – Scenesse (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210797s000lbl.pdf",
        },
      },
      {
        text: "In the two pivotal trials adverse events were mostly mild and serious events were not judged drug-related. The approved product is a controlled-release implant; injectable 'melanotan I' sold online has none of that safety record.",
        source: {
          label: "Langendonk et al., 2015 (NEJM)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26132941/",
        },
      },
    ],
    faqs: [
      {
        q: "Is afamelanotide the same as melanotan II?",
        a: "No. Afamelanotide is a linear α-MSH analog selective enough for MC1R to be approved as a drug. Melanotan II is a cyclic, broad-spectrum agonist that also hits MC4R, which is why it affects libido, and it was never approved.",
      },
      {
        q: "Can it be used for cosmetic tanning?",
        a: "It is approved only for erythropoietic protoporphyria and supplied as an implant through specialist centers. Cosmetic use is off-label and the online 'melanotan I' market is unregulated.",
      },
    ],
    openQuestions: [
      "An orphan drug for a rare porphyria, and the molecule 'melanotan I' claims to be. If the approved implant is the real thing, what exactly is in the gray-market vial?",
      "Approved on pain-free sunlight exposure. Does a tanning effect in healthy people count as evidence of anything, or is it an off-target use of a rare-disease drug?",
    ],
    tags: ["melanocortin", "pigmentation", "approved"],
    claims: [
      {
        text: "Increased pain-free sunlight exposure and reduced phototoxic reactions versus placebo in two randomized trials in erythropoietic protoporphyria.",
        tier: 1,
        source: {
          label: "Langendonk et al., 2015 (NEJM)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26132941/",
        },
      },
      {
        text: "FDA-approved for erythropoietic protoporphyria in adults.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Scenesse (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210797s000lbl.pdf",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "US regulatory status re-checked against Drugs@FDA; no change to the indication." },
    ],
  },
  {
    slug: "ll-37",
    name: "LL-37",
    aka: ["Cathelicidin", "hCAP18 (37-residue fragment)"],
    class: "Human antimicrobial peptide",
    hook: "Topical LL-37 showed no overall healing advantage in venous leg ulcers.",
    summary:
      "In 148 patients with venous leg ulcers, topical LL-37 alongside compression showed no significant overall healing advantage over placebo with compression. A smaller diabetic foot study measured granulation tissue, a different outcome. LL-37 is an antimicrobial peptide produced by human cells.",
    mechanism:
      "LL-37 is an amphipathic helix that disrupts bacterial membranes directly and, at lower concentrations, signals to host cells: it is chemotactic for neutrophils and monocytes, drives angiogenesis and keratinocyte migration, and modulates inflammation in both directions depending on context. That breadth is why it is studied for wounds, infection and, experimentally, cancer.",
    sequence: {
      residues: "LLGDFFRKSKEKIGKEFKRIVQRIKDFLRNLVPRTES",
      note: "Residues 134–170 of the CAMP gene product hCAP18 (UniProt P49913).",
      source: {
        label: "UniProt – cathelicidin / hCAP18 (P49913)",
        href: "https://www.uniprot.org/uniprotkb/P49913/entry",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "LL-37 remains investigational in the US. The HEAL trial evaluated a topical formulation for venous leg ulcers.",
      source: {
        label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
        href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
      },
    },
    safety: [
      {
        text: "Investigators reported that patients tolerated topical LL-37 at both strengths studied alongside compression. This finding cannot establish long-term safety or predict effects after systemic exposure.",
        source: {
          label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
        },
      },
      {
        text: "A patient with melanoma developed multiple skin lesions, including a blistering lesion, after injections into tumors. A single case cannot determine frequency or establish causation.",
        source: {
          label: "Dolkar et al., 2018 (J Cutan Pathol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29665030/",
        },
      },
      {
        text: "FDA flags potential immune reactions to compounded LL-37. It also cites nonclinical signals of harm to male reproduction and promotion of tumors in some tissues. Human risk remains uncertain.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "Researchers observed effects on sperm in laboratory tests of LL-37 alone and with nonoxynol-9. These experiments cannot establish infertility, contraceptive efficacy or clinical drug interactions in people.",
        source: {
          label: "Xu et al., 2026 (laboratory sperm study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42246964/",
        },
      },
    ],
    faqs: [
      {
        q: "Did LL-37 work for leg ulcers?",
        a: "The trial found no significant overall difference. Researchers identified a possible benefit in larger ulcers after examining the data. A separate trial would need to test that finding prospectively.",
      },
      {
        q: "What do the sperm studies tell us about reproductive health?",
        a: "Direct exposure of sperm in a laboratory differs from treatment of a skin wound. These findings do not answer questions about sexual function, pregnancy outcomes or breastfeeding.",
      },
    ],
    openQuestions: [
      "Would a trial focused on larger ulcers reproduce the subgroup finding?",
      "How does exposure outside the treated area differ between topical and intratumoral studies?",
    ],
    tags: ["immune", "repair", "anti-inflammatory", "investigational"],
    claims: [
      {
        text: "Did not improve healing of hard-to-heal venous leg ulcers versus placebo in the full population of a Phase 2b RCT; a post-hoc subgroup with large wounds improved.",
        tier: 2,
        source: {
          label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
        },
      },
      {
        text: "Increased granulation tissue in mildly infected diabetic foot ulcers versus placebo cream in a small double-blind RCT.",
        tier: 2,
        source: {
          label: "Miranda et al., 2023 (Arch Dermatol Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37480520/",
        },
      },
      {
        text: "Kills bacteria by membrane disruption and acts as a chemoattractant and angiogenic signal in vitro and in animals.",
        tier: 3,
        source: {
          label: "Dürr et al., 2006 (Biochim Biophys Acta review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16716248/",
        },
      },
    ],
    updated: C1A_REVIEW,
    reviewed: C1A_REVIEW,
    changelog: [
      { date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register). The later trial attribution in this review was withdrawn on December 20." },
      { date: C1A_REVIEW, note: "Correction to the December 15 entry. The terminated ILP100-Topical study (NCT05608187) tested a different intervention and does not describe the LL-37 program. Added route-specific safety and nonclinical reproductive findings." },
    ],
  },
  {
    slug: "thymosin-beta-4",
    name: "Thymosin β4",
    aka: ["Tβ4", "RGN-259 (eye drops)", "Timbetasin"],
    class: "Actin-sequestering regenerative peptide",
    hook: "The protein behind ‘TB-500’; its Phase 3 dry-eye trials matched placebo.",
    summary:
      "Its Phase 3 dry-eye trials did not separate from placebo on their primary endpoints, and the neurotrophic keratopathy Phase 3 had posted no results at this review. Thymosin β4 is a 43-residue peptide found in nearly every human cell, where it holds actin monomers in reserve and, when released at injury, drives cell migration and repair. The gray-market ‘TB-500’ is a seven-residue fragment of it, not this molecule.",
    mechanism:
      "Thymosin β4 binds G-actin, controlling the pool available to build the cytoskeleton. After injury it is released by platelets and immune cells, promotes migration of keratinocytes, endothelial and progenitor cells, reduces inflammation and myofibroblast scarring, and supports new vessel growth. The eye is the organ where that biology has come closest to a drug.",
    sequence: {
      residues: "Ac-SDKPDMAEIEKFDKSKLKKTETQEKNPLPSKETIEQEKQAGES",
      note: "43 residues, N-acetylated. The LKKTET motif (residues 17–22) is the actin-binding site that TB-500 copies.",
      source: {
        label: "UniProt – thymosin β4 (P62328)",
        href: "https://www.uniprot.org/uniprotkb/P62328/entry",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Not approved in any jurisdiction. The ophthalmic formulation (RGN-259) has completed Phase 3 trials in dry eye, which did not separate from placebo on their primary endpoints, and in neurotrophic keratopathy, whose results were not posted at this review.",
      source: {
        label: "Sosne, 2018 (Expert Opin Biol Ther)",
        href: "https://pubmed.ncbi.nlm.nih.gov/30063853/",
      },
    },
    safety: [
      {
        text: "In the controlled dry-eye trial, safety measures including visual acuity, intraocular pressure and corneal sensitivity showed no concern. Those are local, short-course data; systemic use in people has no safety record.",
        source: {
          label: "Sosne & Ousler, 2015 (Clin Ophthalmol, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26056426/",
        },
      },
      {
        text: "Its angiogenic and migratory activity is the basis of a theoretical tumor-promotion concern that has not been resolved either way in humans.",
        source: {
          label: "Goldstein et al., 2012 (Expert Opin Biol Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22074294/",
        },
      },
    ],
    faqs: [
      {
        q: "Is thymosin β4 the same as TB-500?",
        a: "No. Thymosin β4 is the whole 43-residue protein studied in the eye trials. TB-500 is a synthetic seven-residue fragment. Its registered cardiovascular study has no posted results. The eye trials cannot establish how the fragment performs.",
      },
      {
        q: "Did the dry-eye trial succeed?",
        a: "No. The Phase 2 trial missed both primary endpoints but improved several secondary measures, which was enough to justify Phase 3. ARISE-3, the Phase 3 trial in 699 adults, then matched placebo on both primary endpoints.",
      },
    ],
    openQuestions: [
      "The dry-eye Phase 3 trials of this full-length protein, the one gray-market ‘TB-500’ is named after, did not beat placebo on their primary endpoints. What, if anything, does that say about injecting a seven-residue fragment of it?",
      "Missed both primary endpoints but improved secondaries in a 72-patient Phase 2. Is that a signal, noise, or a trial designed around the wrong endpoints?",
    ],
    tags: ["repair", "angiogenesis", "investigational"],
    claims: [
      {
        text: "Missed both primary endpoints (discomfort, inferior corneal staining) but improved several secondary measures in a 72-patient placebo-controlled Phase 2 dry-eye trial.",
        tier: 2,
        source: {
          label: "Sosne & Ousler, 2015 (Clin Ophthalmol, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26056426/",
        },
      },
      {
        text: "Promotes cell migration, angiogenesis and wound repair and reduces scarring in animal models of skin, eye, heart and brain injury.",
        tier: 3,
        source: {
          label: "Goldstein et al., 2012 (Expert Opin Biol Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22074294/",
        },
      },
      {
        text: "In ARISE-3, a Phase 3 RCT of 699 adults with dry eye, RGN-259 drops for 14 days matched placebo on both primary endpoints: inferior corneal staining changed −0.41 vs −0.46 and ocular discomfort −0.4 vs −0.4 (posted results).",
        tier: 2,
        source: {
          label: "ClinicalTrials.gov – ARISE-3 (NCT03937882), posted results",
          href: "https://clinicaltrials.gov/study/NCT03937882",
        },
      },
    ],
    updated: C1A_REVIEW,
    reviewed: C1A_REVIEW,
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Replaced the “Phase 3 ongoing” claim with ARISE-3’s posted Phase 3 results (no difference from placebo) and noted the completed neurotrophic keratopathy Phase 3 (NCT05555589, no results posted)." },
      { date: C1A_REVIEW, note: "Corrected the FAQ to distinguish TB-500 trial registration from published outcomes." },
    ],
  },
  {
    slug: "dihexa",
    name: "Dihexa",
    aka: ["PNB-0408", "N-hexanoic-Tyr-Ile-(6)-aminohexanoic amide"],
    class: "Angiotensin IV analog",
    hook: "Rodent data only; its key mechanism paper was retracted in 2025.",
    summary:
      "There are no human data. It reversed drug-induced memory deficits in rats and improved an Alzheimer’s mouse model, but the paper tying it to the HGF/c-Met growth pathway was retracted in 2025 and the original rat study carries a journal Notice of Concern. Dihexa is an orally active, brain-penetrant analog of angiotensin IV developed as a cognitive enhancer.",
    mechanism:
      "Dihexa is built from the three-residue core of angiotensin IV, capped and stabilized so it survives digestion and crosses the blood-brain barrier. Its developers attributed its synapse-building effect to activation of hepatocyte growth factor and its receptor c-Met; that specific claim now rests on a retracted paper. Independent work in mice points instead at PI3K/AKT signaling and reduced neuroinflammation.",
    sequence: {
      residues: "N-hexanoic-Tyr-Ile-(6)-aminohexanoic amide",
      note: "A capped tripeptide-like molecule: hexanoyl N-terminus, Tyr-Ile, and a 6-aminohexanoic amide C-terminus.",
      source: {
        label: "McCoy et al., 2013 (J Pharmacol Exp Ther)",
        href: "https://pubmed.ncbi.nlm.nih.gov/23055539/",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Never approved or entered human trials in any jurisdiction. Preclinical only, and sold in gray markets on the strength of rodent data.",
      source: {
        label: "McCoy et al., 2013 (J Pharmacol Exp Ther)",
        href: "https://pubmed.ncbi.nlm.nih.gov/23055539/",
      },
    },
    safety: [
      {
        text: "No human safety data of any kind exist. If the proposed HGF/c-Met mechanism is real, it is a pathway that drives tumor growth and metastasis when over-activated, which is a serious theoretical concern for chronic use.",
        source: {
          label:
            "Benoist et al., 2014 – retraction notice (J Pharmacol Exp Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40312093/",
        },
      },
      {
        text: "The originating group's foundational rat study was the subject of a 2021 journal Notice of Concern, which weakens the preclinical base the gray market relies on.",
        source: {
          label:
            "Notice of Concern on McCoy et al., 2013 (J Pharmacol Exp Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34551989/",
        },
      },
    ],
    faqs: [
      {
        q: "Is dihexa stronger than BDNF?",
        a: "That popular claim comes from an in-vitro potency comparison in the developer's own work, part of a literature now under a Notice of Concern and a retraction. It has never been measured in a person.",
      },
      {
        q: "Has dihexa been tested in humans?",
        a: "No. Every result is from rats or mice. There is no pharmacokinetic, safety or efficacy data in people.",
      },
    ],
    openQuestions: [
      "The key mechanism paper was retracted in 2025 and the original rat study is under a Notice of Concern. An independent group still reported effects in an Alzheimer's mouse model. Does that result survive the retraction, or depend on what was retracted?",
      "A compound with no human data and a retracted mechanism paper is sold as a nootropic. Once the retracted paper is set aside, what part of the claim is left standing?",
    ],
    tags: ["neuro", "nootropic", "frontier", "investigational"],
    claims: [
      {
        text: "Reversed scopolamine-induced memory deficits and increased hippocampal synaptogenesis in rats (study now under a Notice of Concern).",
        tier: 3,
        source: {
          label: "McCoy et al., 2013 (J Pharmacol Exp Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23055539/",
        },
      },
      {
        text: "Restored spatial learning and reduced neuroinflammation in APP/PS1 Alzheimer's-model mice via PI3K/AKT signaling (independent group).",
        tier: 3,
        source: {
          label: "Sun et al., 2021 (Brain Sci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34827486/",
        },
      },
      {
        text: "The claim that its effects depend on HGF/c-Met activation rests on a paper retracted in 2025.",
        tier: 4,
        source: {
          label:
            "Benoist et al., 2014 – retraction notice (J Pharmacol Exp Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40312093/",
        },
      },
    ],
    updated: DEC_REVIEW,
    reviewed: BACKFILL_REVIEWED,
    changelog: [{ date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." }],
  },
];

export function getPeptide(slug: string): Peptide | undefined {
  return peptides.find((p) => p.slug === slug);
}
