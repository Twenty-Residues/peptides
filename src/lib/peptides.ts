import type { Tier } from "./evidence";

/** A verifiable citation. `href` must point to a fixed record (PMID/PMCID/DOI/
 *  label), never a search query. */
export type Source = { label: string; href: string };

/** An open hole, in place of a source. Names what to find. Never invent a record to close one. */
export type CitationNeeded = `[CITATION NEEDED: ${string}]`;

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

/**
 * Who a record says should not take this. States what the record excludes,
 * never advice. "unresolved" means the literature is silent, and only that
 * basis carries a citation marker.
 */
export type Contraindication = { text: string } & (
  | { basis: "label" | "trial-exclusion" | "reported-harm"; source: Source }
  | { basis: "unresolved"; source: CitationNeeded }
);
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
export type Reviewer = { name: string; credential: string; date: string };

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
  /** Unset until reviewed. An empty list fails the build: silence needs a marker. */
  contraindications?: Contraindication[];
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
  changelog?: (ChangeLogEntry & { id?: string })[];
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
const C3B_REVIEW = "2026-12-21";
const HEALTH_REVIEW = "2026-12-20";
const DEC_REVIEW = "2026-12-15";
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
    hook: "STEP 1 reported ~14.9% mean weight loss over 68 weeks.",
    summary:
      "Semaglutide reduced weight in STEP 1 and major cardiovascular events in SELECT. It activates the GLP-1 receptor. US indications for diabetes, weight management, cardiovascular risk, kidney disease and liver disease vary by product.",
    mechanism:
      "Semaglutide mimics GLP-1, a gut hormone released after eating. It boosts glucose-dependent insulin release, slows how fast the stomach empties, and acts on appetite centers in the hypothalamus – so you feel full sooner and stay full longer. A fatty-acid chain lets it bind albumin in the blood, stretching its action to about a week per dose.",
    sequence: {
      residues:
        "GLP-1(7-37) backbone with Aib8, Arg34, and a C18 di-acid on Lys26",
      note: "A modified analog of human GLP-1, not a natural sequence: Aib at position 8 resists DPP-4, and the acylation on Lys26 binds albumin for a ~1-week half-life. Not cleanly representable as plain one-letter code.",
      source: {
        label: "FDA label – Ozempic injection, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "Wegovy injection and tablets have US indications for weight management and for reducing major cardiovascular events in adults with established cardiovascular disease and overweight or obesity. Wegovy injection also has accelerated approval for adults with noncirrhotic metabolic dysfunction-associated steatohepatitis (MASH) and F2–F3 fibrosis.",
      source: {
        label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
      },
    },
    safety: [
      {
        text: "The boxed warning concerns thyroid C-cell tumors in rodents. The relevance to humans remains uncertain. Contraindications include a personal or family history of medullary thyroid carcinoma, multiple endocrine neoplasia type 2 (MEN 2) and prior serious hypersensitivity to semaglutide or the product ingredients.",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "Nausea, vomiting and diarrhea are common. Severe digestive symptoms can cause dehydration and acute kidney injury. The Wegovy label also warns about pancreatitis and gallbladder disease and advises against use in severe gastroparesis.",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "Delayed stomach emptying can affect oral medicines. Rare reports describe stomach contents entering the lungs during general anesthesia or deep sedation despite fasting. Insulin and sulfonylureas can increase the risk of low blood sugar with semaglutide.",
        source: {
          label: "FDA label – Ozempic injection, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
        },
      },
      {
        text: "In a drug interaction study, levothyroxine exposure rose 33% when taken with Ozempic tablets. This finding concerns the oral formulation.",
        source: {
          label: "FDA label – Ozempic tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s032s035lbl.pdf",
        },
      },
      {
        text: "In a two-year trial of adults with type 2 diabetes at high cardiovascular risk, diabetic retinopathy complications occurred in 3.0% with injected semaglutide and 1.8% with placebo. The difference was larger in people with existing retinopathy.",
        source: {
          label: "FDA label – Ozempic injection, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
        },
      },
      {
        text: "The December 2026 Ozempic tablet label also describes reports of a rare optic nerve injury (NAION) with GLP-1 medicines. It can cause sudden, painless vision loss in one eye. The label calls for prompt eye evaluation if suspected.",
        source: {
          label: "FDA label – Ozempic tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s032s035lbl.pdf",
        },
      },
      {
        text: "For weight or cardiovascular risk reduction, the Wegovy label advises stopping at least two months before a planned pregnancy or when pregnancy is recognized. For MASH, the label permits use during pregnancy only when the potential benefit justifies fetal risk. Its highlights apply the two-month interval to MASH when risk outweighs benefit.",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "Ozempic injection labeling specifies at least two months between stopping and a planned pregnancy. During pregnancy, it weighs potential benefit against fetal risk and the risks of poorly controlled diabetes.",
        source: {
          label: "FDA label – Ozempic injection, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
        },
      },
      {
        text: "Ozempic tablets carry the same two-month pregnancy planning precaution. The label advises against breastfeeding during treatment because of possible infant exposure to the absorption enhancer SNAC.",
        source: {
          label: "FDA label – Ozempic tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s032s035lbl.pdf",
        },
      },
      {
        text: "Wegovy labeling advises against breastfeeding during tablet treatment because of SNAC. This precaution is specific to the tablets.",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "In a study of eight women using injected semaglutide, researchers detected no semaglutide in the milk samples collected. The study cannot establish long-term infant outcomes.",
        source: {
          label: "Diab et al., 2024 (human milk study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39275201/",
        },
      },
      {
        text: "A 24-week open-label trial included 25 men with obesity, type 2 diabetes and functional hypogonadism. Sperm morphology improved from baseline with semaglutide. Only the testosterone group had a significant increase in erectile function questionnaire scores. The study did not establish improved chances of conception.",
        source: {
          label: "Gregorič et al., 2025 (semen and sexual function study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39511836/",
        },
      },
      {
        text: "In a 68-week trial of 201 adolescents, 4% of the semaglutide group had gallstones versus none on placebo. Digestive side effects affected 62% versus 42%.",
        source: {
          label: "Weghuber et al., 2022 (NEJM, adolescents)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36322838/",
        },
      },
    ],
    contraindications: [
      {
        text: "A personal or family history of medullary thyroid carcinoma, a rare thyroid cancer.",
        basis: "label",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "Multiple endocrine neoplasia type 2 (MEN 2), an inherited condition that raises the risk of that cancer.",
        basis: "label",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
      {
        text: "A prior serious allergic reaction to semaglutide or any ingredient in the product.",
        basis: "label",
        source: {
          label: "FDA label – Wegovy injection and tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215256s031,218316s00lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Which Ozempic product has a kidney indication?",
        a: "The US indication for reducing kidney disease progression and cardiovascular death in adults with type 2 diabetes and chronic kidney disease applies to Ozempic injection. Both formulations treat type 2 diabetes. The cardiovascular indication for Ozempic injection covers adults with type 2 diabetes and established cardiovascular disease. For Ozempic tablets, it covers adults with type 2 diabetes at high cardiovascular risk.",
      },
      {
        q: "What happened after treatment stopped in STEP 1?",
        a: "A year after semaglutide and the structured lifestyle intervention ended, extension participants who had received semaglutide had regained about two-thirds of their prior weight loss on average.",
      },
    ],
    openQuestions: [
      "How much of the cardiovascular benefit in SELECT can weight change explain?",
      "Which factors predict weight maintenance after treatment ends?",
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
        text: "Cut major adverse cardiovascular events by ~20% in adults with established cardiovascular disease and overweight or obesity without diabetes (SELECT).",
        tier: 1,
        source: {
          label: "Lincoff et al., 2023 (NEJM, SELECT)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37952131/",
        },
      },
      {
        text: "In the STEP 1 extension, participants regained about two-thirds of their previous weight loss on average in the year after semaglutide and lifestyle support ended.",
        tier: 2,
        source: {
          label: "Wilding et al., 2022 (STEP 1 extension)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35441470/",
        },
      },
      {
        text: "Ozempic injection has US approval to reduce sustained loss of kidney function, end-stage kidney disease and cardiovascular death in adults with type 2 diabetes and chronic kidney disease.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Ozempic injection, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/209637Orig1s039lbl.pdf",
        },
      },
      {
        text: "Ozempic tablets (oral semaglutide, formerly Rybelsus) have US indications for type 2 diabetes and for reducing major cardiovascular events in adults with type 2 diabetes at high cardiovascular risk.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Ozempic tablets, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/213051s032s035lbl.pdf",
        },
      },
      {
        text: "In the evoke and evoke+ trials, 3,808 people with early Alzheimer’s disease took oral semaglutide or placebo. Cognitive and functional decline did not differ significantly at two years, and both trials were stopped.",
        tier: 1,
        source: {
          label: "Cummings et al., 2026 (Lancet, evoke and evoke+)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41865758/",
        },
      },
      // Weak: open-label.
      {
        text: "In 751 adults with obesity and no diabetes, mean weight loss at 72 weeks was 13.7% with semaglutide versus 20.2% with tirzepatide. Participants and investigators knew the treatment (SURMOUNT-5).",
        tier: 2,
        source: {
          label: "Aronne et al., 2025 (NEJM, SURMOUNT-5)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40353578/",
        },
      },
      // Weak: open-label.
      {
        text: "In 338 adults without diabetes, mean weight loss at 68 weeks was 15.8% with semaglutide versus 6.4% with liraglutide. That comparison was open-label (STEP 8).",
        tier: 2,
        source: {
          label: "Rubino et al., 2022 · STEP 8",
          href: "https://pubmed.ncbi.nlm.nih.gov/35015037/",
        },
      },
      {
        text: "In 3,533 adults with type 2 diabetes and chronic kidney disease, major kidney events or cardiovascular death occurred in 331 people with semaglutide versus 410 with placebo (FLOW).",
        tier: 1,
        source: {
          label: "Perkovic et al., 2024 (NEJM, FLOW)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38785209/",
        },
      },
      {
        text: "In 9,650 adults with type 2 diabetes and cardiovascular or kidney disease, major cardiovascular events occurred in 12.0% with oral semaglutide versus 13.8% with placebo. Major kidney events did not differ significantly (SOUL).",
        tier: 1,
        source: {
          label: "McGuire et al., 2025 (NEJM, SOUL)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40162642/",
        },
      },
      {
        text: "In a planned analysis of 800 people with MASH and liver fibrosis, liver inflammation resolved in 62.9% with semaglutide versus 34.3% with placebo at 72 weeks. Fibrosis improved in 36.8% versus 22.4% (ESSENCE).",
        tier: 1,
        source: {
          label: "Sanyal et al., 2025 (NEJM, ESSENCE)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40305708/",
        },
      },
      {
        text: "In 529 people with obesity and heart failure with preserved ejection fraction, symptom scores improved by 7.8 points more than placebo on a 100-point scale at one year (STEP-HFpEF).",
        tier: 1,
        source: {
          label: "Kosiborod et al., 2023 (NEJM, STEP-HFpEF)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37622681/",
        },
      },
      {
        text: "In 407 people with obesity and knee osteoarthritis, pain fell by 41.7 points with semaglutide versus 27.5 with placebo on a 100-point scale at 68 weeks.",
        tier: 1,
        source: {
          label: "Bliddal et al., 2024 (NEJM, knee osteoarthritis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39476339/",
        },
      },
      {
        text: "In 201 adolescents, body-mass index fell 16.1% with semaglutide and rose 0.6% with placebo over 68 weeks (STEP TEENS).",
        tier: 1,
        source: {
          label: "Weghuber et al., 2022 (NEJM, adolescents)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36322838/",
        },
      },
      {
        text: "In a single-center trial of 108 people with alcohol use disorder and obesity, heavy drinking days fell by 13.7 percentage points more with semaglutide than with placebo over 26 weeks. Everyone also received therapy.",
        tier: 2,
        source: {
          label: "Klausen et al., 2026 (Lancet, alcohol use disorder)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42070571/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added the MASH accelerated approval (Aug 2025), the oral cardiovascular indication (Oct 2025), Wegovy tablets (Dec 2025), a higher Wegovy injection dose (Mar 2026) and a higher Ozempic tablet dose (Dec 2026)." },
      { date: HEALTH_REVIEW, id: "formulation-guidance", note: "Separated oral and injectable indications, pregnancy and lactation data. Added eye warnings, oral drug interactions, reproductive endpoints and withdrawal follow-up." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record, including trials that found no benefit." },
    ],
  },
  {
    slug: "tirzepatide",
    name: "Tirzepatide",
    aka: ["Mounjaro", "Zepbound"],
    class: "GIP / GLP-1 dual receptor agonist",
    hook: "Dual GIP/GLP-1 agonist: ~20.9% mean weight loss on the top dose.",
    summary:
      "In SURMOUNT-1, the highest dose of tirzepatide produced about 20.9% mean weight loss over 72 weeks. Tirzepatide activates GIP and GLP-1 receptors. US approvals cover diabetes and cardiovascular risk reduction under Mounjaro, and weight management and obstructive sleep apnea under Zepbound.",
    mechanism:
      "Tirzepatide activates two gut-hormone receptors at once – GIP and GLP-1 – which together improve insulin response, blunt appetite, and slow gastric emptying. Adding GIP to the GLP-1 effect appears to amplify the metabolic response. A C20 fatty-acid chain gives it a ~5-day half-life.",
    sequence: {
      residues:
        "39-residue GIP-based backbone with Aib at positions 2 and 13, a C20 di-acid on Lys20, and a C-terminal amide",
      note: "A synthetic dual agonist containing non-natural residues and acylation – not representable as plain one-letter code.",
      source: {
        label: "FDA label – Mounjaro, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "Mounjaro is FDA-approved for type 2 diabetes from age 10 and for reducing major cardiovascular events in adults with type 2 diabetes at high risk for those events. Zepbound has separate indications for weight management and moderate-to-severe obstructive sleep apnea in adults with obesity.",
      source: {
        label: "FDA label – Mounjaro, 2026 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
      },
    },
    safety: [
      {
        text: "Tirzepatide can reduce the effectiveness of oral hormonal contraceptives by slowing stomach emptying. The Zepbound label advises switching to a nonoral method or adding a barrier method for four weeks after starting and for four weeks after each dose increase. The label does not expect this effect with nonoral hormonal contraception.",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "Mounjaro carries the same four-week contraception precautions. Delayed absorption also matters for oral medicines with a narrow therapeutic range, such as warfarin. Insulin and sulfonylureas increase the risk of low blood sugar with tirzepatide.",
        source: {
          label: "FDA label – Mounjaro, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
        },
      },
      {
        text: "The boxed warning concerns thyroid C-cell tumors in rats. Human risk is uncertain. Contraindications include a personal or family history of medullary thyroid carcinoma, multiple endocrine neoplasia type 2 (MEN 2) and serious hypersensitivity to tirzepatide or product ingredients.",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "Common effects include nausea, diarrhea and constipation. Severe digestive symptoms can lead to dehydration and kidney injury. Zepbound labeling warns of gallbladder disease and pancreatitis and advises against use in severe gastroparesis.",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "Rare reports describe aspiration of stomach contents under general anesthesia or deep sedation despite fasting. In people with diabetes, rapid improvement in blood sugar can temporarily worsen diabetic retinopathy.",
        source: {
          label: "FDA label – Mounjaro, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
        },
      },
      {
        text: "The Zepbound label advises discontinuation when pregnancy is recognized. Human pregnancy data are insufficient to estimate risk. Animal studies identified potential fetal harm.",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "For type 2 diabetes, the Mounjaro label weighs potential benefit against fetal risk. Poorly controlled diabetes also poses risks during pregnancy.",
        source: {
          label: "FDA label – Mounjaro, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/215866s044s045lbl.pdf",
        },
      },
      {
        text: "After one exposure in 11 lactating women, tirzepatide was undetectable in 164 of 171 milk samples and low in the rest. The study did not measure effects on breastfed infants or milk production.",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "In a matched records study of men with type 2 diabetes, the combined outcome of an erectile dysfunction diagnosis or a PDE5 inhibitor prescription was less frequent with tirzepatide than with three comparator drugs. This association cannot establish a treatment effect on erections, sexual desire or fertility.",
        source: {
          label: "Cowart et al., 2025 (observational study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40614622/",
        },
      },
      {
        text: "In the SUMMIT heart failure trial, cardiovascular deaths numbered 8 with tirzepatide and 5 with placebo. That difference was too uncertain to show harm or rule it out.",
        source: {
          label: "Packer et al., 2025 (NEJM, SUMMIT)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39555826/",
        },
      },
    ],
    contraindications: [
      {
        text: "A personal or family history of medullary thyroid carcinoma, a rare thyroid cancer.",
        basis: "label",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "Multiple endocrine neoplasia type 2 (MEN 2), an inherited condition that raises the risk of that cancer.",
        basis: "label",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
      {
        text: "Known serious hypersensitivity to tirzepatide or any ingredient in the product.",
        basis: "label",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "How does tirzepatide differ from semaglutide?",
        a: "Tirzepatide activates both GIP and GLP-1 receptors. Semaglutide activates GLP-1 receptors. The oral contraception warning in the tirzepatide labels is specific to that medicine.",
      },
      {
        q: "What happens to weight after withdrawal?",
        a: "In SURMOUNT-4, participants switched to placebo regained weight on average over the next 52 weeks. Those continuing tirzepatide lost additional weight.",
      },
    ],
    openQuestions: [
      "How do cardiovascular outcomes differ across the populations studied for diabetes, obesity and sleep apnea?",
      "How much of the change in sleep apnea persists after weight stabilizes?",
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
        text: "After a 36-week lead-in, SURMOUNT-4 participants switched to placebo regained weight over 52 weeks while those continuing tirzepatide lost additional weight.",
        tier: 1,
        source: {
          label: "Aronne et al., 2024 (SURMOUNT-4)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38078870/",
        },
      },
      {
        text: "Zepbound has US approval for chronic weight management and for moderate-to-severe obstructive sleep apnea in adults with obesity.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Zepbound, 2026 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/217806Orig1s041correctedlbl.pdf",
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
      // Weak: open-label.
      {
        text: "In 751 adults with obesity and no diabetes, mean weight loss at 72 weeks was 20.2% with tirzepatide versus 13.7% with semaglutide. Participants and investigators knew the treatment (SURMOUNT-5).",
        tier: 2,
        source: {
          label: "Aronne et al., 2025 (NEJM, SURMOUNT-5)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40353578/",
        },
      },
      {
        text: "In 13,165 adults with type 2 diabetes and cardiovascular disease, major cardiovascular events occurred in 12.2% with tirzepatide versus 13.1% with dulaglutide. Tirzepatide was no worse, but it was not shown to be better (SURPASS-CVOT).",
        tier: 1,
        source: {
          label: "Nicholls et al., 2025 (NEJM, SURPASS-CVOT)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41406444/",
        },
      },
      {
        text: "In adults with type 2 diabetes and obesity or overweight, mean weight loss at 72 weeks was 12.8% to 14.7% with tirzepatide versus 3.2% with placebo (SURMOUNT-2).",
        tier: 1,
        source: {
          label: "Garvey et al., 2023 (Lancet, SURMOUNT-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37385275/",
        },
      },
      {
        text: "In two 52-week trials of adults with obesity and sleep apnea, breathing interruptions fell by 20.0 and 23.8 more per hour than with placebo (SURMOUNT-OSA).",
        tier: 1,
        source: {
          label: "Malhotra et al., 2024 (NEJM, SURMOUNT-OSA)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38912654/",
        },
      },
      {
        text: "In 1,032 adults with obesity and prediabetes, 1.3% developed type 2 diabetes with tirzepatide versus 13.3% with placebo over 176 weeks. Seventeen weeks after stopping, the figures were 2.4% and 13.7%.",
        tier: 1,
        source: {
          label: "Jastreboff et al., 2025 (NEJM, diabetes prevention)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39536238/",
        },
      },
      {
        text: "In 731 people with obesity and heart failure with preserved ejection fraction, cardiovascular death or worsening heart failure occurred in 9.9% with tirzepatide versus 15.3% with placebo. The gap came from worsening heart failure, not deaths (SUMMIT).",
        tier: 1,
        source: {
          label: "Packer et al., 2025 (NEJM, SUMMIT)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39555826/",
        },
      },
      {
        text: "In a phase 2 trial of 190 people with MASH and liver fibrosis, liver inflammation resolved in 44% to 62% with tirzepatide versus 10% with placebo at 52 weeks.",
        tier: 2,
        source: {
          label: "Loomba et al., 2024 (NEJM, SYNERGY-NASH)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38856224/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added pediatric type 2 diabetes (Dec 2025) and the cardiovascular risk-reduction indication from SURPASS-CVOT (Aug 2026)." },
      { date: HEALTH_REVIEW, id: "oral-contraception", note: "Added oral contraception precautions, pregnancy and milk data, interaction warnings and the limits of observational sexual health findings. Distinguished maintenance from initial weight loss." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record." },
    ],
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
        text: "Gastrointestinal symptoms were the most common adverse events in the 48-week phase 2 study. Heart rate rose more at higher doses, peaked at week 24 and then declined.",
        source: {
          label: "Jastreboff et al., 2023 (NEJM, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37366315/",
        },
      },
      {
        text: "In the knee osteoarthritis trials at 68 weeks (TRIUMPH-4) and 80 weeks (TRIUMPH-1-OA), serious adverse events occurred more often with retatrutide than with placebo. These counts include events regardless of cause.",
        source: {
          label: "Schnitzer et al., 2026 (NEJM, TRIUMPH-4)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43001755/",
        },
      },
      {
        text: "In TRIUMPH-4, 14 of 147 participants in the 9 mg group and 16 of 148 in the 12 mg group had a serious adverse event, compared with 3 of 149 on placebo. Safety follow-up extended to 72 weeks. One participant died in each active group and none in the placebo group. These counts do not establish causation.",
        source: {
          label: "ClinicalTrials.gov – NCT05931367",
          href: "https://clinicaltrials.gov/study/NCT05931367",
        },
      },
      {
        text: "A completed study in postmenopausal women examined blood levels of ethinyl estradiol and drospirenone with retatrutide. The registry has no posted results. The study cannot determine contraceptive failure rates.",
        source: {
          label: "ClinicalTrials.gov – NCT06039826",
          href: "https://clinicaltrials.gov/study/NCT06039826",
        },
      },
      {
        text: "A separate trial is tracking cardiovascular and kidney outcomes. The registry has no posted results. Weight loss alone cannot establish fewer heart attacks or strokes.",
        source: {
          label: "ClinicalTrials.gov – NCT06383390",
          href: "https://clinicaltrials.gov/study/NCT06383390",
        },
      },
      {
        text: "FDA warns about products sold directly to consumers under research labels. Their quality is uncertain. Reports about products sold outside trials cannot supply trial adverse-event rates.",
        source: {
          label: "FDA – Unapproved GLP-1 drugs and weight loss",
          href: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss",
        },
      },
      {
        text: "In TRIUMPH-2, low blood pressure was reported in 14 of 284 people on 9 mg and 18 of 286 on 12 mg, versus 1 of 287 on placebo. Abnormal skin sensations affected 16, 21 and 2 people in the same groups. Between 4% and 12% of people in the retatrutide groups stopped because of adverse events or death, versus 5% on placebo.",
        source: {
          label: "Bellido et al., 2026 (Lancet, TRIUMPH-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42810372/",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy, breastfeeding or plans to become pregnant.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "A personal or close family history of medullary thyroid carcinoma or multiple endocrine neoplasia type 2 (MEN 2).",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "A history of pancreatitis, or gallbladder disease with symptoms.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "A heart attack, stroke or hospital stay for heart failure in the previous three months.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "Uncontrolled high blood pressure.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "Reduced kidney function (eGFR below 45), or liver disease other than fatty liver disease.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "Active cancer within the previous five years.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
      {
        text: "Major depression or another serious mental illness within the previous two years.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Retatrutide phase 2 (NCT04881760)",
          href: "https://clinicaltrials.gov/study/NCT04881760",
        },
      },
    ],
    faqs: [
      {
        q: "What do these results tell us about fertility or sexual function?",
        a: "TRIUMPH-1 measured weight, knee pain and sleep apnea. Those results cannot establish changes in desire, erectile function, ovulation or fertility. They also cannot establish pregnancy safety, transfer into breast milk or effects on breastfed infants.",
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
      {
        text: "In 1,152 adults with type 2 diabetes and a body-mass index of 27 or higher, mean weight loss at 80 weeks was 11.9% to 18.8% across doses versus 5.1% on placebo (treatment-regimen estimand, TRIUMPH-2, Phase 3).",
        tier: 1,
        source: {
          label: "Bellido et al., 2026 (Lancet, TRIUMPH-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42810372/",
        },
      },
      {
        text: "In 537 adults with type 2 diabetes managed by diet and exercise, HbA1c fell by 1.69 to 1.94 percentage points across doses versus 0.81 on placebo at 40 weeks (treatment-regimen estimand, TRANSCEND-T2D-1, Phase 3).",
        tier: 1,
        source: {
          label: "Bajaj et al., 2026 (Lancet, TRANSCEND-T2D-1)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42250575/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Added the published Phase 3 TRIUMPH-1 result (NEJM, 2026) as Tier 1; confirmed no approval in Drugs@FDA." }, { date: DEC_REVIEW, id: "triumph-outcomes", note: "Added the published TRIUMPH-4 knee-osteoarthritis and TRIUMPH-2 sleep-apnea results (NEJM, 2026) as Tier 1 claims, so the entry matches the news desk. Reviewed against those records." },
      { date: HEALTH_REVIEW, note: "Corrected positions 2 and 13 and the Lys17 attachment against Figure 1g. Updated safety, US status and the limits of the trial outcomes." },
      { date: HEALTH_REVIEW, note: "Added TRIUMPH-4 safety denominators, follow-up and separate records for contraceptive exposure and cardiovascular outcomes." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
    ],
  },
  {
    slug: "aod-9604",
    name: "AOD-9604",
    aka: ["hGH fragment 176-191"],
    class: "Growth-hormone fragment",
    hook: "Treated rats gained weight more slowly than controls.",
    summary:
      "Obese rats gained less weight with AOD-9604 than controls over 19 days. A later human report summarized safety across six studies. It does not establish how much weight people lost compared with placebo.",
    mechanism:
      "AOD-9604 resembles part of human growth hormone. Researchers measured increased fat breakdown in adipose tissue from treated rats. That observation cannot predict weight loss in people.",
    sequence: {
      residues: "YLRIVQCRSVEGSCGF",
      note: "The hGH 176–191 fragment with an added N-terminal tyrosine. Secondary-sourced – not letter-verified against a primary sequence database.",
    },
    regulatory: {
      status: "research-only",
      detail:
        "AOD-9604 remains investigational in the US. FDA has raised concerns about impurities in compounded products.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "In an earlier 12-week oral trial of 300 adults with obesity, five participants had serious adverse events. Four were cancers: two skin carcinomas, a melanoma and a breast cancer. The fifth was a lipoma, a benign fatty lump. All five were taking AOD-9604, as were about 250 of the 300 participants. The investigator judged none related to the drug and noted none at the highest dose. The trial was too small and short to show whether AOD-9604 affects cancer risk.",
        source: {
          label: "Stier et al., 2013 (six human safety studies)",
          href: "https://doi.org/10.4021/jem157w",
        },
      },
      {
        text: "In a 24-week oral trial, researchers randomized 502 adults with obesity. Across all groups, including placebo, 18 participants reported at least one serious adverse event. The authors reported similar distributions across groups and attributed no serious event or withdrawal to AOD-9604.",
        source: {
          label: "Stier et al., 2013 (six human safety studies)",
          href: "https://doi.org/10.4021/jem157w",
        },
      },
      {
        text: "FDA identified serious events with uncertain causality. It also flagged possible immune reactions and peptide impurities in compounded products. The oral study cannot establish injection safety.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "At 24 weeks, changes in glucose before a glucose challenge did not differ significantly between groups. That result cannot establish compatibility with diabetes medicines. The report does not resolve longer-term risks or effects on sexual function, fertility, pregnancy or breastfeeding.",
        source: {
          label: "Stier et al., 2013 (six human safety studies)",
          href: "https://doi.org/10.4021/jem157w",
        },
      },
    ],
    contraindications: [
      {
        text: "Who should not use AOD-9604. We found no product label or registered trial that says, and the paper on six human studies lists no exclusions.",
        basis: "unresolved",
        source: "[CITATION NEEDED: a product label or trial record that says who should not use AOD-9604]",
      },
    ],
    faqs: [
      {
        q: "Does the human safety report show weight loss?",
        a: "The authors describe randomized treatment groups and safety findings. They do not provide the weight comparison needed to judge benefit.",
      },
      {
        q: "Did the study rule out changes in blood sugar?",
        a: "No. Group averages over 24 weeks cannot exclude individual changes or later effects.",
      },
    ],
    openQuestions: [
      "What were the weight changes and all-cause withdrawals in each randomized group?",
      "How did glucose outcomes vary with other medicines?",
    ],
    tags: ["metabolic", "GH-fragment", "investigational"],
    claims: [
      {
        text: "Obese Zucker rats gained less weight and showed increased fat breakdown in adipose tissue over 19 days.",
        tier: 3,
        source: {
          label: "Ng et al., 2000 (Horm Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11146367/",
        },
      },
    ],
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      { date: "2026-10-01", note: "Added FAQs." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, id: "weight-claim", note: "Removed an unsupported human weight-loss conclusion and added the later oral safety report and FDA assessment." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no record we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Added five serious adverse events, four of them cancers, from the 12-week oral trial. The safety section had described only the 24-week trial. Signed off by the site editor." },
    ],
  },

  // ── GH secretagogues / GHRH ───────────────────────────────────────────────
  {
    slug: "tesamorelin",
    name: "Tesamorelin",
    aka: ["Egrifta", "Egrifta SV"],
    class: "GHRH analog",
    hook: "FDA-approved for visceral fat in HIV lipodystrophy; benefit reverses on stopping.",
    summary:
      "Tesamorelin reduced excess visceral abdominal fat in trials of adults with HIV-associated lipodystrophy. It stimulates growth hormone release. The FDA indication is specific to this condition and excludes general weight management.",
    mechanism:
      "Tesamorelin is a protected copy of GHRH, the hormone that tells the pituitary to release growth hormone. An added acyl cap on the N-terminus shields it from rapid breakdown, so it drives natural GH pulses rather than replacing GH directly. More GH in turn mobilizes visceral fat.",
    sequence: {
      residues:
        "Human GHRH(1-44) with an N-terminal trans-3-hexenoyl cap and C-terminal amide",
      note: "The acyl cap protects against DPP-4 cleavage and is the load-bearing structural feature.",
      source: {
        label: "FDA label – Egrifta SV, 2024 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022505s018lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA approved tesamorelin in 2010 for excess abdominal fat in adults with HIV-associated lipodystrophy. Egrifta SV and Egrifta WR differ in strength, preparation and storage. The WR label says they cannot be substituted for one another.",
      source: {
        label: "FDA label – Egrifta WR, 2025 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
      },
    },
    safety: [
      {
        text: "Pregnancy is a contraindication. Reducing visceral fat offers no benefit during pregnancy and could harm the fetus. Other contraindications include disruption of the hypothalamic-pituitary axis, active malignancy and hypersensitivity to tesamorelin or product ingredients.",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Tesamorelin raises insulin-like growth factor 1 (IGF-1). The effects of sustained elevations are unknown. The label calls for IGF-1 monitoring and cautions about possible recurrence in people with a history of cancer. Long-term cardiovascular safety remains unestablished.",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Egrifta SV labeling describes glucose intolerance or diabetes, injection-site reactions and fluid retention that can cause joint pain or carpal tunnel symptoms. It also warns of possible progression of diabetic retinopathy in people with diabetes.",
        source: {
          label: "FDA label – Egrifta SV, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022505s018lbl.pdf",
        },
      },
      {
        text: "Growth hormone can change how the liver clears some medicines through cytochrome P450 enzymes. The WR label flags possible interactions with sex steroids, anticonvulsants and cyclosporine. A study in healthy volunteers found no significant change in simvastatin exposure.",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Tesamorelin can affect conversion of cortisone to cortisol. The SV label warns that people with adrenal insufficiency may need changes to glucocorticoid replacement.",
        source: {
          label: "FDA label – Egrifta SV, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022505s018lbl.pdf",
        },
      },
      {
        text: "The Egrifta WR label advises against breastfeeding during treatment. It cites possible HIV transmission, viral resistance and infant drug effects. There are no data on tesamorelin levels in human milk, effects on infants or milk production.",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Separate guidance from the American Academy of Pediatrics supports shared feeding decisions for people with HIV on treatment with sustained viral suppression. That guidance does not establish the safety of tesamorelin during breastfeeding.",
        source: {
          label: "Abuogi et al., 2024 (AAP clinical report on HIV and infant feeding)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38766700/",
        },
      },
      {
        text: "In the 20-week trial in older adults, 68% of people taking tesamorelin reported side effects versus 36% on placebo. Fasting insulin rose by 35% in those with mild cognitive impairment.",
        source: {
          label: "Baker et al., 2012 (Arch Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22869065/",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy.",
        basis: "label",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Active cancer. The label says earlier cancer should be inactive and its treatment complete.",
        basis: "label",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Disruption of the hypothalamic-pituitary axis from pituitary surgery, a tumor, hypopituitarism, head irradiation or head trauma.",
        basis: "label",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
      {
        text: "Known hypersensitivity to tesamorelin or any ingredient in the product.",
        basis: "label",
        source: {
          label: "FDA label – Egrifta WR, 2025 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/022505s020lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Is tesamorelin growth hormone?",
        a: "Tesamorelin signals the pituitary gland to release growth hormone. The pivotal trials measured visceral fat on scans. They do not establish improvements in sexual function or fertility.",
      },
      {
        q: "Can the two Egrifta formulations be substituted?",
        a: "No. Egrifta WR and SV have different formulation requirements. The pivotal trials used an earlier formulation.",
      },
    ],
    openQuestions: [
      "How do sustained IGF-1 elevations relate to outcomes beyond the controlled trials?",
      "How does cardiovascular risk change over several years in people whose visceral fat decreases?",
    ],
    tags: ["GH-axis", "GHRH", "approved"],
    claims: [
      {
        text: "FDA-approved to reduce visceral adipose tissue in HIV-associated lipodystrophy, based on two Phase 3 randomized trials.",
        tier: 1,
        source: {
          label: "FDA label – Egrifta SV, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022505s018lbl.pdf",
        },
      },
      {
        text: "Visceral fat increased during the extension in participants who switched from tesamorelin to placebo after 26 weeks.",
        tier: 1,
        source: {
          label: "FDA label – Egrifta SV, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022505s018lbl.pdf",
        },
      },
      {
        text: "In 61 people with HIV and fatty liver disease, tesamorelin lowered liver fat by 4.1 percentage points more than placebo over 12 months. The study did not establish an effect on liver scarring.",
        tier: 2,
        source: {
          label: "Stanley et al., 2019 (Lancet HIV)",
          href: "https://pubmed.ncbi.nlm.nih.gov/31611038/",
        },
      },
      {
        text: "In a 12-week placebo-controlled trial of 53 people with type 2 diabetes, tesamorelin did not significantly change insulin response or glucose control.",
        tier: 2,
        source: {
          label: "Clemmons et al., 2017 (PLoS One)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28617838/",
        },
      },
      {
        text: "In a six-month open-label trial of 73 people with HIV and cognitive impairment, tesamorelin did not improve cognitive performance over standard care.",
        tier: 2,
        source: {
          label: "Ellis et al., 2025 (J Infect Dis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39813152/",
        },
      },
      {
        text: "In a 20-week placebo-controlled trial of 152 older adults, some with mild cognitive impairment, tesamorelin improved a combined measure of thinking skills.",
        tier: 2,
        source: {
          label: "Baker et al., 2012 (Arch Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22869065/",
        },
      },
      {
        text: "In a 10-week placebo-controlled pilot trial of 22 adults, low-dose tesamorelin was not linked to significant changes in cognition, sleep, body composition or physical performance.",
        tier: 2,
        source: {
          label: "Stewart et al., 2026 (eNeurologicalSci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42382101/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA: added the Egrifta WR formulation (Mar 2025); indication unchanged." },
      { date: HEALTH_REVIEW, id: "egrifta-pregnancy", note: "Distinguished WR and SV. Added pituitary and pregnancy contraindications, interaction evidence, lactation limits and uncertainty about prolonged IGF-1 elevation and cardiovascular outcomes." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
    ],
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
    contraindications: [
      {
        text: "Diabetes.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – CJC-1295 in HIV with visceral obesity (NCT00267527)",
          href: "https://clinicaltrials.gov/study/NCT00267527",
        },
      },
      {
        text: "Use of growth hormone or another medicine that releases it.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – CJC-1295 in HIV with visceral obesity (NCT00267527)",
          href: "https://clinicaltrials.gov/study/NCT00267527",
        },
      },
    ],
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
        text: "The two trials of CJC-1295 with DAC lasted 28 and 49 days. After one exposure, GH rose for at least six days and IGF-1 for nine to eleven days. Investigators reported no serious adverse reactions in those studies. Neither trial included ipamorelin. They cannot establish combined safety or long-term effects on glucose regulation.",
        source: {
          label: "Teichman et al., 2006 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16352683/",
        },
      },
      {
        text: "FDA separately identified serious events associated with CJC-1295, including increased heart rate and widespread blood vessel dilation. The reports cannot establish how often these events occur or whether risk differs between DAC and DAC-free products.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A review found no established improvement in sexual function, strength or recovery in healthy men despite the hormone response. That conclusion does not settle outcomes in people with diagnosed hormone deficiencies.",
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
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section citing the human PK studies.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, note: "Distinguished DAC from DAC-free peptides, separated hormone changes from sexual outcomes and added FDA safety reports." },
      { date: HEALTH_REVIEW, id: "dac-trials", note: "Distinguished hormone response times from trial duration and clarified that neither DAC trial tested ipamorelin." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people excluded from a trial in HIV with visceral obesity, which ended early. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },
  {
    slug: "ipamorelin",
    name: "Ipamorelin",
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Ipamorelin showed no clear benefit for bowel recovery after surgery.",
    summary:
      "In a randomized trial after bowel resection, patients on ipamorelin did not tolerate a solid meal significantly sooner than those on placebo. A separate volunteer study measured a brief growth hormone (GH) response.",
    mechanism:
      "Ipamorelin activates the ghrelin receptor. In pigs it stimulated GH with less effect on ACTH and cortisol than GHRP-2 or GHRP-6. Human safety cannot be inferred from that comparison.",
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
        "Ipamorelin remains investigational in the US. FDA flags limited safety information for several injection routes.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "The trial enrolled 117 adults and included 114 in the safety analysis. IV treatment lasted up to seven days or until discharge. Adverse events occurred in 87.5% on ipamorelin and 94.8% on placebo. These totals include events regardless of cause.",
        source: {
          label: "Beck et al., 2014 (Int J Colorectal Dis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25331030/",
        },
      },
      {
        text: "FDA cites serious events including death during IV research on gastric motility. Its summary does not identify a trial number or establish that ipamorelin caused the death. Overall event rates cannot rule out serious harm.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A completed postoperative study lists 117 participants. The registry has no posted results.",
        source: {
          label: "ClinicalTrials.gov – NCT00672074",
          href: "https://clinicaltrials.gov/study/NCT00672074",
        },
      },
      {
        text: "A separate completed postoperative trial lists 320 participants. It also has no posted results. Neither registry establishes safety with repeated outpatient exposure.",
        source: {
          label: "ClinicalTrials.gov – NCT01280344",
          href: "https://clinicaltrials.gov/study/NCT01280344",
        },
      },
      {
        text: "The volunteer study measured GH after ipamorelin alone. It cannot establish the effects of combining it with CJC-1295 or predict sexual function, fertility, pregnancy outcomes or transfer into milk.",
        source: {
          label: "Gobburu et al., 1999 (Pharm Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/10496658/",
        },
      },
    ],
    contraindications: [
      {
        text: "Significant liver or kidney disease.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – NCT01280344",
          href: "https://clinicaltrials.gov/study/NCT01280344",
        },
      },
      {
        text: "An unstable medical condition.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – NCT00672074",
          href: "https://clinicaltrials.gov/study/NCT00672074",
        },
      },
      {
        text: "Significant abnormalities on a heart tracing (ECG) or laboratory tests.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – NCT00672074",
          href: "https://clinicaltrials.gov/study/NCT00672074",
        },
      },
    ],
    faqs: [
      {
        q: "Does ipamorelin spare other hormones in people?",
        a: "The selectivity comparison measured adrenal hormones in pigs. A GH pulse in human volunteers cannot confirm the same pattern in people.",
      },
      {
        q: "Has the combination with CJC-1295 been tested in these trials?",
        a: "No. The postoperative studies compared ipamorelin with placebo. Separate studies of CJC-1295 cannot quantify joint effects.",
      },
    ],
    openQuestions: [
      "How did serious events differ between treatment groups in the larger trial?",
      "What happens to glucose regulation during longer exposure?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      {
        text: "In pigs, ipamorelin stimulated GH without the ACTH and cortisol increases seen with GHRP-2 and GHRP-6.",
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
        text: "Did not significantly shorten time to first tolerated meal versus placebo in a Phase 2 trial of postoperative ileus after bowel resection (n=114).",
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
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added the human PK study and the Phase 2 ileus RCT as Tier 2 claims; added safety and FAQs.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, id: "postoperative-safety", note: "Added both postoperative registrations and separated overall event rates from FDA reports of serious events." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that two bowel surgery trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },

  // ── Repair / recovery ─────────────────────────────────────────────────────
  {
    slug: "bpc-157",
    name: "BPC-157",
    aka: ["Body Protection Compound-157"],
    class: "Synthetic pentadecapeptide (gastric-derived)",
    hook: "Small uncontrolled studies cannot establish whether BPC-157 speeds injury recovery.",
    summary:
      "A systematic review found three small human studies and rated the evidence very low certainty. Two examined knee pain or bladder symptoms. The third monitored short-term safety in two volunteers.",
    mechanism:
      "In animal work, BPC-157 appears to promote healing by encouraging new blood vessel growth and modulating growth factor and nitric oxide signaling at injury sites. The parent 'Body Protection Compound' protein is not well characterized in protein databases, so the peptide is best described as a synthetic fragment.",
    sequence: {
      residues: "GEPPPGKPADDAGLV",
      note: "A 15-residue synthetic peptide (note the three consecutive prolines). No UniProt entry exists for the isolated peptide, so the sequence is secondary-sourced – not letter-verified against a primary database.",
    },
    regulatory: {
      status: "research-only",
      detail:
        "BPC-157 remains investigational. A placebo-controlled hamstring injury trial is recruiting and has no posted results.",
      source: {
        label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
        href: "https://clinicaltrials.gov/study/NCT07437547",
      },
    },
    safety: [
      {
        text: "The review included retrospective reports on knee injections (16 people) and bladder treatment for interstitial cystitis (12), plus an IV pilot (2). Bladder symptoms do not measure sexual function. These studies cannot establish effects on fertility, pregnancy or breastfeeding.",
        source: {
          label: "Poolton et al., 2026 (systematic review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42885452/",
        },
      },
      {
        text: "Of 17 patients, 16 answered a follow-up call. Twelve received BPC-157 alone and four also received thymosin β4. The study had no untreated group. It cannot isolate the effect of each peptide or estimate interaction rates.",
        source: {
          label: "Lee and Padgett, 2021 (knee pain)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34324435/",
        },
      },
      {
        text: "The IV pilot monitored two people. Blood tests and vital signs over a short interval cannot exclude uncommon or delayed harm. The results cannot establish safety for joint or bladder treatment.",
        source: {
          label: "Safety of intravenous BPC-157 in humans (PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40131143/",
        },
      },
      {
        text: "The gummies study excluded people who were pregnant, breastfeeding or trying to conceive. It also excluded people with low blood pressure and people taking blood pressure medicine. Exclusion does not prove harm.",
        source: {
          label: "ClinicalTrials.gov – BPC-157 gummies (NCT07752381)",
          href: "https://clinicaltrials.gov/study/NCT07752381",
        },
      },
      {
        text: "FDA flags possible immune reactions and uncertainty about peptide impurities in compounded BPC-157.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy or breastfeeding.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
          href: "https://clinicaltrials.gov/study/NCT07437547",
        },
      },
      {
        text: "A bleeding disorder or treatment with blood thinners.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
          href: "https://clinicaltrials.gov/study/NCT07437547",
        },
      },
      {
        text: "Serious uncontrolled illness, such as severe heart, liver or kidney disease.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
          href: "https://clinicaltrials.gov/study/NCT07437547",
        },
      },
      {
        text: "Known hypersensitivity to an ingredient in the study product.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
          href: "https://clinicaltrials.gov/study/NCT07437547",
        },
      },
      {
        text: "A history of inflammatory or autoimmune disease, in a study of gummies.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – BPC-157 gummies (NCT07752381)",
          href: "https://clinicaltrials.gov/study/NCT07752381",
        },
      },
      {
        text: "A history of low blood pressure, or use of blood pressure medicine, in the same study.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – BPC-157 gummies (NCT07752381)",
          href: "https://clinicaltrials.gov/study/NCT07752381",
        },
      },
    ],
    faqs: [
      {
        q: "Does less pain mean an injury healed?",
        a: "The knee survey recorded reports of pain relief. It did not measure tendon strength or verify healing against a control group.",
      },
      {
        q: "What can the hamstring study tell us?",
        a: "The registry describes a planned comparison with placebo. No results appear in the record yet.",
      },
    ],
    openQuestions: [
      "How does recovery after a hamstring injury compare with placebo?",
      "How often do adverse events occur after follow-up ends?",
    ],
    tags: ["repair", "gut", "investigational"],
    claims: [
      {
        text: "In animal studies of muscle and tendon injury, BPC-157 improved measures of function, structure and biomechanics. The systematic review included 35 preclinical studies and one clinical study.",
        tier: 3,
        source: {
          label: "Vasireddi et al., 2025 (orthopedic systematic review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40756949/",
        },
      },
      {
        text: "In rats with induced stomach ulcers, BPC-157 reduced ulcer area and sped healing compared with controls.",
        tier: 3,
        source: {
          label: "Xue et al., 2004 (stomach ulcers in rats)",
          href: "https://pubmed.ncbi.nlm.nih.gov/15052688/",
        },
      },
      {
        // Weak: four tendons per group in each test, one time point, male rats only.
        text: "In rats with a repaired Achilles tendon, tendons treated with BPC-157 were not significantly stronger than controls. Total tissue scores did not differ significantly either. Adding TB-500 gave no further benefit. Each test used four tendons per group.",
        tier: 3,
        source: {
          label: "Biçer et al., 2026 · Achilles tendon repair in rats",
          href: "https://pubmed.ncbi.nlm.nih.gov/42542926/",
        },
      },
      {
        text: "The rotator cuff repair study has not started recruiting and has no posted results.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – rotator cuff repair",
          href: "https://clinicaltrials.gov/study/NCT07803250",
        },
      },
      {
        text: "The registered Phase 2 hamstring trial has no posted results.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – hamstring injury (NCT07437547)",
          href: "https://clinicaltrials.gov/study/NCT07437547",
        },
      },
      {
        // Open: registration is not a result. Record checked 2026-12-24.
        text: "A study of BPC-157 gummies in 40 active adults is listed as completed, with no posted results. It had no control group. It was registered nine months after it ended.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – BPC-157 gummies (NCT07752381)",
          href: "https://clinicaltrials.gov/study/NCT07752381",
        },
      },
      {
        text: "FDA has flagged potential safety risks with compounded BPC-157.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A review of medical records found 1,039 people with documented BPC-157 use. Among the 354 whose response was clear, 79% had improvement noted, almost always by self-report. The authors say this shows neither benefit nor safety.",
        tier: 4,
        source: {
          label: "Venkatakrishnan et al., 2026 (Biol Methods Protoc)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43122278/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG,
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered rotator-cuff Phase 1 trial. No new published human trial." },
      { date: HEALTH_REVIEW, id: "hamstring-registry", note: "Added knee and bladder reports, mixed exposure in the knee survey and the hamstring registry." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-24", note: "Replaced a mislabeled citation for animal healing. A systematic review now supports the muscle and tendon claim, and a rat study supports a separate stomach ulcer claim." },
      { date: "2026-12-24", note: "Added a rat tendon study that tested BPC-157 alone and with TB-500, and a completed gummies study with no posted results. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that two registered studies excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
    ],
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
    contraindications: [
      {
        text: "Pregnancy or breastfeeding.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "An acute coronary syndrome, stroke, mini-stroke or procedure to restore heart blood flow in the previous six months.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "Advanced heart failure, or a serious heart rhythm problem that recently needed hospital care.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "Severely reduced kidney function (eGFR below 30), or significant liver impairment.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "Active cancer that needed systemic treatment within the previous two years.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "Autoimmune disease that needs systemic immunosuppression, or long-term systemic corticosteroids.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
      {
        text: "Known hypersensitivity to peptide medicines or an ingredient in the study product.",
        basis: "trial-exclusion",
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
        // Weak: four tendons per group in each test. The paper reports no sequence
        // for its TB-500, so this may not describe the Ac-LKKTETQ fragment.
        text: "In rats with a repaired Achilles tendon, tendons treated with material called TB-500 were stronger than controls. Adding BPC-157 gave no further benefit. The paper gives no sequence for the material, so its identity is uncertain.",
        tier: 3,
        source: {
          label: "Biçer et al., 2026 · Achilles tendon repair in rats",
          href: "https://pubmed.ncbi.nlm.nih.gov/42542926/",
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
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Cited the no-human-trial claim to the 2012 thymosin β4 review, whose trial list covers only the full protein.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the first registered trial of the fragment (NCT07487363, no results). Removed a sequence-identity statement from the evidence claims (it stays under Sequence), so the evidence badge reflects the preclinical record." },
      { date: C1A_REVIEW, id: "fragment-evidence", note: "Removed two citations to an unrelated fungal identification paper. Separated the acetylated fragment from its metabolites and the full protein." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-24", note: "Added a rat tendon study of material called TB-500, alone and with BPC-157. The paper does not identify the molecule by sequence. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },
  {
    slug: "ghk-cu",
    name: "GHK-Cu",
    aka: ["Copper tripeptide-1"],
    class: "Copper-binding tripeptide",
    hook: "After laser resurfacing, wrinkle scores showed no advantage with GHK-Cu.",
    summary:
      "After laser resurfacing, people using GHK-Cu were more satisfied, but objective skin scores did not differ significantly. In older trials, a cream did not beat placebo on leg ulcers, while a gel improved closure of diabetic foot ulcers. GHK-Cu is a copper-binding tripeptide.",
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
    contraindications: [
      {
        text: "Pregnancy or breastfeeding.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
      {
        text: "Allergy or sensitivity to copper, peptides or an ingredient in the gel.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
      {
        text: "A history of abnormal wound healing or raised scars.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
      {
        text: "Diabetes, peripheral vascular disease, immunodeficiency or another condition that may impair wound healing.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
        },
      },
      {
        text: "Recent use of systemic corticosteroids, immunosuppressants or cytotoxic medicines.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – topical GHK-Cu wound study (NCT07437586)",
          href: "https://clinicaltrials.gov/study/NCT07437586",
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
      {
        text: "In 86 people with venous leg ulcers, a tripeptide copper cream did not shrink ulcers more than placebo.",
        tier: 2,
        source: {
          label: "Bishop et al., 1992 (J Vasc Surg)",
          href: "https://pubmed.ncbi.nlm.nih.gov/1495150/",
        },
      },
      // Weak: sample size not in the abstract.
      {
        text: "In a randomized trial in people with diabetic foot ulcers, median ulcer closure was 98.5% with a GHK-Cu gel versus 60.8% with the gel alone. The abstract does not say how many people took part.",
        tier: 2,
        source: {
          label: "Mulder et al., 1994 (Wound Repair Regen)",
          href: "https://pubmed.ncbi.nlm.nih.gov/17147644/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: C1A_REVIEW, id: "skin-density", note: "Removed a skin density claim tied to a moisturizer registry that did not identify GHK-Cu. Separated measured outcomes from satisfaction after laser resurfacing." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that a trial of a skin gel excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
      { date: "2026-12-26", note: "Updated the summary to cover studies already in the evidence record. No claim, tier or figure changed." },
    ],
  },
  {
    slug: "kpv",
    name: "KPV",
    aka: ["α-MSH (11-13)"],
    class: "Anti-inflammatory tripeptide",
    hook: "KPV reduced intestinal inflammation in mouse models of colitis.",
    summary:
      "Researchers found less intestinal inflammation in mice given KPV. They also studied human cells in culture. These experiments cannot establish symptom relief in people with colitis.",
    mechanism:
      "KPV consists of the last three amino acids of alpha-melanocyte-stimulating hormone (α-MSH). In cultured intestinal and immune cells, the PepT1 transporter carried KPV into cells, where inflammatory signaling decreased.",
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
        "FDA’s compounding review identified no human exposure data for drug products containing KPV by any route.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "FDA could not determine whether KPV products cause harm in people. A December 21, 2026 search of PubMed records and ClinicalTrials.gov found no clinical trial of KPV itself for colitis.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "The mouse studies cannot estimate adverse-event rates or long-term gastrointestinal safety in people. PepT1 uptake in cultured cells does not establish a drug interaction in patients.",
        source: {
          label: "Dalmasso et al., 2008 (Gastroenterology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18061177/",
        },
      },
      {
        text: "KPV is a fragment of α-MSH. The parent hormone’s effects cannot predict changes in pigmentation or sexual desire with KPV. Human fertility, pregnancy outcomes and transfer into breast milk remain unresolved.",
        source: {
          label: "Brzoska et al., 2008 (Endocr Rev)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18612139/",
        },
      },
      {
        text: "A randomized trial in people with ulcerative colitis tested a different tripeptide, K(D)PT. Its adverse events cannot establish the safety of KPV.",
        source: {
          label: "Kucharzik et al., 2017 (ulcerative colitis trial)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28092306/",
        },
      },
    ],
    contraindications: [
      {
        text: "Who should not use KPV. We found no product label or registered trial of KPV that says.",
        basis: "unresolved",
        source: "[CITATION NEEDED: a product label or trial record that says who should not use KPV]",
      },
    ],
    faqs: [
      {
        q: "Does KPV act through the same receptors as α-MSH?",
        a: "Mouse studies suggest KPV can reduce inflammation without the usual melanocortin receptor response. Whether that mechanism matters in patients remains unclear.",
      },
      {
        q: "What counts as human exposure?",
        a: "A study can use human cells without giving anyone the peptide. A trial of a related tripeptide also leaves the effects of KPV itself unresolved.",
      },
    ],
    openQuestions: [
      "How does the delivery formulation affect the amount of KPV that reaches the intestine?",
      "What happens to symptoms and adverse events during longer follow-up in people with colitis?",
    ],
    tags: ["anti-inflammatory", "gut", "investigational"],
    claims: [
      {
        text: "KPV reduced inflammation in two mouse models of colitis. In cultured cells, KPV reduced activation of NF-κB, a regulator of inflammation.",
        tier: 3,
        source: {
          label: "Dalmasso et al., 2008 (Gastroenterology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18061177/",
        },
      },
      {
        text: "Mouse experiments suggest KPV can reduce inflammation independently of melanocortin receptors.",
        tier: 3,
        source: {
          label: "Getting et al., 2003 (α-MSH fragments)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12750433/",
        },
      },
      {
        text: "A separate mouse study compared two nanoparticle formulations carrying KPV in a hydrogel. The formulation influenced the results.",
        tier: 3,
        source: {
          label: "Xiao et al., 2017 (nanoparticle delivery in mice)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28143741/",
        },
      },
    ],
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the no-human-trials claim to the Endocrine Reviews overview.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: C3B_REVIEW, id: "product-identity", note: "Replaced a blanket claim about human research with a dated search and FDA’s product-specific finding. Distinguished KPV from K(D)PT and nanoparticle formulations." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no record we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },

  // ── Mitochondrial / longevity ─────────────────────────────────────────────
  {
    slug: "mots-c",
    name: "MOTS-c",
    class: "Mitochondrial-derived peptide",
    hook: "A trial of injected MOTS-c is recruiting adults with prediabetes.",
    summary:
      "Exercise raised levels of the body’s own MOTS-c in a small human study. Researchers also gave MOTS-c to mice and measured physical performance. A separate trial of injections in people has no posted results.",
    mechanism:
      "Mitochondrial DNA encodes MOTS-c. In cell experiments, MOTS-c activated AMPK, an enzyme involved in energy use. Researchers also measured insulin resistance in mice. The clinical trial tests whether insulin sensitivity changes in people.",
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
        "MOTS-c remains investigational. The phase 2a MOTS-MET trial lists a target of 120 adults with prediabetes and overweight or obesity.",
      source: {
        label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
        href: "https://clinicaltrials.gov/study/NCT07505745",
      },
    },
    safety: [
      {
        text: "The protocol compares subcutaneous MOTS-c with placebo. It specifies insulin sensitivity at 12 weeks and new or worsening adverse events through 16 weeks. These are planned assessments. Even complete follow-up over this interval would leave long-term safety uncertain.",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "The trial excludes people who used glucose-lowering medicines in the preceding three months, including metformin, GLP-1 receptor agonists and SGLT2 inhibitors. This limits what the trial can tell us about combining them with MOTS-c. The exclusion does not demonstrate an interaction.",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "The trial excludes pregnancy, breastfeeding and planned pregnancy. It requires contraception for participants who could become pregnant. These precautions do not establish fetal risk, transfer into milk or effects on fertility.",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "FDA identified no human exposure data for MOTS-c drug products in its compounding review. It flagged possible immune reactions on some routes and uncertainty about peptide purity and identity. The trial registration provides no event rates.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "The exercise study measured MOTS-c levels in ten healthy young men. It cannot establish effects on sexual function or fertility. Two authors disclosed that they consulted for and held shares in CohBar.",
        source: {
          label: "Reynolds et al., 2021 (Nat Commun)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy, breastfeeding or plans to become pregnant.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "Known hypersensitivity to peptide medicines or an ingredient in the study product.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "A recent heart attack, stroke or other significant cardiovascular disease, or uncontrolled high blood pressure.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "Reduced kidney function or significant liver disease.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "Active cancer that needs treatment, except treated non-melanoma skin cancer.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
    ],
    faqs: [
      {
        q: "Can MOTS-c reproduce the effects of exercise in people?",
        a: "In the human study, exercise came first and researchers measured the body’s response. Testing whether injections improve endurance requires a separate comparison.",
      },
      {
        q: "Did the earlier CB4211 study test the same molecule?",
        a: "CB4211 is a modified analog. Its trial cannot establish safety or effectiveness for the unmodified MOTS-c sequence.",
      },
    ],
    openQuestions: [
      "How do adverse events compare between the MOTS-c and placebo groups through week 16?",
      "How long do changes in insulin sensitivity persist after treatment ends?",
    ],
    tags: ["metabolic", "longevity", "investigational"],
    claims: [
      {
        text: "The randomized MOTS-MET trial is recruiting. ClinicalTrials.gov lists no posted results for the comparison with placebo.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – MOTS-c Phase 2a (NCT07505745)",
          href: "https://clinicaltrials.gov/study/NCT07505745",
        },
      },
      {
        text: "MOTS-c prevented insulin resistance and diet-induced obesity in mouse experiments.",
        tier: 3,
        source: {
          label: "Lee et al., 2015 (Cell Metabolism)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25738459/",
        },
      },
      {
        text: "Researchers measured circulating MOTS-c in ten lean adults and ten adults with obesity. Higher levels correlated with greater insulin resistance in the lean group. The study did not test treatment.",
        tier: 2,
        source: {
          label: "Cataldo et al., 2018 (J Investig Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29593067/",
        },
      },
      {
        text: "Intermittent treatment improved physical performance in older mice. In a separate experiment, exercise raised endogenous MOTS-c in human muscle and blood.",
        tier: 3,
        source: {
          label: "Reynolds et al., 2021 (Nat Commun)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33473109/",
        },
      },
      {
        text: "A review distinguished the completed trial of an engineered analog from the ongoing study of the unmodified peptide.",
        tier: 4,
        source: {
          label: "Gallacher et al., 2026 (MOTS-c review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/43087953/",
        },
      },
      {
        text: "The completed phase 1 trial studied CB4211 in healthy volunteers and people with fatty liver disease.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – CB4211 (NCT03998514)",
          href: "https://clinicaltrials.gov/study/NCT03998514",
        },
      },
    ],
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety and FAQs; added the 2021 healthspan study.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered Phase 2a trial (NCT07505745, no results)." },
      { date: C3B_REVIEW, id: "mots-met", note: "Checked MOTS-MET recruitment, medication exclusions and separate assessment windows. Distinguished endogenous levels and analog exposure from the trial of injected MOTS-c." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that the Phase 2a trial excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },
  {
    slug: "epithalon",
    name: "Epithalon",
    aka: ["Epitalon", "AEDG"],
    class: "Pineal tetrapeptide",
    hook: "Longer telomeres in cultured cells leave human lifespan uncertain.",
    summary:
      "Epithalon lengthened telomeres in cultured human cells. An older clinical study examined vision in people with retinal disease. Frequently cited survival studies followed people who received a different pineal preparation.",
    mechanism:
      "Epithalon, also called Epitalon or AEDG, is a synthetic peptide of four amino acids. Researchers reported that it activated telomerase, an enzyme that maintains the ends of chromosomes, in cultured fibroblasts. Epithalamin is a mixture of peptides extracted from the pineal gland.",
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
        "FDA’s compounding review lists Epitalon and describes a gap in safety information for the proposed route of administration.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "FDA flagged a possible immune response to compounded Epitalon on some routes because peptides can clump together or contain impurities. The review gives no event rate and cannot establish safety across routes.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A report on 266 older adults described six to eight years of observation. Participants received Epithalamin, Thymalin or both, or served as controls. These groups cannot establish how synthetic Epithalon interacts with medicines or other peptides.",
        source: {
          label: "Khavinson and Morozov, 2003 (pineal and thymus preparations)",
          href: "https://pubmed.ncbi.nlm.nih.gov/14523363/",
        },
      },
      {
        text: "A 15-year follow-up report compared 39 heart patients who received Epithalamin alongside usual care with 40 who received usual care alone. The treatment period lasted three years. Follow-up duration cannot establish how reliably researchers detected cancer or how synthetic Epithalon affects risk.",
        source: {
          label: "Korkushko et al., 2011 (Epithalamin follow-up)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22451889/",
        },
      },
      {
        text: "Researchers reported fewer and smaller mammary tumors in genetically modified mice. Neither that observation nor telomerase activation in cultured cells establishes an increase or decrease in human cancer risk.",
        source: {
          label: "Anisimov et al., 2002 (mammary tumors in mice)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12209581/",
        },
      },
      {
        text: "Researchers studied mouse egg cells in culture after ovulation. These findings cannot establish longer reproductive life, improved fertility or effects on sexual function in people.",
        source: {
          label: "Yue et al., 2022 (mouse egg cells)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35413689/",
        },
      },
      {
        text: "In pregnant rabbits, researchers detected a fluorescently labeled form of Epithalon in fetal organs. This finding cannot determine human fetal exposure, pregnancy safety or transfer into breast milk.",
        source: {
          label: "Lapina et al., 2005 (rabbit placental study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16224563/",
        },
      },
    ],
    contraindications: [
      {
        text: "Who should not use epithalon. We found no product label or registered trial of epithalon that says.",
        basis: "unresolved",
        source: "[CITATION NEEDED: a product label or trial record that says who should not use epithalon]",
      },
    ],
    faqs: [
      {
        q: "Did the long-term studies test synthetic Epithalon?",
        a: "The older survival reports cited here studied Epithalamin, sometimes with Thymalin. The names sound similar, but a pineal extract and a defined tetrapeptide differ in composition.",
      },
      {
        q: "Has anyone studied Epithalon in people?",
        a: "Yes. Researchers reported changes in vision in people with retinitis pigmentosa. The study did not assess lifespan, and its abstract gives too little information to judge long-term safety.",
      },
    ],
    openQuestions: [
      "How do cancer rates compare when researchers track diagnoses systematically in people who receive synthetic Epithalon and controls?",
      "Which reported retinal outcomes can independent groups reproduce?",
    ],
    tags: ["longevity", "frontier", "investigational"],
    claims: [
      {
        text: "Epithalon increased telomerase activity and lengthened telomeres in cultured human fibroblasts.",
        tier: 3,
        source: {
          label: "Khavinson et al., 2003 (Bull Exp Biol Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12937682/",
        },
      },
      {
        text: "A study of retinitis pigmentosa reported improvement in patients treated with synthetic Epitalon. The abstract does not specify how researchers assigned treatment or defined improvement.",
        tier: 2,
        source: {
          label: "Khavinson et al., 2002 (retinal disease)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12195242/",
        },
      },
      {
        text: "A review distinguished synthetic Epitalon from Epithalamin and found insufficient evidence for long-term safety or a clinical longevity benefit.",
        tier: 4,
        source: {
          label: "Jain et al., 2026 (Epitalon and Epithalamin review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42884164/",
        },
      },
    ],
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the longevity claim to the originating group's review.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: C3B_REVIEW, id: "extract-follow-up", note: "Separated the synthetic peptide from pineal extract cohorts. Added the retinal report, animal reproductive findings and limits of cancer follow-up." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no record we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
    ],
  },

  // ── Neuro / cognition ─────────────────────────────────────────────────────
  {
    slug: "selank",
    name: "Selank",
    class: "Tuftsin-derived heptapeptide",
    hook: "A small study found similar anxiety relief with Selank and medazepam.",
    summary:
      "Researchers compared 30 people receiving Selank with 32 receiving medazepam for generalized anxiety disorder or neurasthenia. They reported similar changes in anxiety. This comparison cannot establish equivalent safety.",
    mechanism:
      "Selank extends the four amino acids of tuftsin with a Pro-Gly-Pro tail. Laboratory work suggests it can alter how GABA receptors respond. The clinical study measured symptoms and enkephalin activity.",
    sequence: {
      residues: "TKPRPGP",
      note: "Tuftsin (TKPR) plus a stabilizing Pro-Gly-Pro tail. Widely reported but secondary-sourced.",
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "Russian product instructions describe nonprescription nasal drops for anxiety and related symptoms. This information applies to the nasal product sold in Russia.",
      source: {
        label: "Russian product instructions – Selank nasal drops",
        href: "https://selank.ru/o-selanke/instruktsiya/",
      },
    },
    safety: [
      {
        text: "The instructions list unpleasant taste and possible allergic reactions. They contraindicate use during pregnancy and breastfeeding because safety and efficacy studies are lacking.",
        source: {
          label: "Russian product instructions – Selank nasal drops",
          href: "https://selank.ru/o-selanke/instruktsiya/",
        },
      },
      {
        text: "The study used symptom scales and blood tests. The abstract does not describe a dedicated sedation assessment or follow-up after stopping to detect withdrawal or dependence. Lower anxiety scores cannot establish changes in sexual desire, sexual function or fertility.",
        source: {
          label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
        },
      },
      {
        text: "The product instructions state that Selank does not cause dependence or habituation. The short clinical report does not independently establish that claim.",
        source: {
          label: "Russian product instructions – Selank nasal drops",
          href: "https://selank.ru/o-selanke/instruktsiya/",
        },
      },
      {
        text: "Laboratory findings raise a question about interactions with drugs that act on GABA receptors. They cannot predict sedation or other effects in people.",
        source: {
          label: "Vyunova et al., 2018 (Protein Pept Lett)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30255741/",
        },
      },
      {
        text: "Researchers tested Selank with diazepam in rats under stress. The study cannot quantify the risk of combining them in people.",
        source: {
          label: "Kasian et al., 2017 (animal study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28280289/",
        },
      },
      {
        text: "FDA flags possible immune reactions to compounded Selank acetate on some routes due to aggregates or impurities. The review does not quantify risk for the Russian nasal drops.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    contraindications: [
      {
        text: "Hypersensitivity to Selank or another ingredient in the nasal drops.",
        basis: "label",
        source: {
          label: "Russian product instructions – Selank nasal drops (RLS reprint, 2025)",
          href: "https://www.rlsnet.ru/drugs/selank-36612",
        },
      },
      {
        text: "Pregnancy or breastfeeding. The instructions say no clinical studies were done.",
        basis: "label",
        source: {
          label: "Russian product instructions – Selank nasal drops (RLS reprint, 2025)",
          href: "https://www.rlsnet.ru/drugs/selank-36612",
        },
      },
      {
        text: "Age under 18. The instructions say no clinical studies were done.",
        basis: "label",
        source: {
          label: "Russian product instructions – Selank nasal drops (RLS reprint, 2025)",
          href: "https://www.rlsnet.ru/drugs/selank-36612",
        },
      },
    ],
    faqs: [
      {
        q: "Does Selank avoid sedation?",
        a: "The report describes anxiety symptoms and fatigue. It does not provide comparative rates of drowsiness or establish how alert people remain.",
      },
      {
        q: "Does the study show what happens after stopping?",
        a: "The abstract gives no duration of observation after treatment or systematic assessment of withdrawal symptoms.",
      },
    ],
    openQuestions: [
      "How often do people experience drowsiness during treatment?",
      "What symptoms occur after people stop Selank?",
    ],
    tags: ["neuro", "anxiolytic", "frontier", "approved-abroad"],
    claims: [
      {
        text: "A study of 62 patients reported similar anxiety relief with Selank and medazepam.",
        tier: 4,
        source: {
          label: "Zozulia et al., 2008 (Selank in GAD, PubMed)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18454096/",
        },
      },
      {
        text: "Russian instructions classify Selank nasal drops as a nonprescription medicine.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Russian product instructions – Selank nasal drops",
          href: "https://selank.ru/o-selanke/instruktsiya/",
        },
      },
      {
        text: "In a Russian study of anxiety disorders, 40 people who took Selank with the tranquilizer phenazepam had fewer side effects than 30 who took phenazepam alone. The abstract mentions no placebo group.",
        tier: 4,
        source: {
          label: "Medvedev et al., 2015 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26356395/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG,
      { date: "2026-10-01", note: "Added safety section." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register). The Russian registration was not re-verified: the Russian state register was unreachable from our checks." },
      { date: HEALTH_REVIEW, id: "nasal-product", note: "Corrected prescription status using nasal product instructions. Qualified sedation, withdrawal and interaction claims." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the contraindications in the Russian instructions, from a reprint revised in July 2025. The manufacturer’s page could not be opened from our checks. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
    ],
  },
  {
    slug: "semax",
    name: "Semax",
    class: "ACTH (4-10) analog",
    hook: "A stroke study linked higher BDNF levels with better daily function.",
    summary:
      "A study of 110 people after ischemic stroke compared earlier and later rehabilitation with and without Semax. People receiving Semax had higher blood levels of brain-derived neurotrophic factor (BDNF). The association with recovery cannot establish that BDNF caused the improvement.",
    mechanism:
      "Semax combines an ACTH fragment with a Pro-Gly-Pro tail. Researchers studied BDNF and its receptor TrkB in rat brain tissue. Those results cannot establish how recovery occurs in people.",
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
        "Russian instructions for Semax 1% nasal drops describe their use alongside other care in acute moderate or severe ischemic stroke. This indication is distinct from the later rehabilitation study.",
      source: {
        label: "Russian product instructions – Semax 1% nasal drops",
        href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
      },
    },
    safety: [
      {
        text: "The instructions list pregnancy, breastfeeding, age under 18, hypersensitivity, acute psychiatric disorders, anxiety disorders and a history of seizures as contraindications. They cite a lack of clinical studies in pregnancy and lactation. Prolonged use may irritate the nose.",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "The instructions discourage combining Semax with nasal medicines that constrict local blood vessels.",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Rehabilitation began about 89 or 214 days after stroke. These figures describe when rehabilitation began. The abstract gives no follow-up duration after treatment. The study used two ten-day courses separated by 20 days. The abstract gives no systematic account of delayed harm or interactions with antiplatelet or anticoagulant medicines.",
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
      {
        text: "Researchers measured BDNF, motor performance and daily function on the Barthel Index. None measures sexual function, fertility or transfer into breast milk.",
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
      {
        text: "FDA identifies possible immune reactions to compounded Semax on some routes because of aggregation or peptide impurities. Limited safety reports cannot establish how often serious events occur.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Breastfeeding.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Age under 18.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Hypersensitivity to any ingredient in the product.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Acute psychiatric disorders.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "Anxiety disorders.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "A history of seizures.",
        basis: "label",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "What did the rehabilitation study show?",
        a: "Higher BDNF levels correlated with better Barthel scores. Rehabilitation timing also mattered. The study abstract does not establish randomized allocation or isolate the effect of other stroke treatments.",
      },
      {
        q: "Does a change in BDNF establish a memory benefit?",
        a: "No. The study assessed movement and daily activities after stroke. It cannot establish cognitive benefits in healthy people.",
      },
    ],
    openQuestions: [
      "How does recovery compare when rehabilitation starts at the same time in both groups?",
      "What adverse events occur after treatment ends?",
    ],
    tags: ["neuro", "nootropic", "frontier", "approved-abroad"],
    claims: [
      {
        text: "Semax changed BDNF and TrkB expression in the rat hippocampus.",
        tier: 3,
        source: {
          label: "Dolotov et al., 2006 (Neuroscience)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16996037/",
        },
      },
      {
        text: "In a study of 110 people after ischemic stroke, higher plasma BDNF correlated with better Barthel Index scores. Rehabilitation timing influenced the association.",
        tier: 4,
        source: {
          label: "Gusev et al., 2018 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29798983/",
        },
      },
      {
        text: "Russian instructions describe Semax 1% as an adjunct to acute ischemic stroke care.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Russian product instructions – Semax 1% nasal drops",
          href: "https://semax.ru/upload/iblock/fcd/fcd41345266f1ee84ac10364c17c904e.pdf",
        },
      },
      {
        text: "In a 1997 study, 30 people with acute ischemic stroke received Semax and 80 similar patients had usual care. Researchers reported faster neurological recovery with Semax. The abstract mentions no random assignment or placebo.",
        tier: 4,
        source: {
          label: "Gusev et al., 1997 (Zh Nevrol Psikhiatr)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11517472/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG,
      {
        date: "2026-10-01",
        note: "Added safety section; cited the Russian stroke data.",
      },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register). The Russian registration was not re-verified: the Russian state register was unreachable from our checks." },
      { date: HEALTH_REVIEW, id: "nasal-restrictions", note: "Replaced historical safety reassurance with formulation-specific restrictions and the outcomes of the rehabilitation study." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the contraindications in the Russian 1% instructions separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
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
    contraindications: [
      {
        text: "Pregnancy or breastfeeding.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "An organ or bone marrow transplant.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "An autoimmune disease in its acute phase, or glomerulonephritis, a kidney inflammation.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "Blood cancer.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "Radiotherapy, chemotherapy, immunosuppressive drugs or continuous steroid treatment above a set level in the previous 30 days.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        },
      },
      {
        text: "Allergy or intolerance to thymosin alpha-1.",
        basis: "trial-exclusion",
        source: {
          label: "Wu et al., 2025 (BMJ, corrected TESTS trial)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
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
      {
        text: "In a double-blind trial of 508 people with predicted severe necrotizing pancreatitis, infected necrosis developed in 15.7% with thymosin alpha-1 versus 18.1% with placebo. The difference was not statistically significant.",
        tier: 2,
        source: {
          label: "Ke et al., 2022 (Intensive Care Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35713670/",
        },
      },
      {
        text: "In a phase 3 placebo-controlled trial of 97 people with chronic hepatitis B, 14% had a complete response with thymosin alpha-1 versus 4% with placebo. The difference was not statistically significant (P = 0.084).",
        tier: 1,
        source: {
          label: "Mutchnick et al., 1999 (J Viral Hepat)",
          href: "https://pubmed.ncbi.nlm.nih.gov/10607256/",
        },
      },
      {
        text: "In 488 people with metastatic melanoma, median survival was 9.4 months with thymosin alpha-1 plus other treatment versus 6.6 months in the control group. The difference was not statistically significant (P = 0.08).",
        tier: 2,
        source: {
          label: "Maio et al., 2010 (J Clin Oncol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/20194853/",
        },
      },
      // Weak: open-label, and the result depended on the analysis.
      {
        text: "In an open-label trial of 120 people with liver failure from hepatitis B, 75.0% were alive without a transplant at 90 days with thymosin alpha-1 versus 53.4% with standard care. A second survival analysis found no significant difference.",
        tier: 2,
        source: {
          label: "Chen et al., 2022 (Hepatol Int)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35616850/",
        },
      },
      // Weak: labeled phase 3, but with eight deaths.
      {
        text: "In a placebo-controlled trial of 105 people with COVID-19, researchers reported a lower death rate with thymosin alpha-1. Eight people died in total, too few to settle the question.",
        tier: 2,
        source: {
          label: "Shetty et al., 2022 (Indian J Crit Care Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36042753/",
        },
      },
      {
        text: "In 552 people whose hepatitis C had not responded to earlier treatment, adding thymosin alpha-1 cleared the virus in 12.7% versus 10.5% with placebo. The difference was not statistically significant.",
        tier: 2,
        source: {
          label: "Ciancio et al., 2012 (J Viral Hepat)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22233415/",
        },
      },
      {
        text: "In a placebo-controlled trial of 98 people with chronic hepatitis B, adding thymosin alpha-1 to interferon did not significantly improve the main viral marker (P = 0.067).",
        tier: 2,
        source: {
          label: "Lim et al., 2006 (Antivir Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16640105/",
        },
      },
      {
        text: "In an open-label trial of 49 people in the hospital with COVID-19, recovery did not differ significantly between thymosin alpha-1 and standard care.",
        tier: 2,
        source: {
          label: "Shehadeh et al., 2023 (J Infect Dis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36056913/",
        },
      },
      // Weak: matched controls, not randomized.
      {
        text: "In 69 people having chemoradiation for lung cancer, moderate or worse lung inflammation occurred in 36.2% with thymosin alpha-1 versus 53.6% of matched patients. The groups were not randomized.",
        tier: 2,
        source: {
          label: "Liu et al., 2022 (radiation pneumonitis)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35870709/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA); no centralized EU authorization (EMA register). Approvals in other countries were not individually re-verified." },
      { date: C1A_REVIEW, id: "tests-analysis", note: "Revised the ETASS survival claim and added the corrected TESTS trial. The phase 3 evidence grade describes the trial design, not a demonstrated benefit." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record, including trials that found no benefit." },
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
        text: "Vyleesi can slow stomach emptying. The label advises avoiding it with oral drugs that need a minimum concentration to work, such as some antibiotics. A delay can also matter when rapid pain relief is important, as with oral indomethacin. The label advises against combining Vyleesi with oral naltrexone for alcohol or opioid dependence because reduced naltrexone exposure can compromise treatment.",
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
        text: "Across two 24-week RECONNECT trials, researchers randomized 1,267 premenopausal women with HSDD. Study withdrawal for any reason reached 41.9% with bremelanotide versus 16.0% with placebo in the first trial and 43.8% versus 28.4% in the second.",
        source: {
          label: "Kingsberg et al., 2019 (RECONNECT trials)",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6819021/",
        },
      },
      {
        text: "Only women who finished the trials without a serious adverse event could join the 52-week open-label extension. Of 856 eligible women, 684 enrolled and 272 completed it. Everyone received bremelanotide. Adverse events and withdrawal of consent were common reasons for leaving.",
        source: {
          label: "Simon et al., 2019 (RECONNECT extension)",
          href: "https://pubmed.ncbi.nlm.nih.gov/31599847/",
        },
      },
      {
        text: "One participant developed acute hepatitis during an uncontrolled extension. Investigators could not rule out a role for Vyleesi. A single case cannot establish causation.",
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
      {
        text: "In earlier studies, more than one third of participants developed patches of darker skin after up to 16 days in a row of use. The approved use is occasional.",
        source: {
          label: "Clayton et al., 2022 (43-study safety review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35147466/",
        },
      },
      {
        text: "In 24 healthy adults, one intranasal dose taken with alcohol caused no significant drop in blood pressure. The study cannot establish the safety of repeated or heavier drinking.",
        source: {
          label: "Clayton et al., 2017 (alcohol interaction)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28189361/",
        },
      },
      {
        text: "A journal retracted a 2008 trial in women with arousal disorder because its results could not be verified. The author did not supply the original data.",
        source: {
          label: "Retracted: Safarinejad, 2008 (J Sex Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18179455/",
        },
      },
      {
        text: "In 2023, a journal issued an expression of concern about a 2008 trial by the same author in 342 men with erectile dysfunction. We do not count either trial as evidence of benefit.",
        source: {
          label: "Expression of concern, 2023 (J Urol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36626345/",
        },
      },
    ],
    contraindications: [
      {
        text: "Uncontrolled high blood pressure.",
        basis: "label",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
        },
      },
      {
        text: "Known cardiovascular disease.",
        basis: "label",
        source: {
          label: "FDA label – Vyleesi (October 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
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
        q: "Did improvements last beyond 24 weeks?",
        a: "Women in the 52-week extension reported higher desire and less distress than at baseline. Only 272 of 684 entrants finished. Without a continuing placebo group, the study cannot tell how much of the change came from treatment.",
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
      "How would distress and adverse effects compare with placebo over a full year, including among women who stop early?",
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
      {
        text: "In a 12-week dose-finding trial with results for 327 women, the two higher doses added 0.7 satisfying sexual events a month versus 0.2 with placebo. The later phase 3 trials did not confirm that difference.",
        tier: 2,
        source: {
          label: "Clayton et al., 2016 (Womens Health)",
          href: "https://pubmed.ncbi.nlm.nih.gov/27181790/",
        },
      },
      {
        text: "A 2021 reanalysis of FDA data on the phase 3 trials found similar benefits to the published report. It said that report left out 73% of the outcomes listed in the trial protocols. The reanalysis was itself corrected later.",
        tier: 2,
        source: {
          label: "Spielmans, 2021 (J Sex Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33678061/",
        },
      },
      {
        text: "In a small trial of women with obesity, injections three times a day for 15 days led to 1.3 kg more weight loss than placebo. That schedule differs from the approved as-needed use.",
        tier: 2,
        source: {
          label: "Spana et al., 2022 (Diabetes Obes Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/35170192/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG, { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA; no change to the indication." },
      { date: HEALTH_REVIEW, id: "reconnect-endpoints", note: "Updated to the October 2026 label. Clarified the indication, unknown mechanism, RECONNECT endpoints, adverse reactions, pregnancy and lactation data. Added extension eligibility, withdrawals, hepatitis and oral medicine precautions." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added missing human studies, and notices about two trials: one retracted, one under an expression of concern." },
    ],
  },
  {
    slug: "melanotan-ii",
    name: "Melanotan II",
    aka: ["MT-II"],
    class: "Melanocortin receptor agonist",
    hook: "Small studies recorded erections and case reports describe serious harm.",
    summary:
      "A three-man pigmentation pilot recorded spontaneous erections. Two crossover studies measured erections in ten men each with erectile dysfunction. None of these studies establishes long-term benefit or safety.",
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
        "Melanotan II remains investigational. A study with narrowband UVB phototherapy for vitiligo is recruiting and has no posted results.",
      source: {
        label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
        href: "https://clinicaltrials.gov/study/NCT07437560",
      },
    },
    safety: [
      {
        text: "A case report describes priapism after a melanotan II overdose. A prolonged, painful erection is a medical emergency.",
        source: {
          label: "Devlin et al., 2013 (priapism case report)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23537392/",
        },
      },
      {
        text: "In another report after a melanotan injection, erectile function had not returned at four weeks. The report cannot predict eventual recovery or how often this happens.",
        source: {
          label: "Dreyer et al., 2019 (ischemic priapism)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30796078/",
        },
      },
      {
        text: "A separate case involved rhabdomyolysis (muscle breakdown) and kidney dysfunction after injection.",
        source: {
          label: "Nelson et al., 2012 (MT-II toxicity)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23121206/",
        },
      },
      {
        text: "Doctors diagnosed melanoma in a woman who used melanotan II and sunbeds. UV exposure complicates attribution. A case report cannot establish that melanotan II caused the melanoma or estimate its frequency.",
        source: {
          label: "Hjuler and Lorentzen, 2014 (melanoma case report)",
          href: "https://pubmed.ncbi.nlm.nih.gov/24355990/",
        },
      },
      {
        text: "Participants reported severe nausea after four of 19 active injections in the crossover study. Short-term responses cannot establish safety with erectile dysfunction medicines or effects on fertility.",
        source: {
          label: "Wessells et al., 2000 (crossover study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11018622/",
        },
      },
      {
        text: "The vitiligo trial excludes pregnancy and breastfeeding. Registration alone cannot establish the safety of combining melanotan II with phototherapy or resolve reproductive risks.",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "A case report describes a loss of blood supply to part of a kidney after melanotan II use. The authors thought the drug was the most likely cause, but one case cannot prove it.",
        source: {
          label: "Peters et al., 2020 (renal infarction case)",
          href: "https://pubmed.ncbi.nlm.nih.gov/31953620/",
        },
      },
      {
        text: "A 22-year-old woman who used a melanotan II nasal spray developed melanoma inside the mouth. One case cannot show that the spray caused it.",
        source: {
          label: "Yassin Alsabbagh et al., 2025 (oral melanoma case)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40210573/",
        },
      },
    ],
    contraindications: [
      {
        text: "A history of melanoma, dysplastic nevus syndrome or other high-risk skin cancer.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "Uncontrolled high blood pressure or cardiovascular disease.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "Pregnancy or breastfeeding.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "Known hypersensitivity to an ingredient in the study product.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
    ],
    faqs: [
      {
        q: "Do spontaneous erections establish a change in desire?",
        a: "No. The pigmentation pilot recorded erections. A separate study asked ten men about desire. Its short observation period cannot show whether improvements last.",
      },
      {
        q: "Is melanotan II safe for tanning?",
        a: "The small studies cannot establish long-term skin safety. Sunbed exposure also complicates interpretation of melanoma reports.",
      },
    ],
    openQuestions: [
      "How often does erectile function recover after ischemic priapism?",
      "How does cumulative UV exposure affect long-term skin outcomes?",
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
        text: "The pilot recorded spontaneous erections. Two of three volunteers showed increased pigmentation at follow-up.",
        tier: 2,
        source: {
          label: "Dorr et al., 1996 (Life Sci, Phase I)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8637402/",
        },
      },
      {
        text: "In ten men with erectile dysfunction, participants reported erections after 12 of 19 melanotan II injections versus 1 of 21 placebo injections. They also reported greater sexual desire with melanotan II.",
        tier: 2,
        source: {
          label: "Wessells et al., 2000 (crossover study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11018622/",
        },
      },
      {
        text: "Systemic toxicity including rhabdomyolysis and renal dysfunction has been reported after injection.",
        tier: 2,
        source: {
          label: "Nelson et al., 2012 (MT-II toxicity)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23121206/",
        },
      },
      {
        text: "Melanotan II remains investigational. A phase 2 vitiligo study is recruiting and has no posted results.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "ClinicalTrials.gov – Melanotan II Phase 2 (NCT07437560)",
          href: "https://clinicaltrials.gov/study/NCT07437560",
        },
      },
      {
        text: "In a placebo-controlled crossover study of ten men with erectile dysfunction and no known physical cause, eight had erections after melanotan II. The effect was tracked for six hours.",
        tier: 2,
        source: {
          label: "Wessells et al., 1998 (J Urol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9679884/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      ...VERIFIED_LOG,
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register); added the registered Phase 2 vitiligo trial (NCT07437560, no results)." },
      { date: HEALTH_REVIEW, id: "case-reports", note: "Separated the pigmentation pilot from the erectile dysfunction study and linked each serious event to its case report." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that the vitiligo trial excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Narrowed the approval statement to what its source supports." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
      { date: "2026-12-26", note: "Updated the summary to cover studies already in the evidence record. No claim, tier or figure changed." },
    ],
  },
  // ── Added 2026-10-01: a deliberate widening, one batch per browse gap ──
  {
    slug: "liraglutide",
    name: "Liraglutide",
    aka: ["Saxenda", "Victoza"],
    class: "GLP-1 receptor agonist",
    hook: "LEADER found fewer major cardiovascular events in high-risk patients with diabetes.",
    summary:
      "Adults without diabetes lost 8.0% of their starting weight on average with liraglutide versus 2.6% with placebo over 56 weeks in SCALE. LEADER studied a different group. It found fewer major cardiovascular events in people with type 2 diabetes at high cardiovascular risk.",
    mechanism:
      "Liraglutide activates GLP-1 receptors. It increases insulin release when glucose rises, slows stomach emptying and reduces appetite. A fatty acid chain helps it bind to albumin, giving it a half-life of about 13 hours.",
    sequence: {
      residues: "HAEGTFTSDVSSYLEGQAAKEFIAWLVRGRG",
      note: "GLP-1(7-37) with Lys34→Arg and a C16 palmitoyl chain on Lys26 via a γ-glutamyl spacer.",
      source: {
        label: "FDA label – Saxenda (February 2026)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "In the US, Saxenda supports weight loss and long-term weight maintenance alongside diet and physical activity. Its indications cover adults with obesity, adults with overweight and a weight-related condition, and adolescents aged 12 or older with obesity who weigh more than 60 kg.",
      source: {
        label: "FDA label – Saxenda (February 2026)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
      },
    },
    safety: [
      {
        text: "Saxenda carries a boxed warning for thyroid C-cell tumors in rodents. Human risk remains uncertain. Contraindications include a personal or family history of medullary thyroid carcinoma, multiple endocrine neoplasia type 2 (MEN 2) and prior serious hypersensitivity to liraglutide or other ingredients.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "Nausea, diarrhea and constipation are common. Severe gastrointestinal reactions can occur. Fluid loss from vomiting or diarrhea can lead to acute kidney injury. The label advises against Saxenda in severe gastroparesis.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "Other warnings include acute pancreatitis, gallstones, gallbladder inflammation and increased resting heart rate. Rare reports describe stomach contents entering the lungs during general anesthesia or deep sedation despite fasting. Liraglutide slows stomach emptying.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "Insulin and medicines that stimulate insulin release, such as sulfonylureas, increase the risk of low blood sugar with Saxenda. The label advises against combining Saxenda with another liraglutide product or another GLP-1 receptor agonist.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "In a study of a combined oral contraceptive, both hormones reached peak levels 1.5 hours later with liraglutide. Overall exposure stayed the same for ethinylestradiol and rose 18% for levonorgestrel. Blood levels alone cannot establish contraceptive failure rates.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "The Saxenda label advises stopping when pregnancy is recognized. Weight loss offers no benefit during pregnancy and may harm the fetus. Animal studies found developmental harm.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "For type 2 diabetes, the Victoza label limits use during pregnancy to situations where potential benefit justifies potential fetal risk. Poorly controlled diabetes also carries risks for the pregnancy. Human data cannot establish the risk from liraglutide.",
        source: {
          label: "US label – Victoza (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a9ef4ea-c76a-4d34-a604-27c5b505f5a4",
        },
      },
      {
        text: "The label provides no human data on liraglutide in milk, effects on breastfed infants or milk production. Studies found liraglutide in rat milk.",
        source: {
          label: "US label – Victoza (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a9ef4ea-c76a-4d34-a604-27c5b505f5a4",
        },
      },
      {
        text: "In a 26-week randomized trial of 72 women with polycystic ovary syndrome (PCOS), menstrual bleeding patterns improved more with liraglutide than with placebo. Researchers also assessed hormones and ovarian structure. These findings cannot establish effects on sexual desire, fertility, live birth or pregnancy safety.",
        source: {
          label: "Nylander et al., 2017 (ovarian function in PCOS)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28479118/",
        },
      },
      {
        text: "Across the 56-week adult weight trials, 27% stopped Saxenda and 35% stopped placebo for any reason. Adverse reactions accounted for treatment withdrawal in about 10% of the Saxenda group and 4% of the placebo group.",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "In the 160-week SCALE study of adults with prediabetes, 1,128 of 2,254 participants finished. Withdrawals reached 47% with liraglutide and 55% with placebo. Researchers did not follow participants after withdrawal, limiting conclusions about later outcomes.",
        source: {
          label: "le Roux et al., 2017 (SCALE, 160 weeks)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28237263/",
        },
      },
      {
        text: "LEADER followed 9,340 people with type 2 diabetes at high cardiovascular risk for a median of 3.8 years. Among participants who stopped liraglutide because of adverse events, gastrointestinal problems were the most common reason. These results alone cannot establish long-term safety in people without diabetes.",
        source: {
          label: "Marso et al., 2016 (NEJM, LEADER)",
          href: "https://pubmed.ncbi.nlm.nih.gov/27295427/",
        },
      },
      {
        text: "In 300 people recently in the hospital for heart failure with a weak heart muscle, liraglutide did not improve stability. Deaths and return hospital stays for heart failure did not differ significantly from placebo.",
        source: {
          label: "Margulies et al., 2016 (JAMA)",
          href: "https://pubmed.ncbi.nlm.nih.gov/27483064/",
        },
      },
    ],
    contraindications: [
      {
        text: "A personal or family history of medullary thyroid carcinoma, a rare thyroid cancer.",
        basis: "label",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "Multiple endocrine neoplasia type 2 (MEN 2), an inherited condition that raises the risk of that cancer.",
        basis: "label",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
      {
        text: "A serious allergic reaction to liraglutide or any ingredient in the product.",
        basis: "label",
        source: {
          label: "FDA label – Saxenda (February 2026)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/206321Orig1s024lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "How do Saxenda and Victoza differ?",
        a: "Both contain liraglutide. Saxenda targets weight management. Victoza targets blood glucose in type 2 diabetes and reduces the risk of major cardiovascular events in adults with type 2 diabetes and established cardiovascular disease.",
      },
      {
        q: "Does more regular bleeding mean fertility improved?",
        a: "Bleeding patterns and hormone measurements alone cannot show whether someone ovulated, conceived or had a live birth. The 26-week PCOS study cannot answer those questions.",
      },
    ],
    openQuestions: [
      "How do weight and glucose levels change after people leave long-term treatment?",
      "How do changes in ovarian function relate to pregnancy and live birth rates in people with PCOS?",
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
        text: "FDA approved Victoza for glycemic control in type 2 diabetes from age 10 and for cardiovascular risk reduction in adults with type 2 diabetes and established cardiovascular disease.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "US label – Victoza (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5a9ef4ea-c76a-4d34-a604-27c5b505f5a4",
        },
      },
      // Weak: open-label.
      {
        text: "In 338 adults without diabetes, mean weight loss at 68 weeks was 6.4% with liraglutide versus 15.8% with semaglutide. That comparison was open-label (STEP 8).",
        tier: 2,
        source: {
          label: "Rubino et al., 2022 · STEP 8",
          href: "https://pubmed.ncbi.nlm.nih.gov/35015037/",
        },
      },
      {
        text: "In 251 adolescents with obesity, body-mass index fell 4.6 percentage points more with liraglutide than with placebo over 56 weeks. It rose faster after stopping than in the placebo group.",
        tier: 1,
        source: {
          label: "Kelly et al., 2020 (NEJM, adolescents)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32233338/",
        },
      },
      {
        text: "In 82 children aged 6 to 11 with obesity, body-mass index fell 5.8% with liraglutide and rose 1.6% with placebo over 56 weeks.",
        tier: 1,
        source: {
          label: "Fox et al., 2025 (NEJM, children)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39258838/",
        },
      },
      {
        text: "In a phase 2b trial of 204 people with Alzheimer’s disease, liraglutide did not significantly change brain glucose use, the primary outcome, compared with placebo.",
        tier: 2,
        source: {
          label: "Edison et al., 2026 (Nat Med, ELAD)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41326666/",
        },
      },
      // Weak: open-label.
      {
        text: "In an open-label trial of 636 people with type 2 diabetes and a minor stroke or warning stroke, another stroke occurred within 90 days in 7.9% with liraglutide versus 13.8% with standard care.",
        tier: 2,
        source: {
          label: "Zhu et al., 2026 (JAMA Intern Med, LAMP)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41182740/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Regulatory status re-checked against Drugs@FDA; no change to the indications." },
      { date: HEALTH_REVIEW, id: "product-labels", note: "Separated Saxenda and Victoza indications and pregnancy guidance. Added interaction studies, PCOS outcomes, trial withdrawals and limits of follow-up." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record, including trials that found no benefit." },
    ],
  },
  {
    slug: "cagrilintide",
    name: "Cagrilintide",
    aka: ["NN9838", "CagriSema (with semaglutide)", "Glemway (with semaglutide)"],
    class: "Long-acting amylin analog",
    hook: "FDA-approved only in combination with semaglutide, not alone.",
    summary:
      "In phase 2, participants taking cagrilintide alone lost 6.0% to 10.8% of body weight on average over 26 weeks. The 20.4% mean loss in REDEFINE 1 came from the combination with semaglutide over 68 weeks. FDA approved that combination as Glemway in December 2026. No FDA-approved product contains cagrilintide alone. Cagrilintide is an analog of amylin, a hormone involved in fullness.",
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
      status: "approved",
      detail:
        "FDA approved cagrilintide only in combination with semaglutide, as Glemway, on December 17, 2026. The label covers long-term weight reduction, with diet and physical activity, in adults with obesity or with overweight and a weight-related condition. It says an effect on major cardiovascular events has not been established for the combination. Cagrilintide alone is not approved.",
      source: {
        label: "FDA label – Glemway, 2026 (DailyMed)",
        href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
      },
    },
    safety: [
      {
        text: "The Glemway label carries a boxed warning about thyroid C-cell tumors. Semaglutide caused them in mice and rats. Whether Glemway causes them in people is unknown. Cagrilintide did not cause cancer in a two-year mouse study.",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "Across the two weight-loss trials in the Glemway label, 7% of participants on the combination stopped treatment because of adverse reactions versus 3% on placebo. The label also warns of severe gastrointestinal reactions, kidney injury from fluid loss, gallbladder disease and pancreatitis.",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "The Glemway label tells women to stop at least two months before a planned pregnancy. Cagrilintide given alone to pregnant animals was followed by skull and facial abnormalities in mice and skeletal abnormalities in dogs. The mothers also lost weight. Human data cannot establish the risk.",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "Glemway had no apparent effect on stomach emptying at steady state, and neither did cagrilintide given alone. The label says an effect on the absorption of oral medicines cannot be ruled out when treatment starts.",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "In the 26-week phase 2 trial, 41% to 63% of participants receiving cagrilintide reported gastrointestinal events versus 32% on placebo. Nausea affected 20% to 47% versus 18%. Injection-site reactions were also common.",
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
      {
        text: "Through week 32, the numbers of participants with serious adverse events were 6 of 101 (0.3 mg), 2 of 100 (0.6 mg), 7 of 102 (1.2 mg), 3 of 102 (2.4 mg) and 4 of 101 (4.5 mg) in the cagrilintide groups. The counts were 4 of 99 for liraglutide and 3 of 101 for placebo. These totals include events regardless of cause.",
        source: {
          label: "ClinicalTrials.gov – NCT03856047",
          href: "https://clinicaltrials.gov/study/NCT03856047",
        },
      },
      {
        text: "Across all 706 participants, 73 stopped treatment permanently, including 30 because of adverse events. Separately, 29 withdrew from the trial. The study included six weeks of observation off treatment. These totals span all treatments.",
        source: {
          label: "Lau et al., 2021 (Lancet, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34798060/",
        },
      },
      {
        text: "REDEFINE 1 compared four groups at 68 weeks. A separate two-year extension follows a subset off study medication. The 68-week findings cannot establish how much weight loss persists after stopping.",
        source: {
          label: "ClinicalTrials.gov – REDEFINE 1",
          href: "https://clinicaltrials.gov/study/NCT05567796",
        },
      },
      {
        text: "A completed study examined stomach emptying with CagriSema. The registry has no posted results. Studying the combination cannot isolate the effect of cagrilintide on oral drug absorption or establish compatibility with other GLP-1 drugs.",
        source: {
          label: "ClinicalTrials.gov – NCT06207877",
          href: "https://clinicaltrials.gov/study/NCT06207877",
        },
      },
      {
        text: "In 105 healthy adults, cagrilintide alone did not meaningfully prolong the QT interval, a measure of heart rhythm risk.",
        source: {
          label: "Gabe et al., 2024 (heart rhythm study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39279639/",
        },
      },
      {
        text: "After one dose, cagrilintide blood levels were similar in people with normal and reduced kidney or liver function. Only five people had severe kidney impairment and four had severe liver impairment.",
        source: {
          label: "Nielsen et al., 2026 (Clin Pharmacokinet)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42228334/",
        },
      },
    ],
    contraindications: [
      {
        text: "For Glemway: a personal or family history of medullary thyroid carcinoma, a rare thyroid cancer.",
        basis: "label",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "For Glemway: multiple endocrine neoplasia type 2 (MEN 2), an inherited condition that raises the risk of that cancer.",
        basis: "label",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "For Glemway: a serious allergic reaction to semaglutide, cagrilintide or another ingredient.",
        basis: "label",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "Pregnancy, breastfeeding or plans to become pregnant.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Cagrilintide alone, phase 1 (NCT05564104)",
          href: "https://clinicaltrials.gov/study/NCT05564104",
        },
      },
      {
        text: "Known or suspected hypersensitivity to cagrilintide or related products.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Cagrilintide alone, phase 1 (NCT05564104)",
          href: "https://clinicaltrials.gov/study/NCT05564104",
        },
      },
      {
        text: "Severely reduced kidney function (eGFR below 30), in a trial of cagrilintide with semaglutide.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – REDEFINE 2, cagrilintide with semaglutide (NCT05394519)",
          href: "https://clinicaltrials.gov/study/NCT05394519",
        },
      },
      {
        text: "Uncontrolled and potentially unstable diabetic eye disease, in the same trial of people with type 2 diabetes.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – REDEFINE 2, cagrilintide with semaglutide (NCT05394519)",
          href: "https://clinicaltrials.gov/study/NCT05394519",
        },
      },
    ],
    faqs: [
      {
        q: "Is cagrilintide FDA-approved?",
        a: "Only in combination with semaglutide. FDA approved the combination as Glemway on December 17, 2026. No FDA-approved product contains cagrilintide alone. The label does not apply to cagrilintide sold as a research chemical.",
      },
      {
        q: "How much did cagrilintide add to semaglutide?",
        a: "REDEFINE 1 assigned 2,108 people to both drugs, 302 to semaglutide alone, 302 to cagrilintide alone and 705 to placebo. The 20.4% and 3.0% figures compare the combination with placebo regardless of adherence. The Glemway label compares the groups directly, regardless of treatment discontinuation. Mean weight change was −20.4% with the combination, −14.9% with semaglutide alone, −11.3% with cagrilintide alone and −2.8% with placebo. The combination group lost 5.5 percentage points more than the semaglutide group (95% CI 4.3 to 6.7). The 26-week study estimated weight loss assuming continued treatment.",
      },
      {
        q: "Do the results in women show a fertility benefit?",
        a: "A change in body weight does not measure ovulation, fertility or sexual desire. The reported weight outcomes also cannot establish safety during pregnancy or breastfeeding. The Glemway label reports fetal abnormalities in animals given either drug. It says human data are insufficient to establish the risk.",
      },
    ],
    openQuestions: [
      "How does weight maintenance compare between cagrilintide alone and the combination beyond 68 weeks?",
      "How often do gastrointestinal symptoms lead participants to stop cagrilintide when it is given alone?",
    ],
    tags: ["metabolic", "amylin", "approved"],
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
        text: "FDA approved cagrilintide with semaglutide, as Glemway, for long-term weight reduction in adults with obesity or with overweight and a weight-related condition. Cagrilintide alone is not approved.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Glemway, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=74b84f50-f8c6-43f9-97a0-5e3f83b4990e",
        },
      },
      {
        text: "In 1,206 adults with type 2 diabetes, cagrilintide with semaglutide produced 13.7% mean weight loss versus 3.4% on placebo at 68 weeks (REDEFINE 2, Phase 3). The trial did not test cagrilintide alone.",
        tier: 2,
        source: {
          label: "Davies et al., 2025 (NEJM, REDEFINE 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40544432/",
        },
      },
      {
        text: "In 2,713 adults with type 2 diabetes, HbA1c fell by 1.91 percentage points with cagrilintide plus semaglutide versus 1.75 with semaglutide alone at 68 weeks (REIMAGINE 2, Phase 3, assuming continued treatment).",
        tier: 2,
        source: {
          label: "Buse et al., 2026 (Lancet Diabetes Endocrinol, REIMAGINE 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42251859/",
        },
      },
      {
        text: "In 331 adults in Japan and Taiwan, mean weight loss at 68 weeks was 18.4% with cagrilintide plus semaglutide versus 11.9% with semaglutide alone (REDEFINE 5, Phase 3, assuming continued treatment).",
        tier: 2,
        source: {
          label: "Yamauchi et al., 2026 (Lancet Diabetes Endocrinol, REDEFINE 5)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42009015/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Confirmed no approval in Drugs@FDA; noted the December 2025 US filing for CagriSema." },
      { date: HEALTH_REVIEW, note: "Separated single-agent and combination results, quantified gastrointestinal events and clarified what weight outcomes can establish." },
      { date: HEALTH_REVIEW, id: "phase-two-safety", note: "Separated phase 2 safety counts and withdrawals from combination outcomes and off-treatment follow-up." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Recorded the December 17, 2026 FDA approval of Glemway (cagrilintide with semaglutide). Added the label's contraindications, boxed warning, stopping rates, pregnancy guidance and group comparison. No tier changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record." },
    ],
  },
  {
    slug: "sermorelin",
    name: "Sermorelin",
    aka: ["GHRH(1-29)", "Geref"],
    class: "GHRH analog",
    hook: "Pediatric growth studies and short adult trials measured different outcomes.",
    summary:
      "Sermorelin increased growth velocity in some children with growth hormone deficiency. A six-week study of GHRH(1–29) in older men measured hormone release and muscle function. It cannot establish a longevity benefit.",
    mechanism:
      "Sermorelin is the first 29 residues of growth hormone-releasing hormone (GHRH), with an amide at the end. It stimulates the pituitary to release growth hormone (GH).",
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
        "Geref had US approvals for diagnostic testing and pediatric GH deficiency treatment. The manufacturer notified FDA of discontinuation in 2008. FDA withdrew approval of both Geref applications effective June 18, 2009. In 2013 FDA determined that safety and effectiveness were not the reasons for withdrawal from sale.",
      source: {
        label: "FDA – Geref withdrawal determination, 2013",
        href: "https://www.govinfo.gov/content/pkg/FR-2013-03-04/html/2013-04827.htm",
      },
    },
    safety: [
      {
        text: "The pediatric review identified injection-site pain and temporary facial flushing as the most common adverse events. Growth measurements cannot establish adult sexual benefit, fertility, pregnancy safety or transfer into milk.",
        source: {
          label: "Prakash & Goa, 1999 (BioDrugs review)",
          href: "https://pubmed.ncbi.nlm.nih.gov/18031173/",
        },
      },
      {
        text: "Eleven men aged 64 to 76 received GHRH(1–29) for six weeks. Nighttime GH rose, while IGF-1 and body composition showed no significant change. Two of six strength measures improved. The authors observed no significant adverse effects. This small before-and-after study cannot exclude delayed harm.",
        source: {
          label: "Vittone et al., 1997 (GHRH 1–29)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9005976/",
        },
      },
      {
        text: "The review identifies the GHRH(1–29) study as sermorelin research. The primary abstract does not specify a commercial formulation. These findings cannot verify the contents of compounded products.",
        source: {
          label: "Adult secretagogue review, 2020",
          href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7108996/",
        },
      },
      {
        text: "In six volunteers, one dexamethasone regimen increased the GH response to GHRH(1–29) and another suppressed it. Medication exposure can change a stimulation test. The experiment did not assess chronic combinations with other GH secretagogues.",
        source: {
          label: "Dexamethasone and GHRH stimulation study",
          href: "https://pubmed.ncbi.nlm.nih.gov/3124015/",
        },
      },
      {
        text: "In a six-month infusion study, 39 of 40 children developed antibodies to GHRH(1–29). The antibodies had almost disappeared nine months after treatment and did not track with growth.",
        source: {
          label: "Chen et al., 1993 (Acta Paediatr Suppl)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8329830/",
        },
      },
    ],
    contraindications: [
      {
        text: "Hypersensitivity to sermorelin or any ingredient in the product.",
        basis: "label",
        source: {
          label: "Irish product document – Geref 50 (sermorelin), 2004",
          href: "https://assets.hpra.ie/products/Human/16600/LicenseSPC_PA0285-006-001_13072006155719.pdf",
        },
      },
      {
        text: "Pregnancy.",
        basis: "label",
        source: {
          label: "Irish product document – Geref 50 (sermorelin), 2004",
          href: "https://assets.hpra.ie/products/Human/16600/LicenseSPC_PA0285-006-001_13072006155719.pdf",
        },
      },
      {
        text: "Breastfeeding.",
        basis: "label",
        source: {
          label: "Irish product document – Geref 50 (sermorelin), 2004",
          href: "https://assets.hpra.ie/products/Human/16600/LicenseSPC_PA0285-006-001_13072006155719.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Why did Geref leave the US market?",
        a: "The manufacturer requested withdrawal. FDA ruled out safety and effectiveness as reasons for removal from sale. That finding does not establish safety for other uses.",
      },
      {
        q: "Did the adult research show slower aging?",
        a: "No. Changes in GH and selected strength tests over six weeks cannot establish longer survival or sustained independence.",
      },
    ],
    openQuestions: [
      "How do longer studies compare with the short-term strength findings?",
      "How do other medicines affect the interpretation of GH stimulation tests?",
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
        text: "FDA withdrew both Geref approvals in 2009 after the manufacturer requested withdrawal in 2008.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA – Geref withdrawal determination, 2013",
          href: "https://www.govinfo.gov/content/pkg/FR-2013-03-04/html/2013-04827.htm",
        },
      },
      {
        text: "In 60 children with growth hormone deficiency, six months of continuous GHRH(1–29) infusion led to slower growth than growth hormone itself. Rates were 9.2 to 9.3 cm per year versus 14.6.",
        tier: 2,
        source: {
          label: "Chen et al., 1993 (Acta Paediatr Suppl)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8329830/",
        },
      },
      // Weak: open-label, single-arm.
      {
        text: "In an open-label study of children with growth hormone deficiency, average growth rose from 4.1 to 7.2 cm per year after 12 months. The study enrolled 110 children, analyzed 86 and had no comparison group.",
        tier: 2,
        source: {
          label: "Thorner et al., 1996 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8772599/",
        },
      },
      {
        text: "In 24 short, slowly growing children without classic growth hormone deficiency, growth sped up during six months of treatment. Six months after stopping, the overall rate was no longer clearly above the starting rate.",
        tier: 2,
        source: {
          label: "Schwartz et al., 2000 (J Pediatr Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/10905389/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Re-checked: Geref remains listed as discontinued in Drugs@FDA; no other approved product." },
      { date: HEALTH_REVIEW, id: "adult-study", note: "Corrected the withdrawal timeline and added older adult GHRH research and medication effects on testing." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the contraindications in the Irish product document for Geref 50, a diagnostic sermorelin injection. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
    ],
  },
  {
    slug: "ghrp-2",
    name: "GHRP-2",
    aka: ["Pralmorelin", "KP-102"],
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Small pediatric studies tracked growth during repeated GHRP-2 exposure.",
    summary:
      "GHRP-2 stimulates growth hormone (GH) release. Japan uses it to test for GH deficiency. Small studies also followed children during repeated treatment, leaving long-term adult safety uncertain.",
    mechanism:
      "GHRP-2 activates the ghrelin receptor. In a pediatric challenge, combining it with growth hormone-releasing hormone (GHRH) increased GH release more than either stimulus alone.",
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
        "Used in Japan as a GH stimulation test (pralmorelin) for diagnosing adult GH deficiency. We found no approval as a treatment, and none in any form from the FDA or EMA.",
      source: {
        label: "Kinoshita et al., 2013 (Endocr J)",
        href: "https://pubmed.ncbi.nlm.nih.gov/23079545/",
      },
    },
    safety: [
      {
        text: "FDA lists reports of infection, pancreatitis, increased insulin requirements and deaths in critically ill participants. Causality remains uncertain. A higher insulin requirement alone cannot establish a drug interaction. FDA also flags possible immune reactions to compounded nasal and injectable products.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "Six prepubertal children with GH deficiency received subcutaneous GHRP-2 for six months and then GHRP-2 with GHRH for two months. Researchers observed no toxicity. The last two months cannot isolate the effects of GHRP-2.",
        source: {
          label: "Mericq et al., 1998 (repeated exposure)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9661608/",
        },
      },
      {
        text: "Fifteen children participated for six months and six continued for 18 to 24 months. Growth accelerated, but height and GH measurements cannot establish effects on puberty, adult sexual function or fertility. These data do not address pregnancy or breastfeeding.",
        source: {
          label: "Pihoker et al., 1997 (intranasal study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9390009/",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy or possible pregnancy. This insert covers a diagnostic injection, not repeated use.",
        basis: "label",
        source: {
          label: "Japanese package insert – GHRP Kaken 100 (pralmorelin), 2025 (PMDA)",
          href: "https://www.pmda.go.jp/PmdaSearch/iyakuDetail/GeneralList/7223407D1027",
        },
      },
      {
        text: "Critical illness. FDA cites deaths among critically ill study participants. Whether GHRP-2 caused them is not established.",
        basis: "reported-harm",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
    ],
    faqs: [
      {
        q: "What does a diagnostic test establish?",
        a: "A stimulation test measures how much GH the pituitary releases. Its use in Japan does not establish the safety of repeated treatment in adults.",
      },
    ],
    openQuestions: [
      "How often do glucose changes occur outside critical illness?",
      "How does pubertal development compare with that of untreated children?",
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
        text: "Used as a diagnostic agent in Japan.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "Kinoshita et al., 2013 (Endocr J)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23079545/",
        },
      },
      // Weak: small, with no control group described.
      {
        text: "Ten children with GH deficiency took oral GHRP-2 for 12 months. Seven reported more appetite in the first six months, but body-mass index did not change significantly. The abstract mentions no control group.",
        tier: 2,
        source: {
          label: "Mericq et al., 2003 (J Pediatr Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/14513874/",
        },
      },
      {
        text: "In a placebo-controlled crossover study of 19 healthy adults, people ate 33.5% more at a buffet lunch during the higher GHRP-2 infusion and 10.2% more during the lower one.",
        tier: 2,
        source: {
          label: "Laferrère et al., 2006 (Obesity)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16861611/",
        },
      },
      {
        text: "In 17 healthy older adults, a 30-day continuous GHRP-2 infusion kept growth hormone and IGF-1 raised. The study measured hormones, not strength or health.",
        tier: 2,
        source: {
          label: "Bowers et al., 2004 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/15126555/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Re-checked: Japan's PMDA still lists pralmorelin as a diagnostic agent (label revised July 2025); no US approval or EU authorization." },
      { date: HEALTH_REVIEW, id: "pediatric-follow-up", note: "Added two pediatric follow-up studies, the GHRH combination period and FDA safety signals." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the contraindication in the Japanese insert for a diagnostic GHRP-2 injection, and the deaths FDA cites in critically ill participants. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record. Narrowed the statement about approval outside the US." },
      { date: "2026-12-26", note: "Added human studies missing from the evidence record." },
    ],
  },
  {
    slug: "ghrp-6",
    name: "GHRP-6",
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "A Phase 3 stroke trial of GHRP-6 with EGF missed its endpoint.",
    summary:
      "GHRP-6 has not been shown to treat any condition. A phase 3 stroke trial gave it with epidermal growth factor (EGF) and found no difference in disability or survival. In a separate sleep study, GHRP-6 alone increased stage 2 sleep and several hormones overnight.",
    mechanism:
      "GHRP-6 activates the ghrelin receptor. This pathway influences growth hormone (GH) release and appetite. Increased hunger could affect food intake, but the sleep study did not measure long-term weight changes.",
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
        "GHRP-6 is not an FDA-approved medicine. Two randomized trials have given it with EGF to people with acute stroke. The phase 3 trial missed its primary endpoint. GHRP-6 is also sold in gray markets.",
      source: {
        label: "Hernández-Bernal et al., 2026 (J Clin Neurosci)",
        href: "https://pubmed.ncbi.nlm.nih.gov/42462342/",
      },
    },
    safety: [
      {
        text: "In the phase 3 stroke trial, 30 of 95 people given GHRP-6 with EGF had severe adverse events. The total across both groups was 48 of 188. The odds ratio was 1.92 (95% CI 0.98 to 3.77), so the trial cannot rule out harm. The authors attributed none of the events to treatment.",
        source: {
          label: "Hernández-Bernal et al., 2026 (J Clin Neurosci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42462342/",
        },
      },
      {
        text: "In the earlier stroke trial, serious adverse events affected 5 of 20 people given GHRP-6 with EGF and 9 of 16 given standard care. The authors attributed two events in one person to treatment. Neither stroke trial was blinded, and neither tested GHRP-6 alone.",
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
      {
        text: "Healthy men had higher overnight GH, ACTH and cortisol after IV GHRP-6 than after placebo. The experiment cannot quantify lasting changes in adrenal function.",
        source: {
          label: "Frieboes et al., 1995 (Neuroendocrinology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7617137/",
        },
      },
      {
        text: "FDA flags reduced insulin sensitivity and higher blood glucose as potential risks. The review does not quantify the risk or establish an interaction with diabetes medicines. Aggregates and impurities in compounded products may trigger immune reactions.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "Of 13 children of short stature, seven took part in a comparison of oral GHRP-6 with IV growth hormone-releasing hormone. Researchers also studied GHRP-6 with arginine. Acute challenges cannot establish long-term combination safety. Hormone responses do not measure sexual desire or fertility and provide no pregnancy or lactation data.",
        source: {
          label: "Bellone et al., 1995 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/7581965/",
        },
      },
    ],
    contraindications: [
      {
        text: "Cancer, in a stroke trial of GHRP-6 with EGF.",
        basis: "trial-exclusion",
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
      {
        text: "Pregnancy or the weeks after childbirth, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
      {
        text: "Seizures or a mental disorder, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
      {
        text: "Severe high or low blood pressure that did not respond to treatment, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
    ],
    faqs: [
      {
        q: "Does GHRP-6 help after a stroke?",
        a: "The phase 3 trial does not show that it does. Disability, daily function and survival did not differ from standard care in the full group. A better result in 27 people with severe strokes came from a subgroup, so it needs its own trial. Both stroke trials combined GHRP-6 with EGF.",
      },
      {
        q: "How does GHRP-6 differ from ipamorelin?",
        a: "GHRP-6 increased cortisol in a human sleep study. The often-cited selectivity comparison with ipamorelin involved pigs. These studies cannot rank safety in people.",
      },
    ],
    openQuestions: [
      "How does insulin sensitivity change with repeated exposure?",
      "How long do changes in appetite and cortisol persist?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      // Weak: open-label, and every treated person also received EGF.
      {
        text: "In a phase 3 stroke trial of 188 people, GHRP-6 with EGF did not differ from standard care in disability, daily function or survival. The trial missed its primary endpoint.",
        tier: 2,
        source: {
          label: "Hernández-Bernal et al., 2026 (J Clin Neurosci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42462342/",
        },
      },
      {
        text: "In an open-label phase 1/2 trial of 36 people with stroke, those given GHRP-6 with EGF had better function at six months than those given standard care. The larger phase 3 trial did not confirm this.",
        tier: 2,
        source: {
          label: "Hernández-Bernal et al., 2024 (Front Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/38638315/",
        },
      },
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
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, id: "glucose-signal", note: "Added the FDA glucose signal and distinguished an overnight hormone study from longer-term metabolic outcomes." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no product label or registered trial we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added two stroke trials that gave GHRP-6 with EGF, including a phase 3 trial that missed its endpoint." },
    ],
  },
  {
    slug: "hexarelin",
    name: "Hexarelin",
    aka: ["Examorelin"],
    class: "Ghrelin-receptor / GH secretagogue",
    hook: "Hexarelin briefly increased cardiac output during bypass surgery.",
    summary:
      "A study in 24 men found that the heart pumped more blood after IV hexarelin during coronary bypass surgery. The study did not establish whether hexarelin prevents heart attacks or improves survival.",
    mechanism:
      "Hexarelin activates the ghrelin receptor and stimulates growth hormone (GH) release. During surgery, GH itself did not reproduce the immediate change in cardiac output.",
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
        "Hexarelin is not an FDA-approved medicine. Researchers studied it as a diagnostic test of pituitary reserve and as an experimental secretagogue.",
      source: {
        label: "Korbonits et al., 1999 (Clin Endocrinol)",
        href: "https://pubmed.ncbi.nlm.nih.gov/10469018/",
      },
    },
    safety: [
      {
        text: "Mean arterial pressure increased under anesthesia. Heart rate was similar to placebo. Growth hormone and GH-releasing hormone were separate comparators. The study cannot settle arrhythmia risk or interactions with cardiovascular medicines.",
        source: {
          label: "Broglio et al., 2002 (coronary bypass surgery)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12144941/",
        },
      },
      {
        text: "In six healthy men, subcutaneous exposure increased 24-hour GH secretion. A separate IV challenge also raised prolactin, ACTH and cortisol after a day without hexarelin. The one-day study cannot establish tolerance, changes in libido or erections, fertility, pregnancy safety or milk transfer.",
        source: {
          label: "Maccario et al., 2002 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11888836/",
        },
      },
    ],
    contraindications: [
      {
        text: "Who should not use hexarelin. We found no product label or registered trial that says.",
        basis: "unresolved",
        source: "[CITATION NEEDED: a product label or trial record that says who should not use hexarelin]",
      },
    ],
    faqs: [
      {
        q: "Does hexarelin protect the heart?",
        a: "Researchers measured pumping function during surgery. An isolated rat heart experiment examined tissue injury under different conditions. Neither study measured prevention of heart attacks in people.",
      },
    ],
    openQuestions: [
      "Do the changes in cardiac output persist after surgery?",
      "How does repeated exposure affect heart rhythm?",
    ],
    tags: ["GH-axis", "secretagogue", "investigational"],
    claims: [
      {
        text: "During coronary bypass surgery, cardiac output and left ventricular ejection fraction increased within 10 minutes of IV hexarelin and remained higher for up to 90 minutes.",
        tier: 2,
        source: {
          label: "Broglio et al., 2002 (coronary bypass surgery)",
          href: "https://pubmed.ncbi.nlm.nih.gov/12144941/",
        },
      },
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
      {
        text: "Over 16 weeks of twice-daily injections in adults, the GH response to hexarelin fell by nearly half. It recovered four weeks after stopping. IGF-1, body fat, lean mass and bone density did not change significantly.",
        tier: 2,
        source: {
          label: "Rahim et al., 1998 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/9589671/",
        },
      },
      // Weak: small, with no control group described.
      {
        text: "Eight short children took intranasal hexarelin for up to eight months. Growth velocity rose from 5.3 to 8.3 cm per year. The abstract mentions no control group.",
        tier: 2,
        source: {
          label: "Laron et al., 1995 (Clin Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8548949/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: HEALTH_REVIEW, id: "cardiac-research", note: "Corrected the animal-only description of cardiac research and distinguished short-term physiology from clinical outcomes." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no product label or registered trial we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record. Narrowed the statement about approval outside the US." },
    ],
  },
  {
    slug: "afamelanotide",
    name: "Afamelanotide",
    aka: ["Scenesse", "Melanotan I", "[Nle4, D-Phe7]-α-MSH"],
    class: "Melanocortin receptor agonist",
    hook: "The approved implant increased pain-free sunlight exposure in erythropoietic protoporphyria.",
    summary:
      "In two randomized trials, adults with erythropoietic protoporphyria spent more time in direct sunlight without pain with the Scenesse implant than with placebo. Afamelanotide stimulates pigment production through the melanocortin-1 receptor.",
    mechanism:
      "Afamelanotide is a synthetic analog of alpha-melanocyte-stimulating hormone. It stimulates melanocytes to produce eumelanin without ultraviolet exposure. This pigment helps shield skin from light.",
    sequence: {
      residues: "Ac-Ser-Tyr-Ser-Nle-Glu-His-D-Phe-Arg-Trp-Gly-Lys-Pro-Val-NH₂",
      note: "α-MSH with Met4→Nle and Phe7→D-Phe; linear, 13 residues.",
      source: {
        label: "FDA label – Scenesse, 2024 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA approved Scenesse in 2019 as a subcutaneous implant to increase pain-free light exposure in adults with a history of phototoxic reactions from erythropoietic protoporphyria. This indication does not cover cosmetic tanning.",
      source: {
        label: "FDA label – Scenesse, 2024 (accessdata)",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
      },
    },
    safety: [
      {
        text: "Since approval, patients have experienced serious allergic reactions to Scenesse, including anaphylaxis. A previous severe reaction to afamelanotide or an implant ingredient is a contraindication. Spontaneous reports cannot establish how often these reactions occur.",
        source: {
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
      {
        text: "Implant-site reactions, nausea and headache occurred in trials. Scenesse can darken existing moles and freckles. The label recommends a full-body skin examination twice yearly to monitor existing and new pigmented lesions.",
        source: {
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
      {
        text: "The label reports no human pregnancy data to assess risk and no data on milk transfer, breastfed infants or milk production. Researchers saw no impaired fertility in rats. Human fertility effects remain uncertain.",
        source: {
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
      {
        text: "The label reports that researchers conducted no drug interaction studies with afamelanotide. It leaves the safety of combining the implant with other medicines unresolved.",
        source: {
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
      {
        text: "The US and European randomized trials followed participants for 180 and 270 days, respectively. Most adverse events were mild. Those trials alone cannot quantify rare reactions or skin changes over many years.",
        source: {
          label: "Langendonk et al., 2015 (NEJM)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26132941/",
        },
      },
      {
        text: "An observational report followed 115 patients for up to eight years. Investigators recorded only minor adverse events attributed to the implant, mostly nausea.",
        source: {
          label: "Biolcati et al., 2015 (Br J Dermatol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25494545/",
        },
      },
      {
        text: "In 15 patients, existing moles changed temporarily under magnification and none looked cancerous over 12 months. A group this small cannot rule out melanoma risk.",
        source: {
          label: "Arisi et al., 2021 (mole changes)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33721252/",
        },
      },
    ],
    contraindications: [
      {
        text: "A history of severe hypersensitivity to afamelanotide or any ingredient in the implant.",
        basis: "label",
        source: {
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
    ],
    faqs: [
      {
        q: "Is afamelanotide the same as melanotan II?",
        a: "No. Afamelanotide is a linear peptide and melanotan II is cyclic. The Scenesse trials measured sunlight tolerance. A separate melanotan II study measured erections and desire in ten men. Its findings cannot transfer to afamelanotide.",
      },
      {
        q: "Does the implant evidence apply to products sold as melanotan I?",
        a: "The studies tested a specific controlled-release implant. A shared name cannot establish the identity, release characteristics or safety of another product.",
      },
    ],
    openQuestions: [
      "How often do serious reactions occur during longer follow-up of implant recipients?",
      "Which changes in pigmented lesions persist after treatment ends?",
    ],
    tags: ["melanocortin", "pigmentation", "approved"],
    claims: [
      {
        text: "Both randomized trials found longer pain-free sunlight exposure with afamelanotide than with placebo. The European trial also found fewer phototoxic reactions.",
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
          label: "FDA label – Scenesse, 2024 (accessdata)",
          href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/210797s007lbl.pdf",
        },
      },
      {
        text: "In 55 adults with vitiligo, adding afamelanotide to ultraviolet B treatment led to 48.6% repigmentation at day 168 versus 33.3% with ultraviolet B alone. The trial had no placebo implant. This use is not FDA-approved.",
        tier: 2,
        source: {
          label: "Lim et al., 2015 (JAMA Dermatol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25230094/",
        },
      },
      {
        text: "In a cohort of 117 people with erythropoietic protoporphyria, time outdoors rose by 6.1 hours a week during treatment. The number of phototoxic reactions did not change significantly, and there was no comparison group.",
        tier: 2,
        source: {
          label: "Wensink et al., 2020 (JAMA Dermatol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32186677/",
        },
      },
      // Weak: six people, open-label.
      {
        text: "Six people with acute stroke received afamelanotide in an open-label safety study. One died of another stroke that investigators judged unrelated. The study cannot show benefit.",
        tier: 2,
        source: {
          label: "Stanislaus et al., 2023 (BMC Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37496004/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "US regulatory status re-checked against Drugs@FDA; no change to the indication." },
      { date: HEALTH_REVIEW, id: "postmarketing-reports", note: "Added the postmarketing anaphylaxis warning and severe hypersensitivity contraindication, skin monitoring, reproductive evidence limits and the absence of interaction studies." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added missing human studies to the evidence record." },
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
    contraindications: [
      {
        text: "Pregnancy or breastfeeding, in a trial on leg ulcers.",
        basis: "trial-exclusion",
        source: {
          label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
        },
      },
      {
        text: "Cancer, unless in remission for five years, in the same trial. Basal cell skin cancer was allowed.",
        basis: "trial-exclusion",
        source: {
          label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
        },
      },
      {
        text: "Known hypersensitivity to an ingredient in the study drug, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34687253/",
        },
      },
      {
        text: "Pregnancy or breastfeeding, in a trial of injections into melanoma.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – LL-37 injected into melanoma (NCT02225366)",
          href: "https://clinicaltrials.gov/study/NCT02225366",
        },
      },
      {
        text: "Active autoimmune disease that needs treatment, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – LL-37 injected into melanoma (NCT02225366)",
          href: "https://clinicaltrials.gov/study/NCT02225366",
        },
      },
      {
        text: "Immunodeficiency or systemic steroid treatment, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – LL-37 injected into melanoma (NCT02225366)",
          href: "https://clinicaltrials.gov/study/NCT02225366",
        },
      },
      {
        text: "A systemic infection that needs intravenous antibiotics, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – LL-37 injected into melanoma (NCT02225366)",
          href: "https://clinicaltrials.gov/study/NCT02225366",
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
      {
        text: "In the first trial in people, 34 people with venous leg ulcers received LL-37 or placebo for four weeks. Healing was faster at the lowest strength and no different from placebo at the highest. The larger trial did not confirm a benefit.",
        tier: 2,
        source: {
          label: "Grönberg et al., 2014 (Wound Repair Regen)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25041740/",
        },
      },
      // Weak: an engineered bacterium, not the peptide, and a laboratory endpoint.
      {
        text: "In a trial of 238 hospital patients with COVID-19, a swallowed bacterium engineered to make LL-37 shortened viral clearance when given early. The study measured viral tests, not recovery, and its report calls it both open-label and placebo-controlled.",
        tier: 2,
        source: {
          label: "Zhao et al., 2023 (J Med Virol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37605995/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." }, { date: DEC_REVIEW, id: "december-review", note: "Re-checked: no US approval (Drugs@FDA) or EU authorization (EMA register). The later trial attribution in this review was withdrawn on December 20." },
      { date: C1A_REVIEW, id: "trial-attribution", note: "Correction to the December 15 entry. The terminated ILP100-Topical study (NCT05608187) tested a different intervention and does not describe the LL-37 program. Added route-specific safety and nonclinical reproductive findings." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that a topical trial and an injection trial excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
    ],
  },
  {
    slug: "thymosin-beta-4",
    name: "Thymosin β4",
    aka: ["Tβ4", "RGN-259 (eye drops)", "Timbetasin"],
    class: "Actin-sequestering regenerative peptide",
    hook: "Dry-eye trials and short IV studies answer different safety questions.",
    summary:
      "A phase 2 dry-eye trial missed both primary endpoints. In ARISE-3, the eye drop and placebo groups reported similar changes in discomfort. A separate IV study in healthy volunteers tracked short-term safety.",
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
        "RGN-259 eye drops remain investigational. The ARISE-3 dry-eye study has posted results.",
      source: {
        label: "ClinicalTrials.gov – ARISE-3 (NCT03937882), posted results",
        href: "https://clinicaltrials.gov/study/NCT03937882",
      },
    },
    safety: [
      {
        text: "Researchers reported no adverse events in a 28-day study of eye drops in 72 participants. This local exposure cannot establish systemic safety or interactions with other medicines.",
        source: {
          label: "Sosne & Ousler, 2015 (Clin Ophthalmol, Phase 2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26056426/",
        },
      },
      {
        text: "A placebo-controlled study in 40 healthy volunteers examined single IV exposure followed by 14 days of repeat exposure. Researchers reported mild or moderate events and no serious adverse events. This sample cannot exclude rare or delayed harm or establish effects on sexual function, fertility, pregnancy or breastfeeding.",
        source: {
          label: "Ruff et al., 2010 (IV safety study)",
          href: "https://pubmed.ncbi.nlm.nih.gov/20536472/",
        },
      },
      {
        text: "The role of thymosin β4 in cell migration and blood vessel growth raises a theoretical concern about tumor growth. These mechanisms alone do not demonstrate a cancer risk in people.",
        source: {
          label: "Goldstein et al., 2012 (Expert Opin Biol Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/22074294/",
        },
      },
      {
        text: "A separately registered RGN-259 trial in neurotrophic keratopathy is complete. Its registry has no posted results.",
        source: {
          label: "ClinicalTrials.gov – neurotrophic keratopathy",
          href: "https://clinicaltrials.gov/study/NCT05555589",
        },
      },
      {
        text: "The registered cardiovascular study of TB-500 concerns a seven-residue fragment and has no posted results. Findings for the full-length peptide cannot establish the fragment’s safety.",
        source: {
          label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)",
          href: "https://clinicaltrials.gov/study/NCT07487363",
        },
      },
    ],
    contraindications: [
      {
        text: "A history of cancer, in a trial of injections after a heart attack.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – thymosin beta-4 injected after a heart attack (NCT05984134)",
          href: "https://clinicaltrials.gov/study/NCT05984134",
        },
      },
      {
        text: "Severe liver or kidney dysfunction, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – thymosin beta-4 injected after a heart attack (NCT05984134)",
          href: "https://clinicaltrials.gov/study/NCT05984134",
        },
      },
      {
        text: "A severe heart rhythm problem that cannot be corrected, or very high blood pressure despite treatment, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – thymosin beta-4 injected after a heart attack (NCT05984134)",
          href: "https://clinicaltrials.gov/study/NCT05984134",
        },
      },
      {
        text: "A significant history of allergy, especially to protein or biologic medicines, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – thymosin beta-4 injected after a heart attack (NCT05984134)",
          href: "https://clinicaltrials.gov/study/NCT05984134",
        },
      },
      {
        text: "Pregnancy, breastfeeding or plans to become pregnant, in a trial of eye drops.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – ARISE-3 (NCT03937882), posted results",
          href: "https://clinicaltrials.gov/study/NCT03937882",
        },
      },
      {
        text: "An eye infection or active eye inflammation, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – ARISE-3 (NCT03937882), posted results",
          href: "https://clinicaltrials.gov/study/NCT03937882",
        },
      },
    ],
    faqs: [
      {
        q: "Is thymosin β4 the same as TB-500?",
        a: "No. Thymosin β4 contains 43 residues. The TB-500 study concerns a seven-residue fragment. Its registration does not establish clinical benefit.",
      },
      {
        q: "Did the dry-eye studies show benefit?",
        a: "The phase 2 study found improvements on some secondary measures. ARISE-3 reported similar average changes in both groups. Similar averages alone do not prove equivalence.",
      },
    ],
    openQuestions: [
      "How does longer systemic exposure affect safety?",
      "Which changes in corneal staining correspond to relief that patients notice?",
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
        text: "ARISE-3 enrolled 700 people and reported primary outcomes for 699. Mean changes with RGN-259 versus placebo were −0.41 versus −0.46 for inferior corneal staining and −0.4 versus −0.4 for ocular discomfort.",
        tier: 2,
        source: {
          label: "ClinicalTrials.gov – ARISE-3 (NCT03937882), posted results",
          href: "https://clinicaltrials.gov/study/NCT03937882",
        },
      },
      // Weak: labeled phase 3, but with 18 people.
      {
        text: "In a phase 3 trial of 18 people with neurotrophic keratopathy, a corneal nerve disease, eye drops led to complete healing at four weeks in 6 of 10 people versus 1 of 8 on placebo. The difference was not statistically significant (P = 0.066).",
        tier: 2,
        source: {
          label: "Sosne et al., 2022 (Int J Mol Sci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36613994/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Replaced the “Phase 3 ongoing” claim with ARISE-3’s posted Phase 3 results (no difference from placebo) and noted the completed neurotrophic keratopathy Phase 3 (NCT05555589, no results posted)." },
      { date: C1A_REVIEW, note: "Corrected the FAQ to distinguish TB-500 trial registration from published outcomes." },
      { date: HEALTH_REVIEW, id: "iv-volunteers", note: "Added the IV volunteer study and distinguished ARISE-3 enrollment from primary outcome counts." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that an injection trial and an eye drop trial excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
    ],
  },
  {
    slug: "dihexa",
    name: "Dihexa",
    aka: ["PNB-0408", "N-hexanoic-Tyr-Ile-(6)-aminohexanoic amide"],
    class: "Angiotensin IV analog",
    hook: "The journal retracted a key paper on Dihexa’s proposed mechanism.",
    summary:
      "The original rat study carries a notice of concern. In 2025 the journal retracted a different paper on how Dihexa might affect brain cells. An independent mouse study reported better spatial learning. In people with Alzheimer’s disease, fosgonimeton, a drug that the body converts to dihexa, did no better than placebo.",
    mechanism:
      "Dihexa is an analog of angiotensin IV. The retracted paper proposed that Dihexa acted through hepatocyte growth factor (HGF) and its receptor, c-Met. The mouse study examined a different question about PI3K/AKT signaling during inflammation.",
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
        "Dihexa remains investigational. FDA’s compounding review specifically addresses Dihexa acetate.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "In a 26-week trial of fosgonimeton, a drug that the body converts to dihexa, 14.2% of people on the drug stopped because of adverse events, against 4.6% on placebo. Most stopped because of injection site reactions. Serious adverse events affected 4.2% on the drug and 6.9% on placebo. The trial cannot establish the safety of other dihexa products.",
        source: {
          label: "Porsteinsson et al., 2025 (LIFT-AD, fosgonimeton)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41393340/",
        },
      },
      {
        text: "FDA found no human exposure data for drug products containing Dihexa acetate by any route. That finding applies to the named ingredient. It cannot establish the safety of other formulations or related molecules.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "The journal retracted the 2014 HGF/c-Met paper after an investigation found falsified or fabricated data. A proposed pathway cannot identify which medicines interact with Dihexa in people.",
        source: {
          label: "Journal retraction, 2025 (Benoist et al., 2014)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40312093/",
        },
      },
      {
        text: "HGF/c-Met signaling plays a role in some cancers. A tumor risk from Dihexa remains hypothetical because its effects on this pathway in people are uncertain. The pathway alone gives no estimate of risk with long-term exposure.",
        source: {
          label: "Yao et al., 2024 (HGF/c-Met and lung cancer)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39201787/",
        },
      },
      {
        text: "Spatial learning and inflammation in mice cannot establish effects on human sexual function, fertility, pregnancy or transfer into breast milk.",
        source: {
          label: "Sun et al., 2021 (Brain Sci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34827486/",
        },
      },
    ],
    contraindications: [
      {
        text: "A malignant tumor within three years, in a trial of fosgonimeton, a drug that the body converts to dihexa.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – fosgonimeton in Alzheimer's disease, LIFT-AD (NCT04488419)",
          href: "https://clinicaltrials.gov/study/NCT04488419",
        },
      },
      {
        text: "A recent heart attack or unstable angina, or a significant heart rhythm or heart muscle problem, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – fosgonimeton in Alzheimer's disease, LIFT-AD (NCT04488419)",
          href: "https://clinicaltrials.gov/study/NCT04488419",
        },
      },
      {
        text: "High blood pressure, or low blood pressure with symptoms, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – fosgonimeton in Alzheimer's disease, LIFT-AD (NCT04488419)",
          href: "https://clinicaltrials.gov/study/NCT04488419",
        },
      },
      {
        text: "Reduced kidney function or liver impairment, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – fosgonimeton in Alzheimer's disease, LIFT-AD (NCT04488419)",
          href: "https://clinicaltrials.gov/study/NCT04488419",
        },
      },
      {
        text: "Severe depression, significant suicide risk or recent psychosis, in the same trial.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – fosgonimeton in Alzheimer's disease, LIFT-AD (NCT04488419)",
          href: "https://clinicaltrials.gov/study/NCT04488419",
        },
      },
    ],
    faqs: [
      {
        q: "Has dihexa been tested in people?",
        a: "Not directly in any trial we found. Trials have tested fosgonimeton, which is dihexa with a phosphate group attached. The body removes that group. The largest trial enrolled people with Alzheimer’s disease and missed its primary and secondary endpoints.",
      },
      {
        q: "Did the journal retract the rat study?",
        a: "The journal issued a notice of concern about the 2013 rat study in 2021. The 2025 retraction applies to the separate 2014 mechanism paper.",
      },
      {
        q: "What did the independent mouse study measure?",
        a: "Researchers tested how mice navigated a water maze and measured inflammatory markers in brain tissue. These findings cannot show whether Dihexa slows cognitive decline in people.",
      },
    ],
    openQuestions: [
      "Can an independent group reproduce the proposed effect on HGF and c-Met?",
      "How would a controlled study distinguish sustained cognitive benefit from a short-term test result?",
    ],
    tags: ["neuro", "nootropic", "frontier", "investigational"],
    claims: [
      // A related drug that the body converts to dihexa, so Tier 2 and not Tier 1.
      {
        text: "In a phase 2/3 trial, people with mild-to-moderate Alzheimer’s disease took fosgonimeton, a drug that the body converts to dihexa. At 26 weeks it did no better than placebo on the primary or secondary endpoints.",
        tier: 2,
        source: {
          label: "Porsteinsson et al., 2025 (LIFT-AD, fosgonimeton)",
          href: "https://pubmed.ncbi.nlm.nih.gov/41393340/",
        },
      },
      {
        text: "McCoy and colleagues reported better performance in rat memory tests. The journal later issued a notice of concern about this study.",
        tier: 3,
        source: {
          label: "McCoy et al., 2013 (J Pharmacol Exp Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23055539/",
        },
      },
      {
        text: "The 2021 Notice of Concern applies to the rat study by McCoy and colleagues published in 2013.",
        tier: 4,
        source: {
          label: "Journal Notice of Concern, 2021 (McCoy et al., 2013)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34551989/",
        },
      },
      {
        text: "In 2025 the journal retracted the 2014 paper linking Dihexa’s proposed cognitive effects to HGF/c-Met activation.",
        tier: 4,
        source: {
          label: "Journal retraction, 2025 (Benoist et al., 2014)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40312093/",
        },
      },
      {
        text: "An independent group reported better spatial learning and lower levels of inflammatory markers in APP/PS1 mice, a model of Alzheimer’s disease.",
        tier: 3,
        source: {
          label: "Sun et al., 2021 (Brain Sci)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34827486/",
        },
      },
    ],
    updated: "2026-12-25",
    reviewed: "2026-12-25",
    changelog: [
      { date: "2026-10-01", note: "Entry added." },
      { date: DEC_REVIEW, note: "Re-checked: no US approval (Drugs@FDA) and no EU authorization (EMA register); no new published human trial since the last review." },
      { date: C3B_REVIEW, id: "journal-notices", note: "Separated the two journal notices from the independent mouse study. Scoped FDA’s exposure finding to Dihexa acetate." },
      { date: "2026-12-21", note: "Copy edited: deck rewritten as an evidence position, summary reordered, US spelling. No claim, tier, source or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed people that a trial of fosgonimeton, which the body converts to dihexa, excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-25", note: "Added the LIFT-AD trial of fosgonimeton, which the body converts to dihexa. The entry now cites human evidence, so its strongest tier moves from 3 to 2. The trial found no benefit over placebo. Signed off by the site editor." },
    ],
  },
  // ── Mitochondrial peptides, sleep and reproduction (added December 2026) ──
  // SS-31: the approval and the trials point in different directions. The
  // accelerated approval is a regulatory fact (Tier 1 by provenance). The Tier 1
  // research claim is a phase 3 trial that missed both primary endpoints.
  {
    slug: "ss-31",
    name: "SS-31",
    aka: ["Elamipretide", "Forzinity", "MTP-131", "Bendavia"],
    class: "Mitochondria-targeting tetrapeptide",
    hook: "FDA-approved for Barth syndrome; a phase 3 muscle trial missed its goals.",
    summary:
      "SS-31 is the research name for elamipretide, which the FDA approved in 2025 for Barth syndrome, a rare genetic disease of mitochondria. The accelerated approval rests on knee strength measured without a placebo group. Randomized trials in Barth syndrome, mitochondrial myopathy and dry macular degeneration missed their primary endpoints.",
    mechanism:
      "SS-31 binds cardiolipin, a fat in the inner membrane of mitochondria. In rats with interrupted kidney blood flow, it protected the membrane folds where cells make ATP. The label describes the same target. Binding a target does not show that patients feel or function better.",
    sequence: {
      residues: "D-Arg-2,6-dimethyl-Tyr-Lys-Phe-NH₂",
      note: "Four residues with a D-arginine, a modified tyrosine and a C-terminal amide. Plain one-letter code cannot represent it.",
      source: {
        label: "FDA label – Forzinity, 2026 (DailyMed)",
        href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
      },
    },
    regulatory: {
      status: "approved",
      detail:
        "FDA granted Forzinity accelerated approval in 2025 to improve muscle strength in people with Barth syndrome who weigh at least 30 kg. The label says continued approval may depend on a confirmatory trial. The indication does not include aging, fatigue or other mitochondrial diseases.",
      source: {
        label: "FDA label – Forzinity, 2026 (DailyMed)",
        href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
      },
    },
    safety: [
      {
        text: "All 12 participants in the placebo-controlled Barth syndrome trial had an injection-site reaction with elamipretide, compared with eight of 12 on placebo. Redness, pain, hardening and itching were the most common.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "The label warns of serious allergic reactions that required emergency treatment. Reactions began minutes to months after treatment started. Serious hypersensitivity to elamipretide or any ingredient is a contraindication.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "Forzinity contains benzyl alcohol and is not approved for newborns. Intravenous drugs containing this preservative have caused fatal reactions in premature and low-birth-weight infants.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "Eosinophils, a type of white blood cell, often rose when exposure lasted 30 days or more. Counts peaked at around 90 days, then returned to baseline with continued exposure or after stopping. The label reports no related symptoms.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "Ten people entered the open-label extension in Barth syndrome and eight reached week 168. A group this small cannot rule out uncommon long-term harms. Carcinogenicity studies have not been conducted.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "The label has no data on use in pregnancy or breastfeeding because Barth syndrome is unlikely to affect females. Studies in pregnant rats and rabbits found no adverse developmental effects.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "Short interaction studies found no meaningful effect on aspirin or clopidogrel. In laboratory tests, elamipretide did not inhibit the main CYP enzymes but did inhibit MATE1, a kidney transporter. Drug exposure rose as kidney function fell.",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "In the 48-week eye trial, 86% of participants on elamipretide and 71% on placebo reported adverse events. Injection-site reactions were the most common.",
        source: {
          label: "Ehlers et al., 2025 (Ophthalmol Sci, ReCLAIM-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39605874/",
        },
      },
    ],
    contraindications: [
      {
        text: "Serious hypersensitivity to elamipretide or any ingredient in the product.",
        basis: "label",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
    ],
    faqs: [
      {
        q: "Is SS-31 the same molecule as Forzinity?",
        a: "Yes. SS-31 is the research name for elamipretide, the active ingredient in Forzinity. The FDA approval covers that product. It says nothing about the identity or purity of material labeled SS-31 for research.",
      },
      {
        q: "Does the approval show that SS-31 slows aging?",
        a: "No. The approval concerns muscle strength in Barth syndrome. In 39 healthy older adults, one infusion briefly raised muscle energy capacity but did not improve fatigue resistance.",
      },
    ],
    openQuestions: [
      "Would the gains in knee strength seen in Barth syndrome hold up against a placebo group followed for just as long?",
      "Does slower loss of the ellipsoid zone in dry macular degeneration lead to better vision years later?",
    ],
    tags: ["mitochondrial", "longevity", "approved"],
    claims: [
      {
        text: "FDA granted accelerated approval for Barth syndrome based on knee extensor strength, an intermediate endpoint.",
        tier: 1,
        kind: "regulatory",
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      // Tier 1 grades the design. The result is negative.
      {
        text: "The phase 3 MMPOWER-3 trial in 218 people with primary mitochondrial myopathy missed both primary endpoints. At 24 weeks, walking distance and fatigue did not differ significantly from placebo.",
        tier: 1,
        source: {
          label: "Karaa et al., 2023 (Neurology, MMPOWER-3)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37268435/",
        },
      },
      {
        text: "In a randomized crossover trial of 12 people with Barth syndrome, neither primary endpoint was met. The trial measured walking distance and fatigue.",
        tier: 2,
        source: {
          label: "Reid Thompson et al., 2021 (Genet Med, TAZPOWER)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33077895/",
        },
      },
      // Weak: this uncontrolled finding in ten people is the basis for approval.
      {
        text: "Knee extensor strength did not increase during the randomized Barth syndrome trial. It increased during the open-label extension, which had no placebo group.",
        tier: 2,
        source: {
          label: "FDA label – Forzinity, 2026 (DailyMed)",
          href: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=146bf34c-76f2-48db-ac07-fb29cce2cd75",
        },
      },
      {
        text: "In 176 people with dry macular degeneration, the phase 2 ReCLAIM-2 trial missed both primary endpoints. Loss of the ellipsoid zone, a marker of photoreceptor damage, was slower than with placebo on an additional measure.",
        tier: 2,
        source: {
          label: "Ehlers et al., 2025 (Ophthalmol Sci, ReCLAIM-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39605874/",
        },
      },
      {
        text: "In 71 people with heart failure, four weeks of treatment did not significantly change left ventricular volume compared with placebo.",
        tier: 2,
        source: {
          label: "Butler et al., 2020 (J Card Fail)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32068002/",
        },
      },
      {
        text: "In aged mice, eight weeks of SS-31 restored mitochondrial energy production in muscle and improved treadmill endurance.",
        tier: 3,
        source: {
          label: "Campbell et al., 2019 (Free Radic Biol Med)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30597195/",
        },
      },
      {
        text: "SS-31 bound cardiolipin and protected mitochondrial membranes in rats with interrupted kidney blood flow.",
        tier: 3,
        source: {
          label: "Birk et al., 2013 (J Am Soc Nephrol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/23813215/",
        },
      },
      // Open: registration is not a result.
      {
        text: "The phase 3 ReNEW trial in dry macular degeneration enrolled 313 people. The registry lists no posted results.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – ReNEW Phase 3 (NCT06373731)",
          href: "https://clinicaltrials.gov/study/NCT06373731",
        },
      },
      // Open: registration is not a result.
      {
        text: "A randomized trial in Barth syndrome is recruiting and plans to assess its primary endpoint at 72 weeks.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – 4TAZPower (NCT07531251)",
          href: "https://clinicaltrials.gov/study/NCT07531251",
        },
      },
      {
        text: "In the phase 2 MMPOWER-2 crossover trial of 30 people with primary mitochondrial myopathy, walking distance did not differ significantly from placebo after four weeks. Participants reported less fatigue, a finding the phase 3 trial did not confirm.",
        tier: 2,
        source: {
          label: "Karaa et al., 2020 (MMPOWER-2)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32096613/",
        },
      },
      {
        text: "In 12 people with Leber hereditary optic neuropathy, elamipretide eye drops did not significantly improve visual acuity over 52 weeks. The trial missed its primary efficacy endpoint.",
        tier: 2,
        source: {
          label: "Karanjia et al., 2024 (Ophthalmology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/37923251/",
        },
      },
      {
        text: "In the phase 2a EMBRACE STEMI trial, an infusion during heart attack treatment did not significantly reduce the size of the damaged area compared with placebo.",
        tier: 2,
        source: {
          label: "Gibson et al., 2016 (EMBRACE STEMI)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26586786/",
        },
      },
      {
        text: "In 36 people with primary mitochondrial myopathy, five days of the highest dose added 64.5 m to a six-minute walk versus 20.4 m with placebo. The main comparison was not statistically significant (P = 0.053).",
        tier: 2,
        source: {
          label: "Karaa et al., 2018 (MMPOWER)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29500292/",
        },
      },
      {
        text: "In 39 healthy older adults, one infusion raised a measure of muscle energy capacity right after treatment. The effect was gone by day 7, and resistance to fatigue did not improve.",
        tier: 2,
        source: {
          label: "Roshanravan et al., 2021 (PLoS One)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34264994/",
        },
      },
      // Weak: eight people against historical controls.
      {
        text: "At 64 weeks, eight people from the Barth syndrome extension had improved their six-minute walk by 79.7 m more than 19 untreated patients from past records. The groups were not randomized.",
        tier: 2,
        source: {
          label: "Hornby et al., 2022 (natural history comparison)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36056411/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-12-24", id: "approval-basis", note: "Entry added. Checked the Forzinity label, five trial reports and two registrations. Separated the approval, which rests on an open-label extension, from the randomized results. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the label’s contraindications separately. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
      { date: "2026-12-26", note: "Added missing human studies, including one in older adults, and updated the aging answer." },
    ],
  },
  // Humanin: thin evidence. The Tier 2 claims measured natural humanin levels in
  // people. No cited study gave humanin to a person. Many animal results come
  // from HNG, a more potent analog, and cannot be assumed for native humanin.
  {
    slug: "humanin",
    name: "Humanin",
    aka: ["HN"],
    class: "Mitochondrial-derived peptide",
    hook: "Human studies measured natural levels; none cited here gave humanin as treatment.",
    summary:
      "Humanin is a small peptide linked to mitochondrial DNA. Researchers have measured natural levels in people and tested humanin or its analogs in cells and animals. No study cited here gave humanin to people, so its effects as a treatment are unknown.",
    mechanism:
      "Humanin was found in a search for genes that protect nerve cells from proteins linked to Alzheimer’s disease. In rodents, infusion into the brain improved insulin sensitivity through a signaling protein called STAT3. The same protection against cell death can also shield tumor cells, as an experiment in mice with breast cancer showed.",
    sequence: {
      residues: "MAPRGFSCLLLLTSEIDLPVKRRA",
      note: "A 24-residue peptide. HNG, used in many animal studies, replaces the serine at position 14 with glycine and is a different molecule.",
      source: {
        label: "UniProt – humanin (Q8IVG9)",
        href: "https://www.uniprot.org/uniprotkb/Q8IVG9/entry",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Humanin is not an FDA-approved medicine. The registered study cited here measured humanin in people having heart surgery and did not give it to them. Our review of ClinicalTrials.gov on December 24, 2026 found no trial testing humanin as a treatment.",
      source: {
        label: "ClinicalTrials.gov – Humanin and cardiac surgery (NCT03431844)",
        href: "https://clinicaltrials.gov/study/NCT03431844",
      },
    },
    safety: [
      {
        text: "In mice with triple-negative breast tumors, humanin sped up tumor growth, promoted lung metastases and weakened the effect of chemotherapy. The authors urged caution about using it to treat degenerative disease. Cancer risk in people is unknown.",
        source: {
          label: "Moreno Ayala et al., 2020 (Sci Rep)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32444831/",
        },
      },
      {
        text: "No study cited here reports adverse events from giving humanin to people. The exercise study measured blood levels before and shortly after a single session, so it cannot describe long-term safety.",
        source: {
          label: "von Walden et al., 2021 (J Appl Physiol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34351816/",
        },
      },
      {
        text: "Among people on hemodialysis, both very low and very high natural levels tracked with worse outcomes. That pattern gives no support for assuming that more humanin is better.",
        source: {
          label: "Bolignano et al., 2024 (J Nephrol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39102184/",
        },
      },
      {
        text: "The mouse and cell experiments on cognition did not test pregnancy, breastfeeding or human fertility. Effects on reproduction remain unknown.",
        source: {
          label: "Yen et al., 2018 (Sci Rep)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30242290/",
        },
      },
      {
        text: "A humanin analog lowered blood glucose in diabetic rats. Whether humanin would add to the effect of glucose-lowering medicines in people is untested.",
        source: {
          label: "Muzumdar et al., 2009 (PLoS One)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19623253/",
        },
      },
    ],
    contraindications: [
      {
        text: "Who should not use humanin. We found no product label or registered trial of humanin that says.",
        basis: "unresolved",
        source: "[CITATION NEEDED: a product label or trial record that says who should not use humanin]",
      },
    ],
    faqs: [
      {
        q: "Has humanin been tested as a treatment in people?",
        a: "We found no such trial. The human studies cited here measured humanin that the body made on its own.",
      },
      {
        q: "Is HNG the same as humanin?",
        a: "No. HNG differs by one amino acid and is more potent in laboratory tests. Results with HNG cannot be assumed for humanin.",
      },
    ],
    openQuestions: [
      "Does low humanin contribute to age-related disease, or does it only mark that disease is present?",
      "Can humanin protect healthy cells without also protecting tumor cells?",
    ],
    tags: ["mitochondrial", "longevity", "investigational"],
    claims: [
      // Weak: human data on natural levels, not on humanin as a treatment.
      {
        text: "In a randomized study of 30 people, natural humanin levels in blood rose after one session of endurance exercise but not after resistance exercise. Participants did not receive humanin.",
        tier: 2,
        source: {
          label: "von Walden et al., 2021 (J Appl Physiol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/34351816/",
        },
      },
      // Weak: a small pilot cohort, association only.
      {
        text: "Among 94 people on hemodialysis, very low and very high humanin levels both tracked with more deaths and cardiovascular events. The study was observational.",
        tier: 2,
        source: {
          label: "Bolignano et al., 2024 (J Nephrol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/39102184/",
        },
      },
      {
        text: "The analog HNG improved some measures of memory in aged mice. In separate human cohorts, a genetic variant linked to lower humanin levels tracked with faster cognitive aging.",
        tier: 3,
        source: {
          label: "Yen et al., 2018 (Sci Rep)",
          href: "https://pubmed.ncbi.nlm.nih.gov/30242290/",
        },
      },
      {
        text: "The analog HNG improved metabolic measures in middle-aged mice. Raising humanin production lengthened lifespan in worms.",
        tier: 3,
        source: {
          label: "Yen et al., 2020 (Aging)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32575074/",
        },
      },
      {
        text: "Humanin infused into the brain improved insulin sensitivity in rodents.",
        tier: 3,
        source: {
          label: "Muzumdar et al., 2009 (PLoS One)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19623253/",
        },
      },
      {
        text: "Humanin prevented death of cultured nerve cells exposed to genes and proteins linked to Alzheimer’s disease.",
        tier: 3,
        source: {
          label: "Hashimoto et al., 2001 (PNAS)",
          href: "https://pubmed.ncbi.nlm.nih.gov/11371646/",
        },
      },
      {
        text: "Humanin accelerated tumor growth in a mouse model of triple-negative breast cancer.",
        tier: 3,
        source: {
          label: "Moreno Ayala et al., 2020 (Sci Rep)",
          href: "https://pubmed.ncbi.nlm.nih.gov/32444831/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-12-24", id: "human-exposure", note: "Entry added. Checked seven papers and the trial registry. Separated studies of natural humanin levels from experiments that gave humanin or its analog HNG to animals. Signed off by the site editor." },
      { date: "2026-12-25", note: "Stated that no record we found says who should not use it. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Clarified that the mouse memory result came from the analog HNG, not humanin." },
    ],
  },
  // DSIP: thin and dated evidence. The controlled insomnia studies enrolled 16
  // people or fewer where the abstract gives a number, and they disagree. Its
  // natural origin is also unresolved.
  {
    slug: "dsip",
    name: "DSIP",
    aka: ["Emideltide", "Delta sleep-inducing peptide"],
    class: "Sleep-research nonapeptide",
    hook: "Small insomnia studies, all decades old, disagree on whether DSIP improves sleep.",
    summary:
      "DSIP is a nine-residue peptide isolated from rabbit blood in 1977. Small insomnia studies reached conflicting results, and two judged the effect too small to matter clinically. Researchers have not identified a gene or receptor for it. A nasal product is registered in Russia, and DSIP has no FDA approval.",
    mechanism:
      "The mechanism is unknown. Infusing DSIP into the brains of rabbits increased slow-wave activity, which gave the peptide its name. A 2006 review noted that no gene, precursor protein or receptor had been isolated, and called the evidence for a role in sleep weak.",
    sequence: {
      residues: "WAGGDASGE",
      note: "Nine unmodified residues, as reported from rabbit blood in 1977.",
      source: {
        label: "Schoenenberger and Monnier, 1977 (PNAS)",
        href: "https://pubmed.ncbi.nlm.nih.gov/265572/",
      },
    },
    regulatory: {
      status: "approved-abroad",
      detail:
        "A nasal product, Deltaran, is registered in Russia. Its instructions describe use alongside other care for alcohol withdrawal and craving, and for stress-related conditions. We read a reprint of them, not an official copy. DSIP is not an FDA-approved medicine. Under the name emideltide, it appears on FDA’s list of bulk substances that may present significant safety risks in compounded drugs. FDA says it lacks enough information to know whether the drug would harm people.",
      source: {
        label: "Russian product instructions – Deltaran nasal solution (RLS reprint)",
        href: "https://www.rlsnet.ru/drugs/deltaran-78384",
      },
    },
    safety: [
      {
        text: "FDA warns that compounded emideltide may provoke immune reactions by some routes. It also flags peptide impurities and difficulty characterizing the ingredient.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "A few patients treated for alcohol or opiate withdrawal reported headaches. The investigators otherwise described tolerance as good. The abstract mentions no placebo group.",
        source: {
          label: "Dick et al., 1984 (Eur Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/6548969/",
        },
      },
      {
        text: "The 16-person insomnia trial gave DSIP on three consecutive days. It cannot establish long-term safety.",
        source: {
          label: "Bes et al., 1992 (Neuropsychobiology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/1299794/",
        },
      },
      {
        text: "The abstract of the 14-person insomnia study does not address pregnancy, breastfeeding or fertility. Effects on reproduction remain unknown.",
        source: {
          label: "Schneider-Helmert, 1987 (Eur Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/3622582/",
        },
      },
      {
        text: "Investigators proposed that DSIP acts on opiate receptors because naloxone reversed its effect in animals. Interactions with opioids, alcohol or sedatives remain unresolved.",
        source: {
          label: "Dick et al., 1984 (Eur Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/6548969/",
        },
      },
      {
        text: "DSIP raised heart rate in people under anesthesia. The study involved 24 women and cannot establish cardiac safety outside that setting.",
        source: {
          label: "Pomfrett et al., 2009 (Eur J Anaesthesiol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19142086/",
        },
      },
    ],
    contraindications: [
      {
        text: "Hypersensitivity to the nasal product sold in Russia.",
        basis: "label",
        source: {
          label: "Russian product instructions – Deltaran nasal solution (RLS reprint)",
          href: "https://www.rlsnet.ru/drugs/deltaran-78384",
        },
      },
      {
        text: "Pregnancy or breastfeeding.",
        basis: "label",
        source: {
          label: "Russian product instructions – Deltaran nasal solution (RLS reprint)",
          href: "https://www.rlsnet.ru/drugs/deltaran-78384",
        },
      },
      {
        text: "Age under 18.",
        basis: "label",
        source: {
          label: "Russian product instructions – Deltaran nasal solution (RLS reprint)",
          href: "https://www.rlsnet.ru/drugs/deltaran-78384",
        },
      },
      {
        text: "A severely slow heart rate. The instructions advise against use.",
        basis: "label",
        source: {
          label: "Russian product instructions – Deltaran nasal solution (RLS reprint)",
          href: "https://www.rlsnet.ru/drugs/deltaran-78384",
        },
      },
    ],
    faqs: [
      {
        q: "Does DSIP cause deep sleep in people?",
        a: "The name comes from brain recordings in rabbits. In one crossover study of people with insomnia, the added sleep was mostly stage 2, a lighter stage.",
      },
      {
        q: "Why do the insomnia studies disagree?",
        a: "They were small and lasted days. In two of them, changes in the placebo group or differences present at baseline could explain part of the result.",
      },
    ],
    openQuestions: [
      "Does the human body make DSIP, and if so, from which gene?",
      "Would the sleep changes reported in the 1980s appear in a larger trial with modern sleep recordings?",
    ],
    tags: ["neuro", "sleep", "approved-abroad"],
    claims: [
      // Weak: eight people per group.
      {
        text: "In a double-blind trial of 16 people with chronic insomnia, sleep efficiency and time to fall asleep improved slightly with DSIP. Subjective sleep quality did not change. The authors considered a major therapeutic benefit unlikely.",
        tier: 2,
        source: {
          label: "Bes et al., 1992 (Neuropsychobiology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/1299794/",
        },
      },
      // Weak: the abstract does not state the sample size.
      {
        text: "In a crossover study of people with insomnia, total sleep was longer with DSIP than with placebo, but the same difference existed at baseline. The authors saw little clinical significance.",
        tier: 2,
        source: {
          label: "Monti et al., 1987 (Int J Clin Pharmacol Res)",
          href: "https://pubmed.ncbi.nlm.nih.gov/3583493/",
        },
      },
      // Weak: positive but small. The later 16-person trial found less.
      {
        text: "In a placebo-controlled study of 14 people with severe chronic insomnia, researchers reported better sleep and daytime alertness over seven nights.",
        tier: 2,
        source: {
          label: "Schneider-Helmert, 1987 (Eur Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/3622582/",
        },
      },
      // Weak: uncontrolled, with staff-rated outcomes.
      {
        text: "Clinicians reported rapid improvement in most evaluable patients among 107 inpatients with alcohol or opiate withdrawal. The abstract mentions no placebo group.",
        tier: 2,
        source: {
          label: "Dick et al., 1984 (Eur Neurol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/6548969/",
        },
      },
      {
        text: "Infusing DSIP into the brains of rabbits increased slow-wave activity.",
        tier: 3,
        source: {
          label: "Schoenenberger and Monnier, 1977 (PNAS)",
          href: "https://pubmed.ncbi.nlm.nih.gov/265572/",
        },
      },
      // Open: no gene, precursor protein or receptor had been isolated.
      {
        text: "A 2006 review called the hypothesis that DSIP is a sleep factor extremely poorly documented.",
        tier: 4,
        source: {
          label: "Kovalzon and Strekalova, 2006 (J Neurochem)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16539679/",
        },
      },
      {
        text: "In a double-blind crossover study of six healthy volunteers, daytime sleep rose 59% over about two hours after a DSIP infusion compared with placebo.",
        tier: 2,
        source: {
          label: "Schneider-Helmert et al., 1981 (healthy volunteers)",
          href: "https://pubmed.ncbi.nlm.nih.gov/6895513/",
        },
      },
      {
        text: "In a randomized study of 24 women under anesthesia, DSIP made anesthesia lighter, not deeper. It also reduced delta waves, the slow brain activity it is named for.",
        tier: 2,
        source: {
          label: "Pomfrett et al., 2009 (Eur J Anaesthesiol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19142086/",
        },
      },
      {
        text: "In eight healthy women, DSIP did not change growth hormone or prolactin levels.",
        tier: 2,
        source: {
          label: "Giusti et al., 1993 (Psychoneuroendocrinology)",
          href: "https://pubmed.ncbi.nlm.nih.gov/8475226/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-12-24", id: "insomnia-studies", note: "Entry added. Checked six papers and the FDA compounding page. Recorded why the insomnia studies disagree and which findings lacked a placebo group. Signed off by the site editor." },
      { date: "2026-12-25", note: "Added Deltaran, a nasal product registered in Russia, and the contraindications in its instructions. The regulatory status changed from research only to approved abroad. The source is a reprint. No claim or tier changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added missing human studies to the evidence record." },
    ],
  },
  // Kisspeptin: human evidence, but from small single-center studies. Most used
  // kisspeptin-54. FDA’s compounding notice concerns kisspeptin-10, a shorter
  // fragment, so results and warnings must name the form.
  {
    slug: "kisspeptin",
    name: "Kisspeptin",
    aka: ["Kisspeptin-54", "Kisspeptin-10", "KP-54", "KP-10", "Metastin"],
    class: "Hypothalamic reproductive peptide",
    hook: "Small trials measured hormones, brain scans and egg maturation; none was pivotal.",
    summary:
      "Kisspeptin prompts the brain to release the hormones that control reproduction. Small trials have tested kisspeptin-54 in fertility treatment, absent periods and low sexual desire. It has no FDA approval, and long-term safety is unknown.",
    mechanism:
      "Kisspeptin activates a receptor called GPR54, or KISS1R, in the hypothalamus. That triggers release of gonadotropin-releasing hormone, which in turn raises luteinizing hormone (LH) and follicle-stimulating hormone (FSH). People with inactivating changes in this receptor may not go through puberty.",
    sequence: {
      residues: "YNWNSFGLRF-NH₂",
      note: "This is kisspeptin-10, the last ten residues of kisspeptin-54, with a C-terminal amide. Most human trials cited here used kisspeptin-54.",
      source: {
        label: "UniProt – KISS1 (Q15726)",
        href: "https://www.uniprot.org/uniprotkb/Q15726/entry",
      },
    },
    regulatory: {
      status: "research-only",
      detail:
        "Kisspeptin is not an FDA-approved medicine. FDA lists kisspeptin-10 among bulk substances that may present significant safety risks in compounded drugs. The listing says FDA has little or no safety information for the proposed routes.",
      source: {
        label: "FDA – Compounding safety risks for bulk drug substances",
        href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
      },
    },
    safety: [
      {
        text: "FDA warns that compounded kisspeptin-10 may provoke immune reactions by some routes. It also flags peptide impurities. The notice does not cover kisspeptin-54, the form used in most trials cited here.",
        source: {
          label: "FDA – Compounding safety risks for bulk drug substances",
          href: "https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks",
        },
      },
      {
        text: "With repeated injections over two weeks, the hormone response to kisspeptin fell sharply in women with absent periods. Each group had five participants.",
        source: {
          label: "Jayasena et al., 2009 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19820030/",
        },
      },
      {
        text: "The longest treatment study cited here lasted eight weeks and reported no adverse effects. Longer-term risks remain unknown.",
        source: {
          label: "Jayasena et al., 2010 (Clin Pharmacol Ther)",
          href: "https://pubmed.ncbi.nlm.nih.gov/20980998/",
        },
      },
      {
        text: "One of 62 women in an IVF trial developed moderate ovarian hyperstimulation syndrome. All participants were at high risk of this complication. The trial was too small to estimate how often it occurs.",
        source: {
          label: "Abbara et al., 2017 (Hum Reprod)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28854728/",
        },
      },
      {
        text: "A current trial excludes women who are pregnant, breastfeeding or trying to conceive. It also excludes people with a history of breast cancer, blood clots, stroke or coronary artery disease. Exclusion does not prove harm.",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "The same trial requires participants to stop medicines that affect reproductive hormones. That leaves interactions with hormonal contraception or hormone therapy unresolved.",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
    ],
    contraindications: [
      {
        text: "Pregnancy, breastfeeding or trying to become pregnant.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "A history of breast cancer.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "A history of blood clots or a clotting disorder.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "A history of coronary artery disease or stroke.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "Undiagnosed abnormal genital bleeding.",
        basis: "trial-exclusion",
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
    ],
    faqs: [
      {
        q: "Are kisspeptin-10 and kisspeptin-54 interchangeable?",
        a: "They share the same final ten residues, but they are different lengths. A trial of one cannot establish the effects or safety of the other.",
      },
      {
        q: "Do the brain scan studies show that kisspeptin treats low desire?",
        a: "No. They measured responses during a single infusion. The trial in men also reported changes in arousal and some behavioral measures. Neither trial tested ongoing treatment.",
      },
    ],
    openQuestions: [
      "How does kisspeptin-54 compare directly with the established triggers used in IVF?",
      "Can any schedule restore regular ovulation in women without the hormone response fading?",
    ],
    tags: ["reproductive", "investigational"],
    claims: [
      {
        text: "In a phase 2 trial of 62 women having IVF, 71% reached the target egg yield after a second injection of kisspeptin-54 and 45% after a second injection of saline. The trial did not compare kisspeptin with an established trigger.",
        tier: 2,
        source: {
          label: "Abbara et al., 2017 (Hum Reprod)",
          href: "https://pubmed.ncbi.nlm.nih.gov/28854728/",
        },
      },
      // Weak: every group received kisspeptin.
      {
        text: "In an open-label trial of 60 women at high risk of ovarian hyperstimulation, eggs matured in 95% after kisspeptin-54. No participant developed moderate or severe hyperstimulation. There was no placebo or standard-trigger group.",
        tier: 2,
        source: {
          label: "Abbara et al., 2015 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/26192876/",
        },
      },
      // Weak: brain imaging is a surrogate, not a symptom outcome.
      {
        text: "A single infusion changed brain responses to sexual images in 32 women with low sexual desire who completed a crossover trial.",
        tier: 2,
        source: {
          label: "Thurston et al., 2022 (JAMA Netw Open)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36287566/",
        },
      },
      // Weak: a single session, with behavior as a secondary measure.
      {
        text: "In a crossover trial completed by 32 men with low sexual desire, one infusion changed brain responses and increased penile tumescence compared with placebo.",
        tier: 2,
        source: {
          label: "Mills et al., 2023 (JAMA Netw Open)",
          href: "https://pubmed.ncbi.nlm.nih.gov/36735255/",
        },
      },
      {
        text: "Kisspeptin-54 raised LH, FSH and testosterone in six healthy men during a placebo-controlled crossover study.",
        tier: 2,
        source: {
          label: "Dhillo et al., 2005 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/16174713/",
        },
      },
      {
        text: "In a small placebo-controlled study of healthy men, daily eight-hour infusions of kisspeptin-10 still raised LH after 12 days. Continuous infusion for five days did not keep LH or FSH above placebo.",
        tier: 2,
        source: {
          label: "Yeung et al., 2026 (Eur J Endocrinol)",
          href: "https://pubmed.ncbi.nlm.nih.gov/42549827/",
        },
      },
      {
        text: "In women with absent periods, LH rose after the first injection. The response was much smaller after two weeks of repeated injections.",
        tier: 2,
        source: {
          label: "Jayasena et al., 2009 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/19820030/",
        },
      },
      // Human genetics and a mouse model, not a test of treatment.
      {
        text: "Changes that disable the kisspeptin receptor prevented normal puberty in affected people and in mice.",
        tier: 3,
        source: {
          label: "Seminara et al., 2003 (NEJM)",
          href: "https://pubmed.ncbi.nlm.nih.gov/14573733/",
        },
      },
      // Open: registration is not a result.
      {
        text: "A phase 2 trial in hypothalamic amenorrhea is recruiting. It has a single group and will measure LH pulses over two weeks.",
        tier: 4,
        source: {
          label: "ClinicalTrials.gov – Kisspeptin in hypothalamic amenorrhea (NCT07224438)",
          href: "https://clinicaltrials.gov/study/NCT07224438",
        },
      },
      {
        text: "In a placebo-controlled crossover study, kisspeptin-54 nasal spray raised LH in healthy men and women and in women with absent periods. The study measured hormones, not fertility.",
        tier: 2,
        source: {
          label: "Mills et al., 2025 (EBioMedicine)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40215751/",
        },
      },
      {
        text: "In a crossover trial of 95 healthy adults, one kisspeptin-54 infusion did not significantly change anxiety, cortisol, blood pressure or heart rate compared with placebo.",
        tier: 2,
        source: {
          label: "Mills et al., 2025 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/40036336/",
        },
      },
      {
        text: "In 53 women having IVF, one injection of kisspeptin-54 prompted egg maturation, and 23% had a clinical pregnancy. There was no comparison group.",
        tier: 2,
        source: {
          label: "Jayasena et al., 2014 (J Clin Invest)",
          href: "https://pubmed.ncbi.nlm.nih.gov/25036713/",
        },
      },
      {
        text: "In a small pilot study of women with polycystic ovary syndrome, kisspeptin-54 raised LH slightly and two women ovulated. The others had little or no lasting follicle response.",
        tier: 2,
        source: {
          label: "Romero-Ruiz et al., 2019 (Hum Reprod)",
          href: "https://pubmed.ncbi.nlm.nih.gov/31820802/",
        },
      },
      {
        text: "In 27 healthy men, one kisspeptin infusion did not change appetite or brain responses to food images compared with placebo.",
        tier: 2,
        source: {
          label: "Yang et al., 2021 (J Clin Endocrinol Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/33075807/",
        },
      },
      {
        text: "In 15 healthy men, kisspeptin increased insulin release after intravenous glucose. It did not change appetite or food intake.",
        tier: 2,
        source: {
          label: "Izzi-Engbeaya et al., 2018 (Diabetes Obes Metab)",
          href: "https://pubmed.ncbi.nlm.nih.gov/29974637/",
        },
      },
    ],
    updated: "2026-12-26",
    reviewed: "2026-12-26",
    changelog: [
      { date: "2026-12-24", id: "trial-endpoints", note: "Entry added. Checked eight papers, one registration and the FDA compounding page. Distinguished kisspeptin-54, used in most trials, from kisspeptin-10, named in the FDA listing. Signed off by the site editor." },
      { date: "2026-12-25", note: "Listed the people that trials excluded for safety reasons. No claim, tier or figure changed. Signed off by the site editor." },
      { date: "2026-12-26", note: "Added human trials missing from the evidence record." },
      { date: "2026-12-26", note: "Added major human trials missing from the evidence record." },
    ],
  },
];

export function getPeptide(slug: string): Peptide | undefined {
  return peptides.find((p) => p.slug === slug);
}
