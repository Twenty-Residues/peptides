import { FORZINITY, requireSource } from "../../data/sources";
import { monographReferences } from "./monograph-references";
import { cite, halfLives, narrativeFields, plainText, reviews, type Passage, type Review } from "../../data/reviews";
import { getPeptide, type FAQ, type Peptide, type Source } from "./peptides";

/** Each difference cites a monograph record or an explicit comparison study. */
export type Difference = {
  aspect: string;
  a: string;
  b: string;
  source: Source;
  second?: Source;
};

export type Comparison = Review & {
  slug: string;
  differences: Difference[];
  sources: Source[];
  referenceNumbers: Record<string, number>;
  faqs?: (FAQ & { claims: Passage })[];
};

function fromCatalog(slug: string, key: string): Source {
  const p = getPeptide(slug);
  if (!p) throw new Error(`comparisons: unknown peptide "${slug}"`);
  return requireSource(monographReferences(p), key, slug);
}

const SURMOUNT_5: Source = {
  label: "Aronne et al., 2025 (NEJM, SURMOUNT-5)",
  href: "https://pubmed.ncbi.nlm.nih.gov/40353578/",
};

const direct: Record<string, Source> = {
  "40353578": SURMOUNT_5,
  P62328: fromCatalog("thymosin-beta-4", "P62328"),
  "9849822": fromCatalog("ipamorelin", "9849822"),
  "35015037": { label: "Rubino et al., 2022 · STEP 8", href: "https://pubmed.ncbi.nlm.nih.gov/35015037/" },
  "26811125": { label: "Ferro et al., 2017 · GHSR1a binding", href: "https://pubmed.ncbi.nlm.nih.gov/26811125/" },
  "42542926": fromCatalog("bpc-157", "42542926"),
  "42876687": { label: "Froum et al., 2026 · three dental nerve injury cases", href: "https://pubmed.ncbi.nlm.nih.gov/42876687/" },
  "20101189": { label: "Falutz et al., 2010 · visceral fat in HIV", href: "https://pubmed.ncbi.nlm.nih.gov/20101189/" },
  "1379256": { label: "Corpas et al., 1992 · GHRH(1–29) in older men", href: "https://pubmed.ncbi.nlm.nih.gov/1379256/" },
  "10670585": { label: "Cutuli et al., 2000 · α-MSH peptides and microbes", href: "https://pubmed.ncbi.nlm.nih.gov/10670585/" },
  "19092131": { label: "Rauch et al., 2009 · repeat of the yeast experiment", href: "https://pubmed.ncbi.nlm.nih.gov/19092131/" },
  "21762664": { label: "Koon et al., 2011 · cathelicidin and colitis in mice", href: "https://pubmed.ncbi.nlm.nih.gov/21762664/" },
  "14501183": { label: "Anisimov et al., 2003 · lifespan in mice", href: "https://pubmed.ncbi.nlm.nih.gov/14501183/" },
  "40855115": { label: "Kong et al., 2025 · pancreatic islet aging", href: "https://pubmed.ncbi.nlm.nih.gov/40855115/" },
  "41479572": { label: "Radchenko et al., 2025 · Semax in an Alzheimer’s mouse model", href: "https://pubmed.ncbi.nlm.nih.gov/41479572/" },
  "38489193": { label: "Wells et al., 2024 · Dihexa in a Huntington’s rat model", href: "https://pubmed.ncbi.nlm.nih.gov/38489193/" },
  "24334249": { label: "Schulze et al., 2014 · moles after one melanotan II injection", href: "https://pubmed.ncbi.nlm.nih.gov/24334249/" },
  "33721252": { label: "Arisi et al., 2021 · moles during afamelanotide treatment", href: "https://pubmed.ncbi.nlm.nih.gov/33721252/" },
  "25230094": { label: "Lim et al., 2015 · afamelanotide in vitiligo", href: "https://pubmed.ncbi.nlm.nih.gov/25230094/" },
  "11045725": { label: "Dorr et al., 2000 · tanning in seven volunteers", href: "https://pubmed.ncbi.nlm.nih.gov/11045725/" },
  "28063031": { label: "Minder et al., 2017 · afamelanotide review", href: "https://pubmed.ncbi.nlm.nih.gov/28063031/" },
  "32342318": { label: "Panikratova et al., 2020 · functional connectivity", href: "https://pubmed.ncbi.nlm.nih.gov/32342318/" },
  "28702721": { label: "Slominsky et al., 2017 · behavior in rats", href: "https://pubmed.ncbi.nlm.nih.gov/28702721/" },
};

