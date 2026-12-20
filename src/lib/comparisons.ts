import { halfLives, reviews, type Review } from "../../data/reviews";
import { getPeptide, type FAQ, type Peptide, type Source } from "./peptides";

/**
 * Head-to-head comparisons. Editorial, but held to the same rule as the
 * catalog: every point of difference cites a fixed record. Most sources are
 * looked up from the two monographs by label so the pages can never cite
 * something the monographs don't, and a new record is written out in full.
 */
export type Difference = {
  aspect: string;
  a: string;
  b: string;
  source?: Source;
  second?: Source;
};

export type Comparison = Review & {
  slug: string;
  differences: Difference[];
  sources: Source[];
  faqs?: FAQ[];
  updated: string;
};

/** A source already cited in a monograph, found by a fragment of its label. */
function fromCatalog(slug: string, label: string): Source {
  const p = getPeptide(slug);
  if (!p) throw new Error(`comparisons: unknown peptide "${slug}"`);
  const all: (Source | undefined)[] = [
    ...p.claims.map((c) => c.source),
    p.regulatory?.source,
    ...(p.safety ?? []).map((s) => s.source),
    p.sequence?.source,
  ];
  const hit = all.find((s) => s && s.label.includes(label));
  if (!hit)
    throw new Error(`comparisons: no source matching "${label}" on ${slug}`);
  return hit;
}

const SURMOUNT_5: Source = {
  label: "Aronne et al., 2025 (NEJM, SURMOUNT-5)",
  href: "https://pubmed.ncbi.nlm.nih.gov/40353578/",
};

const direct: Record<string, Source> = {
  "40353578": SURMOUNT_5,
  "9849822": fromCatalog("ipamorelin", "Raun"),
  "35015037": { label: "Rubino et al., 2022 · STEP 8", href: "https://pubmed.ncbi.nlm.nih.gov/35015037/" },
  "26811125": { label: "Ferro et al., 2017 · GHSR1a binding", href: "https://pubmed.ncbi.nlm.nih.gov/26811125/" },
  "42542926": { label: "Biçer et al., 2026 · Achilles tendon repair in rats", href: "https://pubmed.ncbi.nlm.nih.gov/42542926/" },
  "32342318": { label: "Panikratova et al., 2020 · functional connectivity", href: "https://pubmed.ncbi.nlm.nih.gov/32342318/" },
  "28702721": { label: "Slominsky et al., 2017 · behavior in rats", href: "https://pubmed.ncbi.nlm.nih.gov/28702721/" },
};

const earlier: Pick<Comparison, "slug" | "differences" | "faqs">[] = [
  {
    slug: "semaglutide-vs-tirzepatide",
    differences: [
      {
        aspect: "Receptors",
        a: "GLP-1 receptor agonist.",
        b: "Dual GIP and GLP-1 receptor agonist.",
        source: fromCatalog("tirzepatide", "Zepbound"),
        second: fromCatalog("semaglutide", "Wegovy"),
      },
      {
        aspect: "Head-to-head weight loss",
        a: "Mean 13.7% body-weight loss at 72 weeks on the maximum tolerated dose.",
        b: "Mean 20.2% at 72 weeks in the same trial (SURMOUNT-5, open-label, no diabetes).",
        source: SURMOUNT_5,
      },
      {
        aspect: "Cardiovascular outcomes",
        a: "About 20% fewer major adverse cardiovascular events in obesity without diabetes (SELECT).",
        b: "SURMOUNT-5 assessed weight as its primary endpoint.",
        source: fromCatalog("semaglutide", "SELECT"),
        second: SURMOUNT_5,
      },
      {
        aspect: "US weight-management products",
        a: "Wegovy also covers cardiovascular risk reduction in eligible adults. The injection has accelerated approval for noncirrhotic MASH with F2–F3 fibrosis.",
        b: "Zepbound also covers moderate-to-severe obstructive sleep apnea in adults with obesity.",
        source: fromCatalog("tirzepatide", "Zepbound"),
        second: fromCatalog("semaglutide", "Wegovy"),
      },
      {
        aspect: "Safety profile",
        a: "Wegovy has a boxed thyroid warning. Its breastfeeding precaution for tablets concerns the absorption enhancer SNAC.",
        b: "Zepbound has a boxed thyroid warning. Oral hormonal contraception can be less reliable after starting or increasing treatment.",
        source: fromCatalog("tirzepatide", "Zepbound"),
        second: fromCatalog("semaglutide", "Wegovy"),
      },
    ],
    faqs: [
      {
        q: "Is tirzepatide just a stronger semaglutide?",
        a: "Tirzepatide activates two receptors. It produced more weight loss in SURMOUNT-5, which did not compare cardiovascular event rates as its primary outcome.",
      },
      {
        q: "Was the head-to-head trial blinded?",
        a: "No. SURMOUNT-5 randomized participants, but both patients and investigators knew the assigned treatment.",
      },
    ],
  },
  {
    slug: "tirzepatide-vs-retatrutide",
    differences: [
      {
        aspect: "Receptors",
        a: "Dual GIP and GLP-1 receptor agonist.",
        b: "Triple GIP, GLP-1 and glucagon receptor agonist.",
        source: fromCatalog("retatrutide", "Structural insights"),
        second: fromCatalog("tirzepatide", "Zepbound"),
      },
      {
        aspect: "Separate obesity trials",
        a: "Mean 20.9% reduction at 72 weeks on the top dose vs 3.1% on placebo (SURMOUNT-1, Phase 3).",
        b: "Mean 25.0% reduction at 80 weeks in the highest arm versus 3.9% with placebo in TRIUMPH-1 (treatment-regimen estimate).",
        source: fromCatalog("retatrutide", "TRIUMPH-1"),
        second: fromCatalog("tirzepatide", "SURMOUNT-1"),
      },
      {
        aspect: "Evidence stage",
        a: "Pivotal Phase 3 program complete and on the label.",
        b: "TRIUMPH-1 randomized 2,339 adults and published phase 3 outcomes.",
        source: fromCatalog("retatrutide", "TRIUMPH-1"),
        second: fromCatalog("tirzepatide", "Zepbound"),
      },
      {
        aspect: "Status",
        a: "FDA-approved (Mounjaro, Zepbound).",
        b: "Investigational in the cited trial.",
        source: fromCatalog("retatrutide", "TRIUMPH-1"),
        second: fromCatalog("tirzepatide", "Zepbound"),
      },
      {
        aspect: "Open safety questions",
        a: "Characterized on the label: gastrointestinal effects, class thyroid warning.",
        b: "Gastrointestinal events were the most common adverse events in TRIUMPH-1.",
        source: fromCatalog("retatrutide", "TRIUMPH-1"),
        second: fromCatalog("tirzepatide", "Zepbound"),
      },
    ],
    faqs: [
      {
        q: "Does retatrutide beat tirzepatide?",
        a: "The cited phase 3 studies used different durations and enrolled separate groups. Neither trial randomized people between these two drugs.",
      },
    ],
  },
  {
    slug: "cjc-1295-vs-ipamorelin",
    differences: [
      {
        aspect: "Receptor",
        a: "GHRH receptor (a GHRH(1-29) analog).",
        b: "Ghrelin receptor, GHS-R1a.",
        source: fromCatalog("ipamorelin", "Raun"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Duration of action",
        a: "Days. The albumin-binding DAC group gives a half-life of roughly a week.",
        b: "Hours. Terminal half-life about two hours, with a single GH pulse.",
        source: fromCatalog("ipamorelin", "Gobburu"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Human evidence",
        a: "Two short randomized trials reported together in healthy adults.",
        b: "A postoperative trial found no significant improvement in time to the first tolerated meal. FDA separately flags serious events including death in IV research. Causality remains uncertain.",
        source: fromCatalog("ipamorelin", "Beck"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Hormonal selectivity",
        a: "Sustained GH and IGF-1 elevation; pulsatility preserved in the one study that looked.",
        b: "In pigs, GH rose without the ACTH and cortisol increases seen with GHRP-2 and GHRP-6.",
        source: fromCatalog("cjc-1295", "Ionescu"),
        second: fromCatalog("ipamorelin", "Raun"),
      },
      {
        aspect: "The combination",
        a: "No ipamorelin arm in the two cited trials.",
        b: "No CJC-1295 arm in the cited clinical trial.",
        source: fromCatalog("cjc-1295", "Teichman"),
        second: fromCatalog("ipamorelin", "Beck"),
      },
    ],
    faqs: [
      {
        q: "Why are they sold together?",
        a: "Because GHRH analogs and ghrelin mimetics act on different receptors and, in older physiology work on their natural counterparts, the two signals were additive on GH release. That is a reasonable hypothesis. It has not been tested as a product in people.",
      },
    ],
  },
  {
    slug: "bpc-157-vs-tb-500",
    differences: [
      {
        aspect: "What it is",
        a: "A synthetic 15-residue peptide derived from a protective protein in gastric juice.",
        b: "A synthetic, acetylated 7-residue fragment of thymosin β4 (Ac-LKKTETQ).",
        source: fromCatalog("tb-500", "Rahaman"),
      },
      {
        aspect: "Preclinical signal",
        a: "Investigators reported early changes in tendon histology in rats.",
        b: "Mechanical strength improved in the arm called TB-500. The abstract also calls it synthetic thymosin beta-4.",
        source: direct["42542926"],
      },
      {
        aspect: "Human evidence",
        a: "A review identified 16 knee patients, 12 bladder patients and two IV volunteers. Certainty was very low.",
        b: "A registered cardiovascular study does not establish efficacy for tendon repair.",
        source: fromCatalog("bpc-157", "Poolton"),
        second: fromCatalog("tb-500", "ClinicalTrials.gov"),
      },
      {
        aspect: "Known safety",
        a: "The two-person pilot cannot establish long-term safety.",
        b: "FDA flags potential immune reactions to compounded fragments. Long-term safety remains uncertain.",
        source: fromCatalog("tb-500", "Compounding safety"),
        second: fromCatalog("bpc-157", "Safety of intravenous"),
      },
    ],
    faqs: [
      {
        q: "Which has better evidence?",
        a: "The cited tendon experiment used rats. BPC-157 has a small safety pilot and TB-500 has a registered cardiovascular study. Neither establishes human tendon recovery.",
      },
    ],
  },
  {
    slug: "tesamorelin-vs-cjc-1295",
    differences: [
      {
        aspect: "Molecule",
        a: "GHRH(1-44) with an N-terminal trans-3-hexenoic acid group.",
        b: "Modified GHRH(1-29) carrying an albumin-binding DAC group.",
        source: fromCatalog("tesamorelin", "Egrifta"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Duration",
        a: "Daily injection.",
        b: "Half-life of roughly a week; GH and IGF-1 stay raised for days after one dose.",
        source: fromCatalog("cjc-1295", "Teichman"),
        second: fromCatalog("tesamorelin", "Egrifta"),
      },
      {
        aspect: "Human evidence",
        a: "Two Phase 3 randomized trials.",
        b: "Two short randomized trials reported together in healthy adults.",
        source: fromCatalog("tesamorelin", "Egrifta"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Status",
        a: "FDA-approved for visceral fat reduction in HIV-associated lipodystrophy.",
        b: "Investigational in the cited trials.",
        source: fromCatalog("tesamorelin", "Egrifta"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
      {
        aspect: "Known safety",
        a: "Contraindications include pregnancy, active malignancy, pituitary-axis disruption and hypersensitivity. Long-term cardiovascular safety remains uncertain.",
        b: "Transient injection-site reactions, headache and flushing in a small study; no long-term data.",
        source: fromCatalog("tesamorelin", "Egrifta"),
        second: fromCatalog("cjc-1295", "Teichman"),
      },
    ],
  },
  {
    slug: "selank-vs-semax",
    differences: [
      {
        aspect: "Parent peptide",
        a: "Tuftsin (TKPR), an immune tetrapeptide, plus Pro-Gly-Pro.",
        b: "ACTH(4-7), Met-Glu-His-Phe, plus Pro-Gly-Pro.",
        source: fromCatalog("semax", "Dolotov"),
        second: fromCatalog("selank", "Zozulia"),
      },
      {
        aspect: "Proposed mechanism",
        a: "Laboratory studies suggest modulation of GABA receptors.",
        b: "Researchers measured BDNF and TrkB in rat brain tissue.",
        source: fromCatalog("selank", "Vyunova"),
        second: fromCatalog("semax", "Dolotov"),
      },
      {
        aspect: "Clinical study populations",
        a: "62 people with generalized anxiety disorder or neurasthenia.",
        b: "110 people in rehabilitation after ischemic stroke.",
        source: fromCatalog("semax", "Gusev"),
        second: fromCatalog("selank", "Zozulia"),
      },
      {
        aspect: "Strongest evidence",
        a: "A small Russian study comparing it with a benzodiazepine (Tier 4).",
        b: "Russian clinical series in stroke rehabilitation (Tier 4); mechanism in rats (Tier 3).",
        source: fromCatalog("selank", "Zozulia"),
        second: fromCatalog("semax", "Gusev"),
      },
      {
        aspect: "Russian product instructions",
        a: "Nonprescription nasal drops for anxiety. Pregnancy and breastfeeding are contraindications.",
        b: "The 1% nasal drops accompany other care for acute moderate or severe ischemic stroke. Pregnancy and breastfeeding are contraindications.",
        source: fromCatalog("semax", "Russian product instructions"),
        second: fromCatalog("selank", "Russian product instructions"),
      },
    ],
    faqs: [
      {
        q: "Are Selank and Semax the same drug?",
        a: "No. They share a stabilizing tail and a country of origin. Selank derives from tuftsin and Semax from an ACTH fragment. Their clinical studies addressed different conditions.",
      },
    ],
  },
  {
    slug: "bremelanotide-vs-melanotan-ii",
    differences: [
      {
        aspect: "Structure",
        a: "Cyclic heptapeptide ending in a free acid.",
        b: "The same cyclic heptapeptide ending in an amide.",
        source: fromCatalog("bremelanotide", "Vyleesi"),
        second: fromCatalog("melanotan-ii", "Dorr"),
      },
      {
        aspect: "Follow-up",
        a: "After the 24-week trials, 272 of 684 women completed a 52-week open-label extension without a placebo group.",
        b: "The pilot studied three men and did not assess HSDD.",
        source: fromCatalog("bremelanotide", "RECONNECT extension"),
        second: fromCatalog("melanotan-ii", "Dorr"),
      },
      {
        aspect: "Receptor profile",
        a: "Several melanocortin receptors. The mechanism of the clinical effect remains unknown.",
        b: "The pilot recorded pigmentation and spontaneous erections in three men.",
        source: fromCatalog("melanotan-ii", "Dorr"),
        second: fromCatalog("bremelanotide", "Vyleesi"),
      },
      {
        aspect: "Status",
        a: "FDA-approved (Vyleesi, 2019) for acquired, generalized HSDD in premenopausal women.",
        b: "Investigational in the cited pilot.",
        source: fromCatalog("bremelanotide", "Vyleesi"),
        second: fromCatalog("melanotan-ii", "Dorr"),
      },
      {
        aspect: "Known safety",
        a: "Blood pressure can rise temporarily. Contraindications include uncontrolled hypertension and known cardiovascular disease.",
        b: "Separate reports describe muscle breakdown with kidney dysfunction, priapism and melanoma with sunbed exposure. They cannot establish frequency or melanoma causation.",
        source: fromCatalog("melanotan-ii", "MT-II toxicity"),
        second: fromCatalog("bremelanotide", "Vyleesi"),
      },
    ],
    faqs: [
      {
        q: "Can melanotan II be used for the same purpose as bremelanotide?",
        a: "The pigmentation pilot recorded spontaneous erections. A separate crossover study assessed desire in ten men. Neither tested treatment of acquired, generalized HSDD in premenopausal women.",
      },
    ],
  },
];

// The same compound can have different relevant trials for different pairs.
// Index by the fixed record, never a position in the monograph's claims.
const studies: Record<string, [string, string, string]> = {
  "37952131": ["17,604 adults with cardiovascular disease and no diabetes", "SELECT · mean follow-up of 39.8 months", "Major cardiovascular events occurred in 6.5% with semaglutide and 8.0% with placebo."],
  "33567185": ["1,961 adults without diabetes", "STEP 1 · 68 weeks", "Mean weight change of −14.9% with semaglutide and −2.4% with placebo."],
  "35658024": ["2,539 adults without diabetes", "SURMOUNT-1 · 72 weeks", "Mean loss reached 20.9% in the highest tirzepatide arm versus 3.1% with placebo."],
  "42814954": ["2,339 adults with obesity without diabetes", "TRIUMPH-1 · 80 weeks", "The study measured knee pain and sleep apnea severity in the relevant subgroups."],
  "27295427": ["People with type 2 diabetes at high cardiovascular risk", "LEADER · cardiovascular outcomes", "Fewer primary cardiovascular events with liraglutide than placebo over a median of 3.8 years."],
  "34798060": ["706 adults without diabetes", "Phase 2 · 26 weeks plus follow-up", "Mean weight loss ranged from 6.0% to 10.8% across cagrilintide arms in the trial product analysis."],
  "18031173": ["Children with suspected growth hormone deficiency", "Review of diagnostic and growth studies", "A normal response can miss a hypothalamic cause of deficiency."],
  "7559885": ["Children of short stature", "Intravenous stimulation with follow-up testing in selected responders", "All 15 children in the nasal subset had a significant growth hormone response."],
  "7581965": ["Seven of 13 children of short stature", "Oral challenge versus intravenous GHRH", "The investigators reported growth hormone release after oral GHRP-6."],
  "23079545": ["71 adults with pituitary tumors", "Three stimulation tests before surgery", "Specificity was 94.5% against the study’s severe deficiency criterion."],
  "10469018": ["19 patients with possible pituitary disease", "Comparison with insulin-induced hypoglycemia", "Hexarelin performed poorly as a test of cortisol reserve."],
  "11888836": ["Six healthy young men", "24-hour hormone profiles", "Growth hormone pulse mass increased while IGF-1 remained unchanged."],
  "7617137": ["Healthy male controls", "Overnight placebo-controlled sleep recording", "Stage 2 sleep increased while slow-wave sleep was unchanged."],
  "10496658": ["Healthy men in five groups", "Concentration and response modeling", "A single growth hormone pulse followed infusion."],
  "9849822": ["Swine", "Growth hormone and adrenal hormone testing", "Ipamorelin differed from GHRP-2 and GHRP-6 on ACTH and cortisol."],
  "25331030": ["Adults undergoing bowel resection", "Phase 2 · inpatient follow-up", "No significant improvement in time to first tolerated meal."],
};

const anchors: Record<string, [string, string]> = {
  "semaglutide-vs-retatrutide": ["37952131", "42814954"],
  "semaglutide-vs-cagrilintide": ["33567185", "34798060"],
  "tirzepatide-vs-liraglutide": ["35658024", "27295427"],
  "tirzepatide-vs-cagrilintide": ["35658024", "34798060"],
  "sermorelin-vs-ghrp-2": ["18031173", "23079545"],
  "ghrp-2-vs-ghrp-6": ["7559885", "7581965"],
  "ipamorelin-vs-ghrp-2": ["9849822", "23079545"],
  "ipamorelin-vs-ghrp-6": ["25331030", "7617137"],
  "hexarelin-vs-ghrp-2": ["10469018", "23079545"],
  "hexarelin-vs-ghrp-6": ["11888836", "7617137"],
  "hexarelin-vs-ipamorelin": ["11888836", "10496658"],
};

function trialRows(slug: string, find: (key: string) => Source): Difference[] {
  if (slug === "semaglutide-vs-liraglutide" || slug === "liraglutide-vs-cagrilintide") {
    const step = slug === "semaglutide-vs-liraglutide";
    const source = find(step ? "35015037" : "34798060");
    return [
      { aspect: "Trial arm", a: step ? "Weekly semaglutide" : "Daily liraglutide", b: step ? "Daily liraglutide" : "Highest weekly cagrilintide arm", source },
      { aspect: step ? "Mean weight loss at 68 weeks" : "Mean loss at 26 weeks, trial product analysis",
        a: step ? "15.8%" : "9.0%", b: step ? "6.4%" : "10.8%", source },
      step ? { aspect: "GI adverse events", a: "84.1%", b: "82.7%", source }
        : { aspect: "Role in study", a: "Active comparator", b: "One of five dose-finding arms", source },
    ];
  }
  const [a, b] = anchors[slug];
  return ["Population", "Study design", "Observation"].map((aspect, i) => ({
    aspect, a: studies[a][i], b: studies[b][i], source: find(a), second: find(b),
  }));
}

export const comparisons: Comparison[] = reviews.map(review => {
  const slug = review.pair.join("-vs-");
  const pool = review.pair.flatMap(id => {
    const p = getPeptide(id);
    if (!p) throw new Error("Unknown member " + id);
    return [...p.claims, p.sequence, p.regulatory, ...(p.safety ?? [])].map(x => x?.source);
  });
  const find = (key: string) => {
    const ref = direct[key] ?? pool.find(s => s?.href.includes("/" + key));
    if (!ref) throw new Error(slug + ": missing source " + key);
    return ref;
  };
  const prior = earlier.find(c => c.slug === slug);
  const differences = prior?.differences ?? trialRows(slug, find);
  const sources = new Map(review.records.map(key => {
    const s = find(key);
    return [s.href, s];
  }));
  for (const id of review.pair) {
    const life = halfLives[id];
    if (life) {
      const ref = find(life.key);
      sources.set(ref.href, ref);
    }
  }
  for (const d of differences) {
    for (const s of [d.source, d.second]) if (s) sources.set(s.href, s);
  }
  return { ...review, slug, differences, sources: [...sources.values()], updated: review.updated ?? "2026-12-16",
    ...(prior?.faqs ? { faqs: prior.faqs } : {}) };
});

export function getComparison(slug: string): Comparison | undefined {
  return comparisons.find((c) => c.slug === slug);
}

/** Comparisons that feature a peptide, for cross-linking from its monograph. */
export function comparisonsFor(p: Pick<Peptide, "slug">): Comparison[] {
  return comparisons.filter((c) => c.pair.includes(p.slug));
}

/** The two monographs, resolved. Throws at build if a slug is wrong. */
export function pairOf(c: Comparison): [Peptide, Peptide] {
  const [a, b] = c.pair.map((s) => {
    const p = getPeptide(s);
    if (!p) throw new Error(`comparison ${c.slug}: unknown peptide "${s}"`);
    return p;
  });
  return [a, b];
}