function faq(q: string, ...claims: Passage) {
  return { q, a: plainText(claims), claims };
}

const earlier: Pick<Comparison, "slug" | "differences" | "faqs">[] = [
  {
    slug: "semaglutide-vs-tirzepatide",
    differences: [
      {
        aspect: "Receptors",
        a: "GLP-1 receptor agonist.",
        b: "Dual GIP and GLP-1 receptor agonist.",
        source: fromCatalog("tirzepatide", "217806"),
        second: fromCatalog("semaglutide", "215256"),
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
        source: fromCatalog("semaglutide", "37952131"),
        second: SURMOUNT_5,
      },
      {
        aspect: "US weight-management products",
        a: "Wegovy also covers cardiovascular risk reduction in eligible adults. The injection has accelerated approval for noncirrhotic MASH with F2–F3 fibrosis.",
        b: "Zepbound also covers moderate-to-severe obstructive sleep apnea in adults with obesity.",
        source: fromCatalog("tirzepatide", "217806"),
        second: fromCatalog("semaglutide", "215256"),
      },
      {
        aspect: "Safety profile",
        a: "Wegovy has a boxed thyroid warning. Its breastfeeding precaution for tablets concerns the absorption enhancer SNAC.",
        b: "Zepbound has a boxed thyroid warning. Oral hormonal contraception can be less reliable after starting or increasing treatment.",
        source: fromCatalog("tirzepatide", "217806"),
        second: fromCatalog("semaglutide", "215256"),
      },
    ],
    faqs: [
      faq(
        "Is tirzepatide just a stronger semaglutide?",
        cite("Tirzepatide activates two receptors.", "217806"),
        cite("It produced more weight loss in SURMOUNT-5, which did not compare cardiovascular event rates as its primary outcome.", "40353578"),
      ),
      faq(
        "Was the head-to-head trial blinded?",
        cite("No. SURMOUNT-5 randomized participants, but both patients and investigators knew the assigned treatment.", "40353578"),
      ),
    ],
  },
  {
    slug: "tirzepatide-vs-retatrutide",
    differences: [
      {
        aspect: "Receptors",
        a: "Dual GIP and GLP-1 receptor agonist.",
        b: "Triple GIP, GLP-1 and glucagon receptor agonist.",
        source: fromCatalog("retatrutide", "PMC11255275"),
        second: fromCatalog("tirzepatide", "217806"),
      },
      {
        aspect: "Separate obesity trials",
        a: "Mean 20.9% reduction at 72 weeks on the top dose vs 3.1% on placebo (SURMOUNT-1, Phase 3).",
        b: "Mean 25.0% reduction at 80 weeks in the highest arm versus 3.9% with placebo in TRIUMPH-1 (treatment-regimen estimate).",
        source: fromCatalog("retatrutide", "42814954"),
        second: fromCatalog("tirzepatide", "35658024"),
      },
      {
        aspect: "Evidence stage",
        a: "Pivotal Phase 3 program complete and on the label.",
        b: "TRIUMPH-1 randomized 2,339 adults and published phase 3 outcomes.",
        source: fromCatalog("retatrutide", "42814954"),
        second: fromCatalog("tirzepatide", "217806"),
      },
      {
        aspect: "Status",
        a: "FDA-approved (Mounjaro, Zepbound).",
        b: "Investigational in the cited trial.",
        source: fromCatalog("retatrutide", "42814954"),
        second: fromCatalog("tirzepatide", "217806"),
      },
      {
        aspect: "Open safety questions",
        a: "Characterized on the label: gastrointestinal effects, class thyroid warning.",
        b: "Gastrointestinal events were the most common adverse events in TRIUMPH-1.",
        source: fromCatalog("retatrutide", "42814954"),
        second: fromCatalog("tirzepatide", "217806"),
      },
    ],
    faqs: [
      faq(
        "Does retatrutide beat tirzepatide?",
        cite("The cited phase 3 studies used different durations and enrolled separate groups. Neither trial randomized people between these two drugs.", "35658024", "42814954"),
      ),
    ],
  },
  {
    slug: "cjc-1295-vs-ipamorelin",
    differences: [
      {
        aspect: "Receptor",
        a: "GHRH receptor (a GHRH(1-29) analog).",
        b: "Ghrelin receptor, GHS-R1a.",
        source: fromCatalog("ipamorelin", "9849822"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Duration of action",
        a: "Days. The albumin-binding DAC group gives a half-life of roughly a week.",
        b: "Hours. Terminal half-life about two hours, with a single GH pulse.",
        source: fromCatalog("ipamorelin", "10496658"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Human evidence",
        a: "Two short randomized trials reported together in healthy adults.",
        b: "A postoperative trial found no significant improvement in time to the first tolerated meal. FDA separately flags serious events including death in IV research. Causality remains uncertain.",
        source: fromCatalog("ipamorelin", "25331030"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Hormonal selectivity",
        a: "Sustained GH and IGF-1 elevation; pulsatility preserved in the one study that looked.",
        b: "In pigs, GH rose without the ACTH and cortisol increases seen with GHRP-2 and GHRP-6.",
        source: fromCatalog("cjc-1295", "17018654"),
        second: fromCatalog("ipamorelin", "9849822"),
      },
      {
        aspect: "The combination",
        a: "No ipamorelin arm in the two cited trials.",
        b: "No CJC-1295 arm in the cited clinical trial.",
        source: fromCatalog("cjc-1295", "16352683"),
        second: fromCatalog("ipamorelin", "25331030"),
      },
    ],
    faqs: [
      faq(
        "Did the cited trials test CJC-1295 and ipamorelin together?",
        cite("The CJC-1295 trials did not include ipamorelin.", "16352683"),
        cite("The postoperative ipamorelin trial did not include CJC-1295 and found no significant improvement in time to the first tolerated meal.", "25331030"),
        cite("These trials cannot establish the benefits or risks of combining them.", "16352683", "25331030"),
      ),
    ],
  },
  {
    slug: "bpc-157-vs-tb-500",
    differences: [
      {
        aspect: "What it is",
        a: "A synthetic 15-residue peptide derived from a protective protein in gastric juice.",
        b: "A synthetic, acetylated 7-residue fragment of thymosin β4 (Ac-LKKTETQ).",
        source: fromCatalog("tb-500", "38382158"),
      },
      {
        aspect: "Preclinical signal",
        a: "In rats, tendon strength and overall tissue scores did not differ significantly from controls.",
        b: "Tendon strength and tissue scores improved in the arm called TB-500. The paper also calls it synthetic thymosin beta-4 and gives no sequence.",
        source: direct["42542926"],
      },
      {
        aspect: "Human evidence",
        a: "A review identified 16 knee patients, 12 bladder patients and two IV volunteers. Certainty was very low.",
        b: "A registered cardiovascular study does not establish efficacy for tendon repair.",
        source: fromCatalog("bpc-157", "42885452"),
        second: fromCatalog("tb-500", "NCT07487363"),
      },
      {
        aspect: "Known safety",
        a: "The two-person pilot cannot establish long-term safety.",
        b: "FDA flags potential immune reactions to compounded fragments. Long-term safety remains uncertain.",
        source: fromCatalog("tb-500", "certain-bulk-drug-substances-use-compounding"),
        second: fromCatalog("bpc-157", "40131143"),
      },
    ],
    faqs: [
      faq(
        "Which has better evidence?",
        cite("The cited tendon experiment used rats.", "42542926"),
        cite("BPC-157 has a small safety pilot and TB-500 has a registered cardiovascular study. Neither establishes human tendon recovery.", "40131143", "NCT07487363"),
      ),
      // No controlled human data exist for the pair. Searched PubMed and
      // ClinicalTrials.gov on 2026-12-24; the stack record has the details.
      faq(
        "Has the “Wolverine” pair of BPC-157 and TB-500 been tested in people?",
        cite("Our search found no controlled human trial of the two together.", "42542926", "34324435"),
        cite("In rats with a repaired Achilles tendon, the pair did no better than either peptide alone. Each test used four tendons per group.", "42542926"),
        cite("Three dental patients received both, mixed with a third peptide, a steroid and a local anesthetic. The report had no control group, so it cannot show what the pair did.", "42876687"),
        cite("A phone survey about knee pain also had no control group. Four of its patients received BPC-157 with thymosin β4, the full-length protein and not the TB-500 fragment.", "34324435"),
      ),
    ],
  },
  {
    slug: "tesamorelin-vs-cjc-1295",
    differences: [
      {
        aspect: "Molecule",
        a: "GHRH(1-44) with an N-terminal trans-3-hexenoic acid group.",
        b: "Modified GHRH(1-29) carrying an albumin-binding DAC group.",
        source: fromCatalog("tesamorelin", "022505s018"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Duration",
        a: "Daily injection.",
        b: "Half-life of roughly a week; GH and IGF-1 stay raised for days after one dose.",
        source: fromCatalog("cjc-1295", "16352683"),
        second: fromCatalog("tesamorelin", "022505s018"),
      },
      {
        aspect: "Human evidence",
        a: "Two Phase 3 randomized trials.",
        b: "Two short randomized trials reported together in healthy adults.",
        source: fromCatalog("tesamorelin", "022505s018"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Status",
        a: "FDA-approved for visceral fat reduction in HIV-associated lipodystrophy.",
        b: "Investigational in the cited trials.",
        source: fromCatalog("tesamorelin", "022505s018"),
        second: fromCatalog("cjc-1295", "16352683"),
      },
      {
        aspect: "Known safety",
        a: "Contraindications include pregnancy, active malignancy, pituitary-axis disruption and hypersensitivity. Long-term cardiovascular safety remains uncertain.",
        b: "Transient injection-site reactions, headache and flushing in a small study; no long-term data.",
        source: fromCatalog("tesamorelin", "022505s018"),
        second: fromCatalog("cjc-1295", "16352683"),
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
        source: fromCatalog("semax", "16996037"),
        second: fromCatalog("selank", "18454096"),
      },
      {
        aspect: "Proposed mechanism",
        a: "Laboratory studies suggest modulation of GABA receptors.",
        b: "Researchers measured BDNF and TrkB in rat brain tissue.",
        source: fromCatalog("selank", "30255741"),
        second: fromCatalog("semax", "16996037"),
      },
      {
        aspect: "Clinical study populations",
        a: "62 people with generalized anxiety disorder or neurasthenia.",
        b: "110 people in rehabilitation after ischemic stroke.",
        source: fromCatalog("semax", "29798983"),
        second: fromCatalog("selank", "18454096"),
      },
      {
        aspect: "Strongest evidence",
        a: "A small Russian study comparing it with a benzodiazepine (Tier 4).",
        b: "Russian clinical series in stroke rehabilitation (Tier 4); mechanism in rats (Tier 3).",
        source: fromCatalog("selank", "18454096"),
        second: fromCatalog("semax", "29798983"),
      },
      {
        aspect: "Russian product instructions",
        a: "Nonprescription nasal drops for anxiety. Pregnancy and breastfeeding are contraindications.",
        b: "The 1% nasal drops accompany other care for acute moderate or severe ischemic stroke. Pregnancy and breastfeeding are contraindications.",
        source: fromCatalog("semax", "semax-instructions"),
        second: fromCatalog("selank", "selank-instructions"),
      },
    ],
    faqs: [
      faq(
        "Are Selank and Semax the same drug?",
        cite("No. Selank and Semax are distinct peptides.", "28702721"),
        cite("The Selank study assessed anxiety symptoms.", "18454096"),
        cite("The Semax study examined recovery after ischemic stroke.", "29798983"),
      ),
    ],
  },
  {
    slug: "bremelanotide-vs-melanotan-ii",
    differences: [
      {
        aspect: "Structure",
        a: "Cyclic heptapeptide ending in a free acid.",
        b: "The same cyclic heptapeptide ending in an amide.",
        source: fromCatalog("bremelanotide", "210557"),
        second: fromCatalog("melanotan-ii", "8637402"),
      },
      {
        aspect: "Follow-up",
        a: "After the 24-week trials, 272 of 684 women completed a 52-week open-label extension without a placebo group.",
        b: "The pilot studied three men and did not assess HSDD.",
        source: fromCatalog("bremelanotide", "31599847"),
        second: fromCatalog("melanotan-ii", "8637402"),
      },
      {
        aspect: "Receptor profile",
        a: "Several melanocortin receptors. The mechanism of the clinical effect remains unknown.",
        b: "The pilot recorded pigmentation and spontaneous erections in three men.",
        source: fromCatalog("melanotan-ii", "8637402"),
        second: fromCatalog("bremelanotide", "210557"),
      },
      {
        aspect: "Status",
        a: "FDA-approved (Vyleesi, 2019) for acquired, generalized HSDD in premenopausal women.",
        b: "Investigational in the cited pilot.",
        source: fromCatalog("bremelanotide", "210557"),
        second: fromCatalog("melanotan-ii", "8637402"),
      },
      {
        aspect: "Known safety",
        a: "Blood pressure can rise temporarily. Contraindications include uncontrolled hypertension and known cardiovascular disease.",
        b: "Separate reports describe muscle breakdown with kidney dysfunction, priapism and melanoma with sunbed exposure. They cannot establish frequency or melanoma causation.",
        source: fromCatalog("melanotan-ii", "23121206"),
        second: fromCatalog("bremelanotide", "210557"),
      },
    ],
    faqs: [
      faq(
        "Can melanotan II be used for the same purpose as bremelanotide?",
        cite("The pigmentation pilot recorded spontaneous erections.", "8637402"),
        cite("A separate crossover study assessed desire in ten men.", "11018622"),
        cite("Neither tested treatment of acquired, generalized HSDD in premenopausal women.", "8637402", "11018622", "210557"),
      ),
    ],
  },
  {
    slug: "ss-31-vs-mots-c",
    differences: [
      {
        aspect: "What it is",
        a: "A synthetic peptide of four modified residues.",
        b: "A natural 16-residue peptide encoded in mitochondrial DNA.",
        source: fromCatalog("ss-31", FORZINITY),
        second: fromCatalog("mots-c", "25738459"),
      },
      {
        aspect: "Regulatory status",
        a: "FDA accelerated approval for Barth syndrome in people weighing at least 30 kg.",
        b: "No approval. Registered as investigational.",
        source: fromCatalog("ss-31", FORZINITY),
        second: fromCatalog("mots-c", "NCT07505745"),
      },
      {
        // Weak on both sides: a negative phase 3 trial against no results at all.
        aspect: "Human treatment evidence",
        a: "A phase 3 trial in 218 people with mitochondrial myopathy missed both primary endpoints.",
        b: "No posted results. A trial of injections in adults with prediabetes is recruiting.",
        source: fromCatalog("ss-31", "37268435"),
        second: fromCatalog("mots-c", "NCT07505745"),
      },
      {
        aspect: "Preclinical signal",
        a: "Aged mice ran longer on a treadmill after eight weeks.",
        b: "Older mice performed better on physical tests after intermittent treatment.",
        source: fromCatalog("ss-31", "30597195"),
        second: fromCatalog("mots-c", "33473109"),
      },
      {
        aspect: "Known safety",
        a: "Injection-site reactions are common. The label warns of serious allergic reactions.",
        b: "FDA identified no human exposure data in its compounding review.",
        source: fromCatalog("ss-31", FORZINITY),
        second: fromCatalog("mots-c", "certain-bulk-drug-substances-use-compounding"),
      },
    ],
    faqs: [
      faq(
        "Which has better evidence?",
        cite("SS-31 has far more controlled human data, but three trials cited here missed their primary endpoints.", "37268435", "33077895", "39605874"),
        cite("For injected MOTS-c, no controlled human results are posted.", "NCT07505745"),
      ),
      faq(
        "Do both come from mitochondria?",
        cite("No. MOTS-c is encoded in mitochondrial DNA.", "25738459"),
        cite("SS-31 is made synthetically and acts on the mitochondrial membrane.", FORZINITY),
      ),
    ],
  },
  {
    slug: "sermorelin-vs-tesamorelin",
    differences: [
      {
        aspect: "US regulatory status",
        a: "FDA withdrew both Geref approvals in 2009 at the maker’s request. It found that safety and effectiveness were not the reasons the product left the market.",
        b: "Approved for excess abdominal fat in adults with HIV-associated lipodystrophy.",
        source: fromCatalog("sermorelin", "2013-04827"),
        second: fromCatalog("tesamorelin", "022505s018"),
      },
      {
        aspect: "Strongest human evidence",
        a: "A review reported faster growth over 12 months in some children with growth hormone deficiency.",
        b: "A randomized trial of 404 adults found less visceral fat than placebo at six months.",
        source: fromCatalog("sermorelin", "18031173"),
        second: direct["20101189"],
      },
      {
        aspect: "IGF-1 in adults",
        a: "No significant change after six weeks in 11 older men.",
        b: "Increased during six months of treatment.",
        source: fromCatalog("sermorelin", "9005976"),
        second: direct["20101189"],
      },
      {
        aspect: "Known safety",
        a: "Injection-site pain and brief facial flushing were the most common effects in children.",
        b: "The label warns of glucose intolerance, fluid retention and injection-site reactions.",
        source: fromCatalog("sermorelin", "18031173"),
        second: fromCatalog("tesamorelin", "022505s018"),
      },
    ],
    faqs: [
      faq(
        "Is tesamorelin a stronger version of sermorelin?",
        cite("The studies cited here cannot answer that. They tested different groups, for different lengths of time, with different outcomes.", "18031173", "20101189", "9005976"),
      ),
      faq(
        "Does sermorelin reduce belly fat?",
        cite("A six-week study of 11 older men found no change in body fat or waist-to-hip ratio. It was small and had no placebo group.", "9005976"),
      ),
    ],
  },
  {
    slug: "kpv-vs-ll-37",
    differences: [
      {
        aspect: "What it is",
        a: "The last three amino acids of the hormone α-MSH.",
        b: "A 37-residue antimicrobial peptide made by human cells.",
        source: fromCatalog("kpv", "18061177"),
        second: fromCatalog("ll-37", "16716248"),
      },
      {
        aspect: "Human evidence",
        a: "FDA found no human exposure data for KPV products by any route.",
        b: "In 148 people with venous leg ulcers, no significant improvement in healing over placebo.",
        source: fromCatalog("kpv", "certain-bulk-drug-substances-use-compounding"),
        second: fromCatalog("ll-37", "34687253"),
      },
      {
        aspect: "Effect on microbes",
        a: "One laboratory group reported that KPV slowed Staphylococcus aureus and Candida albicans.",
        b: "Broad antimicrobial activity in laboratory studies.",
        source: direct["10670585"],
        second: fromCatalog("ll-37", "16716248"),
      },
      {
        aspect: "Colitis in mice",
        a: "KPV reduced inflammation in two mouse models.",
        b: "Mice lacking the cathelicidin gene had worse colitis. That gene makes the mouse relative of LL-37, not LL-37 itself.",
        source: fromCatalog("kpv", "18061177"),
        second: direct["21762664"],
      },
      {
        aspect: "Known safety",
        a: "FDA lacks the information to say whether KPV products would harm people.",
        b: "Topical use was well tolerated in the leg ulcer trial. FDA cites laboratory signals that LL-37 may promote some tumors.",
        source: fromCatalog("kpv", "certain-bulk-drug-substances-use-compounding"),
        second: fromCatalog("ll-37", "34687253"),
      },
    ],
    faqs: [
      faq(
        "Do KPV and LL-37 both kill bacteria?",
        cite("LL-37 shows broad antimicrobial activity in laboratory studies.", "16716248"),
        cite("One laboratory study reported that KPV slowed Staphylococcus aureus and the yeast Candida albicans.", "10670585"),
        cite("A second group repeated the yeast experiment and found at most a mild effect.", "19092131"),
        cite("Neither finding shows that the peptide treats an infection in people.", "16716248", "10670585"),
      ),
      faq(
        "Has either been tested for ulcerative colitis in people?",
        cite("None of the studies cited here did so. The KPV colitis results come from mice.", "18061177", "34687253", "37480520"),
      ),
    ],
  },
  {
    slug: "mots-c-vs-epithalon",
    differences: [
      {
        aspect: "What it is",
        a: "A natural 16-residue peptide encoded in mitochondrial DNA.",
        b: "A synthetic four-residue peptide, also called Epitalon.",
        source: fromCatalog("mots-c", "25738459"),
        second: fromCatalog("epithalon", "12937682"),
      },
      {
        aspect: "Aging studies in mice",
        a: "Treatment started late in life improved physical capacity.",
        b: "No change in average lifespan. The last 10% of survivors lived 13.3% longer than those in the control group.",
        source: fromCatalog("mots-c", "33473109"),
        second: direct["14501183"],
      },
      {
        aspect: "Laboratory cell studies",
        a: "Reduced signs of aging in pancreatic islets from older mice.",
        b: "Increased telomerase activity and telomere length in human fibroblasts.",
        source: direct["40855115"],
        second: fromCatalog("epithalon", "12937682"),
      },
      {
        aspect: "Human treatment evidence",
        a: "One randomized trial in prediabetes is recruiting. It has no posted results.",
        b: "A retinal disease study reported improvement. Its abstract does not say how patients were assigned or how improvement was defined.",
        source: fromCatalog("mots-c", "NCT07505745"),
        second: fromCatalog("epithalon", "12195242"),
      },
    ],
    faqs: [
      faq(
        "Does Epithalon extend lifespan?",
        cite("Average lifespan did not change in the mouse study cited here. The longest-lived mice did live longer.", "14501183"),
        cite("A 2026 review found insufficient evidence for a longevity benefit in people.", "42884164"),
      ),
      faq(
        "Are Epithalon and Epithalamin the same?",
        cite("No. Epithalon is one synthetic peptide. Epithalamin is a mixture extracted from the pineal gland, so its study results do not transfer.", "42884164"),
      ),
    ],
  },
  {
    slug: "semax-vs-dihexa",
    differences: [
      {
        aspect: "Regulatory status",
        a: "Russian instructions describe a nasal product used alongside other care for acute ischemic stroke.",
        b: "Investigational. FDA found no human exposure data for Dihexa acetate products.",
        source: fromCatalog("semax", "semax-instructions"),
        second: fromCatalog("dihexa", "certain-bulk-drug-substances-use-compounding"),
      },
      {
        aspect: "Alzheimer’s mouse models",
        a: "Better scores on object recognition and maze tests, and fewer amyloid deposits.",
        b: "Better spatial learning in a water maze, and lower inflammatory markers.",
        source: direct["41479572"],
        second: fromCatalog("dihexa", "34827486"),
      },
      {
        aspect: "Research integrity",
        a: "PubMed listed no retraction or notice of concern for the Semax papers cited here on December 25, 2026.",
        b: "One paper retracted in 2025. A notice of concern on another.",
        source: fromCatalog("semax", "16996037"),
        second: fromCatalog("dihexa", "40312093"),
      },
      {
        aspect: "Limits and negative results",
        a: "The stroke study’s abstract reports a correlation, not proof of benefit.",
        b: "No protection in a rat model of Huntington’s disease.",
        source: fromCatalog("semax", "29798983"),
        second: direct["38489193"],
      },
    ],
    faqs: [
      faq(
        "Has all Dihexa research been retracted?",
        cite("No. The journal retracted one 2014 paper on how Dihexa might work.", "40312093"),
        cite("A 2013 rat study carries a notice of concern, which is a warning and not a retraction.", "34551989"),
        cite("An independent mouse study from 2021 also reported better learning.", "34827486"),
      ),
      faq(
        "Does either improve memory in healthy people?",
        cite("The studies cited here do not show that. The Semax study enrolled people after a stroke.", "29798983"),
        cite("The Dihexa results come from rats and mice.", "34827486", "38489193"),
        cite("Fosgonimeton, a drug that the body converts to dihexa, did no better than placebo in people with Alzheimer’s disease.", "41393340"),
      ),
    ],
  },
  {
    slug: "melanotan-ii-vs-afamelanotide",
    differences: [
      {
        aspect: "Regulatory status",
        a: "Investigational. A vitiligo trial is recruiting.",
        b: "FDA-approved as an implant for erythropoietic protoporphyria. The approval does not cover cosmetic tanning.",
        source: fromCatalog("melanotan-ii", "NCT07437560"),
        second: fromCatalog("afamelanotide", "210797"),
      },
      {
        aspect: "Main human evidence",
        a: "A placebo-controlled pilot in three men.",
        b: "Two randomized trials in 168 people with erythropoietic protoporphyria.",
        source: fromCatalog("melanotan-ii", "8637402"),
        second: fromCatalog("afamelanotide", "26132941"),
      },
      {
        // One case against a small series. Neither gives a rate.
        aspect: "Moles",
        a: "A case report describes new moles, and darkening of old ones, within 24 hours of one injection.",
        b: "In 15 patients, moles changed temporarily under treatment. No new moles were recorded.",
        source: direct["24334249"],
        second: direct["33721252"],
      },
      {
        aspect: "Vitiligo with light treatment",
        a: "A randomized trial is recruiting. It has no posted results.",
        b: "In 55 people, more skin regained color with the implant plus light treatment than with light alone.",
        source: fromCatalog("melanotan-ii", "NCT07437560"),
        second: direct["25230094"],
      },
      {
        aspect: "Known harms",
        a: "A case report describes muscle breakdown and kidney dysfunction after injection.",
        b: "The label warns of serious allergic reactions and advises regular skin examinations.",
        source: fromCatalog("melanotan-ii", "23121206"),
        second: fromCatalog("afamelanotide", "210797"),
      },
    ],
    faqs: [
      faq(
        "Is afamelanotide the same as Melanotan II?",
        cite("No. They are different molecules. Early studies called afamelanotide Melanotan-I.", "28063031", "11045725", "8637402"),
      ),
      faq(
        "Is either approved for tanning?",
        cite("No. The US afamelanotide label covers pain-free light exposure in erythropoietic protoporphyria.", "210797"),
        cite("Melanotan II is still being studied in a registered trial.", "NCT07437560"),
      ),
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

export function buildComparison(review: Review): Comparison {
  const slug = review.pair.join("-vs-");
  const pool = review.pair.flatMap(id => {
    const p = getPeptide(id);
    if (!p) throw new Error("Unknown member " + id);
    return monographReferences(p);
  });
  const find = (key: string) => Object.hasOwn(direct, key)
    ? direct[key]
    : requireSource(pool, key, slug);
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
  // Preserve existing reference numbers. New claim sources are appended only.
  const passages = [
    ...narrativeFields.map(field => review.passages[field]),
    ...(prior?.faqs ?? []).map(f => f.claims),
  ];
  const referenceNumbers: Record<string, number> = {};
  for (const passage of passages) {
    if (!passage.length) throw new Error(slug + ": missing passage");
    for (const { text, keys } of passage) {
      if (!text.trim() || !keys.length) throw new Error(slug + ": uncited claim");
      for (const key of keys) {
        if (Object.hasOwn(referenceNumbers, key)) continue;
        const source = find(key);
        sources.set(source.href, source);
        referenceNumbers[key] = [...sources.keys()].indexOf(source.href) + 1;
      }
    }
  }
  return { ...review, slug, differences, referenceNumbers, sources: [...sources.values()],
    ...(prior?.faqs ? { faqs: prior.faqs } : {}) };
}

export const comparisons = reviews.map(buildComparison);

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
