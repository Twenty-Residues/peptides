import type { ReviewDates } from "../src/lib/review";
import { FORZINITY, GLEMWAY } from "./sources";

// These describe research questions, including mechanistic endpoints. They
// do not imply the same clinical indication or a positive trial result.
const weight = "Weight management";
const gi = "Gastrointestinal tolerability";
const cv = "Cardiovascular outcomes";
const glycemia = "Glycemic control";
const gh = "Growth hormone release";
const kinetics = "Hormone response over time";
const adrenal = "Adrenal hormone response";
const reserve = "Pituitary reserve testing";
const growth = "Pediatric growth evaluation";

export const researchUses: Record<string, readonly string[]> = {
  semaglutide: [weight, gi, cv, glycemia, "Waist circumference"],
  tirzepatide: [weight, gi, glycemia, "Waist circumference"],
  liraglutide: [weight, gi, cv, glycemia, "Weight maintenance after diet"],
  retatrutide: [weight, gi, "Sleep apnea severity", "Knee pain"],
  cagrilintide: [weight, gi, "Amylin combination research"],
  "cjc-1295": [gh, kinetics, "IGF-1 response"],
  ipamorelin: [gh, kinetics, adrenal, "Postoperative bowel recovery"],
  tesamorelin: [gh, "IGF-1 response", "Visceral fat in HIV"],
  hexarelin: [gh, kinetics, adrenal, reserve],
  "ghrp-2": [gh, adrenal, reserve, growth],
  "ghrp-6": [gh, kinetics, adrenal, growth, "Sleep architecture"],
  sermorelin: [gh, reserve, growth, "Height velocity", "IGF-1 response"],
  "ghk-cu": ["Wrinkles and skin quality", "Collagen production in skin", "Acute wound healing"],
  "bpc-157": ["Tendon strength", "Collagen remodeling", "Intravenous safety"],
  "tb-500": ["Tendon strength", "Collagen remodeling", "Cardiovascular biomarkers"],
  selank: ["Anxiety behavior", "Brain connectivity", "Anxiety symptom scores"],
  semax: ["Anxiety behavior", "Brain connectivity", "Stroke rehabilitation", "Learning and memory in rodents", "Alzheimer’s disease models in mice"],
  dihexa: ["Learning and memory in rodents", "Alzheimer’s disease models in mice", "Huntington’s disease model in rats"],
  bremelanotide: ["Sexual response", "Pigmentation", "Low sexual desire"],
  kpv: ["Antimicrobial activity", "Inflammatory signaling", "Colitis in mice"],
  "ll-37": ["Antimicrobial activity", "Inflammatory signaling", "Wound healing"],
  "melanotan-ii": ["Sexual response", "Pigmentation", "Toxicity reports", "Changes in moles", "Vitiligo with phototherapy"],
  afamelanotide: ["Pigmentation", "Changes in moles", "Vitiligo with phototherapy", "Light sensitivity in protoporphyria"],
  "ss-31": ["Physical performance in aged mice", "Skeletal muscle metabolism", "Barth syndrome", "Mitochondrial myopathy", "Dry macular degeneration"],
  "mots-c": ["Physical performance in aged mice", "Skeletal muscle metabolism", "Insulin sensitivity", "Response to exercise", "Aging in mice", "Cell aging in the laboratory"],
  epithalon: ["Aging in mice", "Cell aging in the laboratory", "Retinal disease"],
};

export const narrativeFields = ["hook", "summary", "mechanism", "combination", "focusA", "focusB"] as const;
type Field = typeof narrativeFields[number];

// Group adjacent sentences only when the same records support the whole passage.
export function cite(text: string, first: string, ...others: string[]) {
  return { text, keys: [first, ...others] };
}
export type Passage = [ReturnType<typeof cite>, ...ReturnType<typeof cite>[]];

export function plainText(parts: Passage) {
  return parts.map(p => p.text).join(" ");
}

type Pair = ReviewDates & {
  pair: [string, string];
  records: string[];
};

export type Review = Pair & Record<Field, string> & { passages: Record<Field, Passage> };

const authored: (Pair & Record<Field, Passage>)[] = [
  {
    pair: ["semaglutide", "tirzepatide"],
    updated: "2026-12-26",
    hook: [cite("A direct test of weight and waist change over 72 weeks.", "40353578")],
    summary: [cite("SURMOUNT-5 randomly assigned 751 adults with obesity and no diabetes to tirzepatide or semaglutide. Mean weight loss reached 20.2% with tirzepatide and 13.7% with semaglutide. The open-label design matters when interpreting that gap. The trial measured weight and waist circumference, leaving cardiovascular events to separate studies.", "40353578")],
    mechanism: [
      cite("Semaglutide activates the GLP-1 receptor.", "215256"),
      cite("Tirzepatide also activates the GIP receptor.", "217806"),
    ],
    combination: [cite("SURMOUNT-5 assigned each participant to one drug. Its 72-week results cannot establish the safety of using the two together.", "40353578")],
    focusA: [cite("SELECT addresses cardiovascular events with semaglutide in people with established cardiovascular disease and no diabetes over a mean follow-up of nearly 40 months.", "37952131")],
    focusB: [
      cite("For waist circumference, the tirzepatide arm in SURMOUNT-5 averaged an 18.4 cm reduction against 13.0 cm with semaglutide.", "40353578"),
      cite("In type 2 diabetes with cardiovascular disease, tirzepatide was no worse than dulaglutide for major cardiovascular events but was not shown to be better.", "41406444"),
    ],
    records: ["40353578", "37952131", "215256", "217806", "41406444"],
  },
  {
    pair: ["tirzepatide", "retatrutide"],
    updated: "2026-12-26",
    hook: [cite("Two phase 3 programs with different endpoints and follow-up.", "35658024", "42814954")],
    summary: [
      cite("Retatrutide adds a glucagon target to the two receptors activated by tirzepatide.", "217806", "PMC11255275"),
      cite("Its 80-week TRIUMPH-1 report now includes knee pain and sleep apnea outcomes alongside weight.", "42814954"),
      cite("SURMOUNT-1 followed tirzepatide for 72 weeks.", "35658024"),
      cite("Subtracting those separate trial averages would give a misleading estimate of the benefit of the third target.", "35658024", "42814954"),
    ],
    mechanism: [
      cite("Tirzepatide acts at GIP and GLP-1 receptors.", "217806"),
      cite("Retatrutide adds glucagon receptor activity.", "PMC11255275"),
    ],
    combination: [cite("The 80-week trial tested retatrutide against placebo. It cannot estimate adverse events from adding tirzepatide.", "42814954")],
    focusA: [
      cite("SURMOUNT-1 reports weight and waist outcomes for 2,539 adults assigned to tirzepatide or placebo.", "35658024"),
      cite("Two separate 52-week trials tested tirzepatide against placebo in adults with obesity and sleep apnea.", "38912654"),
    ],
    focusB: [cite("TRIUMPH-1 separates retatrutide outcomes for people with knee osteoarthritis and obstructive sleep apnea at 80 weeks.", "42814954")],
    records: ["35658024", "217806", "42814954", "PMC11255275", "38912654"],
  },
  {
    pair: ["semaglutide", "liraglutide"],
    updated: "2026-12-20",
    hook: [cite("STEP 8 measured a 9.4 percentage point gap in one trial.", "35015037")],
    summary: [cite("In STEP 8, adults without diabetes lost an average of 15.8% of baseline weight with semaglutide and 6.4% with liraglutide over 68 weeks. Gastrointestinal complaints were common in both groups. Treatment discontinuation showed a larger separation than the frequency of those complaints, a distinction the weight averages alone obscure.", "35015037")],
    mechanism: [cite("Both activate GLP-1 receptors, but semaglutide persists for roughly a week and liraglutide for about 13 hours.", "215256", "206321")],
    combination: [
      cite("STEP 8 compared separate active arms with placebo.", "35015037"),
      cite("The Saxenda label advises against combining it with another GLP-1 receptor agonist.", "206321"),
    ],
    focusA: [cite("STEP 8 found that 38.5% of semaglutide participants reached at least 20% weight loss.", "35015037")],
    focusB: [cite("For treatment persistence, 27.6% discontinued liraglutide for any reason in STEP 8, compared with 13.5% for semaglutide.", "35015037")],
    records: ["35015037", "215256", "206321", "27295427"],
  },
  {
    pair: ["semaglutide", "retatrutide"],
    hook: [cite("Cardiovascular events and sleep apnea are separate outcomes.", "37952131", "42814954")],
    summary: [
      cite("SELECT counted heart attacks, strokes and cardiovascular deaths among people taking semaglutide or placebo.", "37952131"),
      cite("TRIUMPH-1 measured weight and, in relevant subgroups, joint pain and breathing interruptions with retatrutide.", "42814954"),
      cite("The latter trial adds evidence about obesity complications without answering the cardiovascular question that motivated SELECT.", "37952131", "42814954"),
    ],
    mechanism: [
      cite("Retatrutide engages GIP and glucagon receptors alongside GLP-1.", "42814954"),
      cite("Semaglutide targets GLP-1 alone.", "215256"),
    ],
    combination: [cite("The 80-week TRIUMPH-1 comparison used a placebo control, so it cannot resolve whether adding semaglutide changes tolerability.", "42814954")],
    focusA: [cite("SELECT followed 17,604 participants with cardiovascular disease to assess semaglutide against placebo.", "37952131")],
    focusB: [cite("Retatrutide investigators counted changes in sleep apnea events per hour at 80 weeks in participants with obstructive sleep apnea.", "42814954", "42904878")],
    records: ["37952131", "215256", "42814954", "42904878"],
  },
  {
    pair: ["semaglutide", "cagrilintide"],
    updated: "2026-12-26",
    hook: [cite("REDEFINE 1 included each component separately.", "40544433")],
    summary: [cite("REDEFINE 1 enrolled 3,417 adults and included semaglutide alone, cagrilintide alone, the combination and placebo. Most participants received the combination. Its reported 20.4% mean weight reduction belongs to that combined arm. Assigning the whole change to either component would erase the central distinction in the trial design.", "40544433")],
    mechanism: [cite("Semaglutide stimulates the GLP-1 receptor, while cagrilintide is a long-acting analogue of the satiety hormone amylin.", "215256", "34798060")],
    combination: [
      cite("FDA approved the combination, as Glemway, but not cagrilintide alone.", GLEMWAY),
      cite("The Glemway label compares the groups: mean weight change was −20.4% with both drugs, −14.9% with semaglutide alone and −11.3% with cagrilintide alone.", GLEMWAY),
      cite("In 2,713 adults with type 2 diabetes, HbA1c fell by 1.91 percentage points with both drugs and 1.75 with semaglutide alone at 68 weeks.", "42251859"),
    ],
    focusA: [cite("STEP 1 isolates semaglutide in a placebo-controlled study of 1,961 adults without diabetes.", "33567185")],
    focusB: [cite("The cagrilintide dose-finding study compared 5 active amounts over 26 weeks and included a liraglutide arm.", "34798060")],
    records: ["40544433", GLEMWAY, "33567185", "34798060", "215256", "42251859"],
  },
  {
    pair: ["liraglutide", "cagrilintide"],
    updated: "2026-12-26",
    hook: [cite("One dose-finding study included a daily active comparator.", "34798060")],
    summary: [cite("In the 26-week cagrilintide trial, the highest cagrilintide arm averaged 10.8% weight loss versus 9.0% with liraglutide under the trial product analysis. Participants could distinguish the different active treatments. The short comparison gives more context than a placebo contrast alone, but it leaves long-term maintenance unresolved.", "34798060")],
    mechanism: [
      cite("Liraglutide activates GLP-1 receptors.", "206321"),
      cite("The cagrilintide study instead examined an amylin signal over 26 weeks.", "34798060"),
    ],
    combination: [cite("Liraglutide served as a separate comparator in the phase 2 trial. This trial cannot establish the safety of combining cagrilintide with liraglutide.", "34798060")],
    focusA: [cite("Saxenda Study 3 examined liraglutide after a dietary run-in selected participants who had already lost weight.", "206321")],
    focusB: [
      cite("The 706-person cagrilintide trial separated a 26-week treatment period from six weeks of observation off treatment.", "34798060"),
      cite("A later 68-week trial also tested cagrilintide alone. The Glemway label reports a mean weight change of −11.3% in that group.", GLEMWAY, "40544433"),
    ],
    records: ["34798060", "206321", "40544433", GLEMWAY],
  },
  {
    pair: ["tirzepatide", "liraglutide"],
    updated: "2026-12-26",
    hook: [cite("Diabetes status changes which outcome a trial can answer.", "35658024", "27295427")],
    summary: [
      cite("Tirzepatide’s SURMOUNT-1 excluded people with diabetes and focused on weight change.", "35658024"),
      cite("Liraglutide’s LEADER enrolled people with type 2 diabetes at high cardiovascular risk and counted major cardiovascular events.", "27295427"),
      cite("The difference in populations is as important as the difference in receptors when interpreting these two records.", "35658024", "27295427"),
    ],
    mechanism: [
      cite("Liraglutide acts through GLP-1.", "206321"),
      cite("Tirzepatide also stimulates the GIP receptor, giving it a second incretin target.", "217806"),
    ],
    combination: [
      cite("SURMOUNT-1 did not include liraglutide.", "35658024"),
      cite("The Saxenda label advises against combining it with another GLP-1 receptor agonist.", "206321"),
    ],
    focusA: [
      cite("SURMOUNT-1 tested three tirzepatide targets across 72 weeks, including 20 weeks of escalation.", "35658024"),
      cite("In a separate trial in type 2 diabetes with cardiovascular disease, tirzepatide was no worse than dulaglutide for major cardiovascular events but was not shown to be better.", "41406444"),
    ],
    focusB: [cite("LEADER followed people with type 2 diabetes at high cardiovascular risk for a median of 3.8 years. Its results cannot establish long-term safety in people without diabetes.", "27295427")],
    records: ["35658024", "217806", "41406444", "27295427", "206321"],
  },
  {
    pair: ["tirzepatide", "cagrilintide"],
    updated: "2026-12-26",
    hook: [cite("A 26-week dose search and a 72-week pivotal trial.", "35658024", "34798060")],
    summary: [
      cite("Cagrilintide researchers compared five weekly targets with placebo and an active comparator.", "34798060"),
      cite("Tirzepatide researchers tested three targets against placebo for almost three times as long.", "35658024"),
      cite("Both programs recorded gastrointestinal symptoms, but the shorter cagrilintide study gives participants much less time to report adverse events or discontinue treatment.", "35658024", "34798060"),
    ],
    mechanism: [
      cite("Tirzepatide activates GIP and GLP-1 receptors.", "217806"),
      cite("Cagrilintide mimics amylin, a pancreatic signal involved in satiety.", "34798060"),
    ],
    combination: [cite("The REDEFINE 1 combination used semaglutide. Its adverse event rates cannot be transferred to a tirzepatide and cagrilintide pairing.", "40544433")],
    focusA: [cite("The tirzepatide label separates the 72-week obesity study from a second trial in adults with type 2 diabetes.", "217806")],
    focusB: [
      cite("The 26-week cagrilintide trial reports nausea separately from overall gastrointestinal events across its active arms.", "34798060"),
      cite("A later 68-week trial also tested cagrilintide alone. The Glemway label reports a mean weight change of −11.3% in that group.", GLEMWAY, "40544433"),
    ],
    records: ["35658024", "217806", "34798060", "40544433", GLEMWAY],
  },
  {
    pair: ["cjc-1295", "ipamorelin"],
    updated: "2026-12-21",
    hook: [cite("One growth hormone pulse versus several days of elevation.", "16352683", "10496658")],
    summary: [
      cite("CJC-1295 raised average growth hormone levels for at least six days in healthy adults.", "16352683"),
      cite("The ipamorelin infusion study recorded a single episode of growth hormone release.", "10496658"),
      cite("These studies tell us how long each signal lasted under different conditions. Neither measured a change in muscle strength or recovery from injury.", "16352683", "10496658"),
    ],
    mechanism: [
      cite("CJC-1295 mimics growth hormone releasing hormone at the GHRH receptor.", "16352683"),
      cite("Ipamorelin activates the ghrelin receptor, GHSR1a.", "9849822", "26811125"),
    ],
    combination: [cite("The two CJC-1295 trials lasted 28 and 49 days. Neither included an ipamorelin combination arm.", "16352683")],
    focusA: [cite("CJC-1295 raised mean IGF-1 concentrations for 9 to 11 days after a single exposure.", "16352683")],
    focusB: [cite("The ipamorelin infusion study measured a terminal half-life of 2 hours across five exposure levels.", "10496658")],
    records: ["16352683", "10496658", "9849822", "25331030", "certain-bulk-drug-substances-use-compounding", "26811125"],
  },
  {
    pair: ["tesamorelin", "cjc-1295"],
    updated: "2026-12-20",
    hook: [cite("Visceral fat on a scan versus hormone levels in blood.", "022505s020", "16352683")],
    summary: [
      cite("Tesamorelin trials measured changes in abdominal visceral fat by CT in adults with HIV-associated lipodystrophy.", "022505s020"),
      cite("CJC-1295 researchers followed growth hormone and IGF-1 in healthy volunteers.", "16352683"),
      cite("A longer circulating half-life for CJC-1295 cannot tell us whether those volunteers would show the same change on a scan.", "022505s020", "16352683"),
    ],
    mechanism: [cite("Both stimulate the GHRH receptor. The modified CJC-1295 molecule maintains exposure over days, whereas the WR label reports an 11-minute elimination half-life for tesamorelin.", "022505s020", "16352683")],
    combination: [cite("The 26-week tesamorelin studies compared the original formulation with placebo. They did not test an additional GHRH analogue.", "022505s020")],
    focusA: [cite("Tesamorelin has two pivotal studies with a 26-week visceral fat endpoint in HIV-associated lipodystrophy.", "022505s020")],
    focusB: [cite("The CJC-1295 report estimates a half-life of 5.8 to 8.1 days in healthy adults.", "16352683")],
    records: ["022505s020", "16352683"],
  },
  {
    pair: ["sermorelin", "ghrp-2"],
    hook: [cite("Why stimulation tests can disagree about pituitary reserve.", "18031173", "23079545")],
    summary: [
      cite("A normal response to sermorelin can miss growth hormone deficiency that originates in the hypothalamus.", "18031173"),
      cite("GHRP-2 investigators compared their stimulation test with insulin-induced hypoglycemia in adults awaiting pituitary surgery.", "23079545"),
      cite("The two records highlight different sources of diagnostic uncertainty, including the location of disease and the choice of reference test.", "18031173", "23079545"),
    ],
    mechanism: [
      cite("Sermorelin is a 29-residue GHRH analogue.", "18031173"),
      cite("GHRP-2 activates the ghrelin receptor and can stimulate growth hormone through a different signaling route.", "7559885", "26811125"),
    ],
    combination: [cite("A subset of 12 children received GHRH plus GHRP-2 in a stimulation experiment. That result cannot establish a long-term effect on height.", "7559885")],
    focusA: [cite("The sermorelin review discusses changes in height velocity over 12 months alongside its diagnostic use.", "18031173")],
    focusB: [cite("The GHRP-2 diagnostic study compared three tests in 71 adults with pituitary tumors.", "23079545")],
    records: ["18031173", "7559885", "23079545", "26811125"],
  },
  {
    pair: ["ghrp-2", "ghrp-6"],
    updated: "2026-12-26",
    hook: [cite("Different routes complicate the pediatric comparison.", "7559885", "7581965")],
    summary: [
      cite("Children in the GHRP-2 study underwent intravenous testing before a subset received an intranasal challenge.", "7559885"),
      cite("A separate GHRP-6 report compared an oral challenge with intravenous growth hormone releasing hormone.", "7581965"),
      cite("Selection of earlier responders makes the nasal results particularly hard to generalize to all children with short stature.", "7559885"),
    ],
    mechanism: [
      cite("Both peptides engage GHSR1a.", "26811125"),
      cite("In the swine comparison, GHRP-2 showed greater potency but a lower maximum growth hormone response than GHRP-6.", "9849822"),
    ],
    combination: [cite("The pediatric interaction study paired GHRP-2 with GHRH. Its 12-person subgroup provides no evidence for combining two ghrelin receptor agonists.", "7559885")],
    focusA: [
      cite("All 15 children selected for nasal GHRP-2 testing had previously responded to intravenous stimulation.", "7559885"),
      cite("In a separate study, 19 healthy adults ate more at lunch during GHRP-2 infusions than during placebo.", "16861611"),
    ],
    focusB: [
      cite("GHRP-6 researchers compared an oral stimulus with intravenous GHRH in children and separately measured stage 2 sleep in adults.", "7581965", "7617137"),
      cite("A phase 3 stroke trial gave GHRP-6 with a growth factor to 188 people. It found no difference from standard care in disability or survival.", "42462342"),
    ],
    records: ["7559885", "7581965", "7617137", "9849822", "26811125", "16861611", "42462342"],
  },
  {
    pair: ["ipamorelin", "ghrp-2"],
    hook: [cite("Hormone selectivity in animals and diagnostic performance in people.", "9849822", "23079545")],
    summary: [
      cite("The experiment often cited for ipamorelin’s selectivity compared adrenal hormone responses in swine.", "9849822"),
      cite("GHRP-2 has a separate human literature asking how accurately stimulation identifies severe growth hormone deficiency.", "23079545"),
      cite("An animal hormone panel and the sensitivity of a human diagnostic test answer different questions about pituitary function.", "9849822", "23079545"),
    ],
    mechanism: [cite("Both bind GHSR1a, but only GHRP-2 increased ACTH and cortisol relative to the GHRH response in the cited swine comparison of these two peptides.", "9849822", "26811125")],
    combination: [cite("The 71-patient diagnostic study evaluated GHRP-2 against other tests and provides no combined ipamorelin arm.", "23079545")],
    focusA: [cite("The 5-level ipamorelin infusion study linked plasma exposure to the timing of one growth hormone pulse.", "10496658")],
    focusB: [cite("In the Japanese cohort, the GHRP-2 test had 81.3% sensitivity for severe deficiency against the insulin tolerance test.", "23079545")],
    records: ["9849822", "10496658", "23079545", "26811125"],
  },
  {
    pair: ["ipamorelin", "ghrp-6"],
    updated: "2026-12-26",
    hook: [cite("Similar growth hormone responses can mask adrenal differences.", "9849822")],
    summary: [
      cite("Ipamorelin and GHRP-6 produced similar growth hormone responses in a swine experiment. Cortisol and ACTH separated the two compounds in that model.", "9849822"),
      cite("In a different setting, researchers recorded overnight hormonal changes with GHRP-6 in men, while an ipamorelin trial examined recovery after abdominal surgery.", "25331030", "7617137"),
    ],
    mechanism: [
      cite("The GHSR1a agonists differed in adrenal signaling in swine.", "9849822", "26811125"),
      cite("GHRP-6 increased ACTH and cortisol, while ipamorelin resembled the GHRH control.", "9849822"),
    ],
    combination: [cite("The four intravenous GHRP-6 exposures in the sleep study were compared with placebo. The investigators did not study a second GHSR1a agonist alongside them.", "7617137")],
    focusA: [cite("The phase 2 ipamorelin trial found no significant improvement in time to the first tolerated meal after bowel resection.", "25331030")],
    focusB: [
      cite("The GHRP-6 sleep experiment distinguished increased stage 2 sleep from unchanged slow-wave sleep.", "7617137"),
      cite("A phase 3 stroke trial gave GHRP-6 with a growth factor to 188 people. It found no difference from standard care in disability or survival.", "42462342"),
    ],
    records: ["9849822", "25331030", "7617137", "26811125", "42462342"],
  },
  {
    pair: ["hexarelin", "ghrp-2"],
    updated: "2026-12-26",
    hook: [cite("Can one challenge test assess two pituitary functions?", "10469018")],
    summary: [
      cite("The hexarelin study asked whether a single challenge could assess both growth hormone and cortisol reserve. Its authors saw potential for growth hormone screening but found the cortisol response less useful.", "10469018"),
      cite("The GHRP-2 study instead estimated diagnostic accuracy for severe growth hormone deficiency against an insulin tolerance test.", "23079545"),
    ],
    mechanism: [
      cite("Both activate GHSR1a.", "26811125"),
      cite("Hexarelin investigators measured the ACTH–cortisol pathway as a second test of pituitary reserve alongside growth hormone.", "10469018"),
    ],
    combination: [cite("The 19-patient hexarelin study compared responses with insulin-induced hypoglycemia. GHRP-2 was not part of that challenge.", "10469018")],
    focusA: [
      cite("The hexarelin paper reports why cortisol reserve remained uncertain in 19 patients with possible pituitary disease.", "10469018"),
      cite("In adults given hexarelin for 16 weeks, the growth hormone response fell by nearly half. Body fat and lean mass did not change significantly.", "9589671"),
    ],
    focusB: [cite("The GHRP-2 study estimated 94.5% specificity against a defined severe growth hormone deficiency threshold.", "23079545")],
    records: ["10469018", "23079545", "26811125", "9849822", "9589671"],
  },
  {
    pair: ["hexarelin", "ghrp-6"],
    updated: "2026-12-26",
    hook: [cite("A full day of sampling gives a different view from one night.", "11888836", "7617137")],
    summary: [
      cite("The hexarelin experiment followed six men for a full day and analyzed how much growth hormone each pulse released.", "11888836"),
      cite("The GHRP-6 experiment paired overnight blood sampling with a sleep recording.", "7617137"),
      cite("The reports differ on cortisol, but their sampling windows and routes make a direct comparison unreliable.", "11888836", "7617137"),
    ],
    mechanism: [
      cite("Both act at GHSR1a.", "26811125"),
      cite("The hexarelin report separated growth hormone pulse size from pulse frequency, whereas the GHRP-6 study tracked sleep stages alongside hormone release.", "11888836", "7617137"),
    ],
    combination: [cite("The 24-hour hexarelin experiment ended with a separate hexarelin challenge. It cannot establish how GHRP-6 would affect the same profile.", "11888836")],
    focusA: [
      cite("Hexarelin increased growth hormone output without a measured change in IGF-1 during the one-day schedules.", "11888836"),
      cite("In adults given hexarelin for 16 weeks, the growth hormone response fell by nearly half. Body fat and lean mass did not change significantly.", "9589671"),
    ],
    focusB: [
      cite("The GHRP-6 report quantified stage 2 sleep at about 270 minutes versus 245 minutes with placebo.", "7617137"),
      cite("A phase 3 stroke trial gave GHRP-6 with a growth factor to 188 people. It found no difference from standard care in disability or survival.", "42462342"),
    ],
    records: ["11888836", "7617137", "26811125", "42462342", "9589671"],
  },
  {
    pair: ["hexarelin", "ipamorelin"],
    updated: "2026-12-26",
    hook: [cite("A pulse measured after infusion versus total daily output.", "11888836", "10496658")],
    summary: [
      cite("Ipamorelin investigators modeled how blood concentrations predicted the timing of a growth hormone pulse after an infusion.", "10496658"),
      cite("Hexarelin investigators sampled repeatedly to estimate total secretion over a day.", "11888836"),
      cite("The first design describes an acute response, while the second can detect changes in the pattern of repeated pulses.", "11888836", "10496658"),
    ],
    mechanism: [cite("The two peptides engage the ghrelin receptor GHSR1a, but the hexarelin study also tracked prolactin, ACTH and cortisol across 24 hours.", "26811125", "11888836")],
    combination: [
      cite("The ipamorelin study included 5 infusion levels and no hexarelin arm.", "10496658"),
      cite("Concurrent receptor stimulation remains uncharacterized in these studies.", "11888836", "10496658"),
    ],
    focusA: [
      cite("The hexarelin study used 20-minute sampling intervals to examine growth hormone secretion in six young men.", "11888836"),
      cite("In adults given hexarelin for 16 weeks, the growth hormone response fell by nearly half. Body fat and lean mass did not change significantly.", "9589671"),
    ],
    focusB: [cite("Ipamorelin investigators enrolled 8 healthy men at each exposure level to connect drug concentrations with hormone response.", "10496658")],
    records: ["11888836", "10496658", "26811125", "9849822", "9589671"],
  },
  {
    pair: ["bpc-157", "tb-500"],
    updated: "2026-12-24",
    hook: [cite("An Achilles tendon experiment leaves a molecular identity question.", "42542926", "38382158")],
    summary: [
      cite("A rat study compared BPC-157 with material the authors called synthetic thymosin beta-4 or TB-500.", "42542926"),
      cite("That wording matters because the catalog distinguishes a seven-residue fragment from the full protein.", "38382158", "P62328"),
      cite("The report describes tendon strength and collagen organization. It gives no sequence for the TB-500 material, so it cannot settle which molecular form the researchers tested.", "42542926", "38382158"),
    ],
    mechanism: [
      cite("The BPC-157 injury model examines matrix repair.", "42542926"),
      cite("Attribution of the same pathway to a 7-residue fragment requires confirmation of the tested material.", "42542926", "38382158"),
    ],
    combination: [cite("The 32-rat Achilles experiment included a combined arm and reported no additive effect. It provides no human combination safety data.", "42542926")],
    focusA: [
      cite("The review found knee, bladder and IV reports.", "42885452"),
      cite("Four knee patients also received thymosin β4.", "34324435"),
      cite("The report cannot establish the safety of combining BPC-157 with the TB-500 fragment.", "34324435", "38382158"),
    ],
    focusB: [cite("The TB-500 question turns on whether the test material was the 7-residue fragment or the full 43-residue protein.", "42542926", "38382158", "P62328")],
    records: ["42542926", "40131143", "42885452", "34324435", "NCT07487363", "38382158"],
  },
  {
    pair: ["selank", "semax"],
    updated: "2026-12-21",
    hook: [cite("A shared brain imaging experiment and two different clinical questions.", "32342318", "18454096", "29798983")],
    summary: [
      cite("Researchers studied both peptides in a brain imaging experiment involving healthy participants.", "32342318"),
      cite("The separate clinical reports diverge sharply. Selank investigators measured anxiety symptoms against an active comparator, while Semax investigators followed functional recovery after ischemic stroke.", "18454096", "29798983"),
      cite("A change in resting brain connectivity does not establish improvement in either clinical setting.", "32342318", "18454096", "29798983"),
    ],
    mechanism: [
      cite("Selank researchers investigated GABA receptor modulation.", "30255741"),
      cite("Semax researchers measured BDNF and TrkB signaling in rat hippocampus.", "16996037"),
    ],
    combination: [cite("The 52-person imaging study assigned separate Selank, Semax and placebo conditions. It did not measure the effects of combining the peptides.", "32342318")],
    focusA: [cite("The Selank anxiety report compared 30 participants with 32 receiving medazepam.", "18454096")],
    focusB: [cite("The Semax study tracked BDNF and functional recovery in 110 people after ischemic stroke.", "29798983")],
    records: ["32342318", "28702721", "30255741", "16996037", "18454096", "29798983"],
  },
  {
    pair: ["bremelanotide", "melanotan-ii"],
    updated: "2026-12-20",
    hook: [cite("Sexual desire, erections and pigmentation are distinct endpoints.", "210557", "8637402")],
    summary: [
      cite("Bremelanotide trials assessed distress and desire in premenopausal women with acquired, generalized low sexual desire.", "210557"),
      cite("The early melanotan II pilot recorded pigmentation and spontaneous erections in three men.", "8637402"),
      cite("Those observations can illuminate melanocortin biology, but they cannot substitute for a clinical measure of desire or its associated distress.", "210557", "8637402"),
    ],
    mechanism: [
      cite("The bremelanotide label links MC1R signaling to pigmentation and leaves the mechanism of improved desire unresolved.", "210557"),
      cite("Melanotan II researchers measured skin color directly.", "8637402"),
    ],
    combination: [cite("Neither of the two 24-week bremelanotide trials tested added melanotan II. Shared melanocortin activity leaves combined adverse effects uncertain.", "210557")],
    focusA: [cite("The two randomized trials measured desire and distress over 24 weeks. Adverse reactions led 18% on bremelanotide and 2% on placebo to stop.", "210557")],
    focusB: [cite("A separate crossover trial measured desire and erections in 10 men with erectile dysfunction. That study cannot establish effects on distress in women with HSDD.", "11018622")],
    records: ["210557", "8637402", "23121206", "23537392", "24355990", "11018622"],
  },
  {
    // The evidence is lopsided: controlled trials of SS-31 in people, against
    // none with results for injected MOTS-c. No cited study tests the pair.
    pair: ["ss-31", "mots-c"],
    updated: "2026-12-24",
    hook: [cite("One has completed controlled trials; the other has a trial without results.", "37268435", "NCT07505745")],
    summary: [
      cite("SS-31 has reached a phase 3 trial, which found no significant improvement in walking distance or fatigue in mitochondrial myopathy.", "37268435"),
      cite("Its accelerated approval covers Barth syndrome alone.", FORZINITY),
      cite("MOTS-c has a randomized trial under way in prediabetes, with no results posted.", "NCT07505745"),
      cite("Both improved physical performance in older mice, in separate experiments that cannot be ranked against each other.", "30597195", "33473109"),
    ],
    mechanism: [
      cite("SS-31 is a synthetic four-residue peptide that binds cardiolipin in the inner mitochondrial membrane.", FORZINITY),
      cite("MOTS-c is a natural 16-residue peptide encoded in mitochondrial DNA. In mice it influenced insulin resistance.", "25738459"),
    ],
    combination: [cite("The records cited here include no test of SS-31 and MOTS-c together. Safety and effect of the combination are unknown.", "37268435", "NCT07505745")],
    focusA: [cite("The SS-31 question is whether binding cardiolipin improves function in a defined disease. Trials in 218 people with myopathy and 12 with Barth syndrome missed their primary endpoints.", "37268435", "33077895")],
    focusB: [cite("The MOTS-c question is whether injections change insulin sensitivity in a planned 120 adults with prediabetes. Earlier human studies only measured natural levels.", "NCT07505745", "29593067")],
    records: [FORZINITY, "37268435", "33077895", "30597195", "NCT07505745", "25738459", "29593067", "33473109"],
  },
  {
    pair: ["sermorelin", "tesamorelin"],
    updated: "2026-12-25",
    hook: [cite("Children’s growth and abdominal fat in HIV are separate questions.", "18031173", "20101189")],
    summary: [
      cite("Both peptides are versions of growth hormone-releasing hormone, the signal that tells the pituitary to release growth hormone.", "18031173", "20101189"),
      cite("Sermorelin studies in children with growth hormone deficiency measured height.", "18031173"),
      cite("Tesamorelin trials in adults with HIV measured visceral fat, the fat around the organs.", "20101189"),
      cite("No study cited here compared the two, so neither result transfers to the other group.", "18031173", "20101189"),
    ],
    mechanism: [
      cite("Sermorelin is the first 29 residues of the hormone, the shortest piece with its full activity.", "18031173"),
      cite("Tesamorelin is a modified version of all 44 residues.", "20101189"),
    ],
    combination: [cite("Neither the 404-person tesamorelin trial nor the sermorelin studies in older men gave the two together. The effect of combining them is unknown.", "20101189", "1379256", "9005976")],
    focusA: [
      cite("In 10 older men, IGF-1 rose with the higher of two amounts given twice daily for two weeks.", "1379256"),
      cite("In 11 others, it did not change after six weeks of nightly injections.", "9005976"),
    ],
    focusB: [cite("Over six months, visceral fat fell 10.9% with tesamorelin and 0.6% with placebo. The early loss was rapidly reversed in people who switched to placebo.", "20101189")],
    records: ["18031173", "20101189", "1379256", "9005976", "2013-04827", "022505s018", "022505s020"],
  },
  {
    pair: ["kpv", "ll-37"],
    updated: "2026-12-26",
    hook: [cite("One has wound trials in people; the other has no human exposure data.", "34687253", "certain-bulk-drug-substances-use-compounding")],
    summary: [
      cite("Researchers have tested both peptides against microbes and for effects on inflammation.", "10670585", "18061177", "16716248"),
      cite("Only LL-37 has reached trials in people. The largest leg ulcer trial found no overall advantage for healing.", "34687253", "certain-bulk-drug-substances-use-compounding"),
      cite("KPV’s evidence comes from cells and mice.", "18061177", "10670585"),
      cite("A second group repeated a test against yeast and found at most a mild effect.", "19092131"),
      cite("Killing microbes in a dish does not show that either peptide treats an infection.", "10670585", "16716248"),
    ],
    mechanism: [
      cite("KPV is a 3-residue fragment of the hormone α-MSH. In cultured cells, the PepT1 transporter carried it inside and inflammatory signaling fell.", "18061177"),
      cite("LL-37 is a 37-residue human peptide that acts on microbes and on immune cells.", "16716248"),
    ],
    combination: [cite("No study cited here tested KPV with LL-37. FDA found no human exposure data for KPV products and lists possible immune reactions for LL-37.", "certain-bulk-drug-substances-use-compounding")],
    focusA: [cite("The KPV question is whether the fragment calms inflammation in the gut. It did so in two mouse models of colitis, and its uptake depended on PepT1.", "18061177")],
    focusB: [
      cite("The LL-37 question is whether it helps wounds heal. In 148 people with venous leg ulcers, it did not beat placebo overall.", "34687253"),
      cite("A trial in diabetic foot ulcers reported more granulation tissue, an earlier sign of repair.", "37480520"),
    ],
    records: ["34687253", "37480520", "18061177", "10670585", "19092131", "16716248", "certain-bulk-drug-substances-use-compounding", "21762664"],
  },
  {
    pair: ["mots-c", "epithalon"],
    updated: "2026-12-25",
    hook: [cite("Neither has shown slower aging in people.", "NCT07505745", "42884164")],
    summary: [
      cite("Older mice given MOTS-c performed better on physical tests.", "33473109"),
      cite("In a separate mouse study, Epithalon did not change average lifespan, although the longest-lived animals lived longer.", "14501183"),
      cite("In the laboratory, MOTS-c reduced signs of aging in mouse pancreatic cells.", "40855115"),
      cite("Epithalon lengthened telomeres in human cells.", "12937682"),
      cite("These are different measures of aging, and none of them shows a longer or healthier life in people.", "33473109", "14501183", "40855115", "12937682"),
    ],
    mechanism: [
      cite("MOTS-c is a 16-residue peptide encoded in mitochondrial DNA. It activated AMPK, an enzyme involved in energy use.", "25738459"),
      cite("Epithalon is a synthetic peptide of 4 residues that switched on telomerase in cultured cells.", "12937682"),
    ],
    combination: [cite("No study cited here gave MOTS-c with Epithalon. Each of the 2 mouse studies tested one peptide alone.", "33473109", "14501183")],
    focusA: [cite("The MOTS-c question is whether injections change insulin sensitivity in people. A trial planned for 120 adults with prediabetes is recruiting and has no posted results.", "NCT07505745")],
    focusB: [
      cite("The Epithalon question is whether effects on cells mean anything for lifespan. Average lifespan did not differ between groups of 54 mice.", "14501183"),
      cite("Often-cited human survival reports used Epithalamin, a different preparation.", "42884164"),
    ],
    records: ["33473109", "14501183", "40855115", "12937682", "NCT07505745", "42884164", "25738459", "12195242"],
  },
  {
    // Dihexa's mechanism paper is retracted. Cite the notice, never the paper.
    pair: ["semax", "dihexa"],
    updated: "2026-12-25",
    hook: [cite("A stroke study in people versus animal data, a failed trial of a related drug and a retraction.", "29798983", "41393340", "40312093")],
    summary: [
      cite("Semax has been studied in people after a stroke.", "29798983"),
      cite("Fosgonimeton, a drug that the body converts to dihexa, did no better than placebo in people with Alzheimer’s disease. FDA found no human exposure data for Dihexa acetate itself.", "41393340", "certain-bulk-drug-substances-use-compounding"),
      cite("Each peptide improved memory tests in mice bred to model Alzheimer’s disease, in separate experiments that cannot be ranked.", "41479572", "34827486"),
      cite("In 2025 a journal retracted the paper that proposed how Dihexa works.", "40312093"),
    ],
    mechanism: [
      cite("Semax is a 7-residue peptide built from a fragment of the hormone ACTH. It raised BDNF and TrkB activity in the rat hippocampus.", "16996037"),
      cite("Dihexa is an analog of angiotensin IV that activated PI3K/AKT signaling in mice.", "34827486"),
    ],
    combination: [cite("No study cited here gave Semax with Dihexa. The 110-person stroke study tested Semax alongside rehabilitation, and the Dihexa studies used animals.", "29798983", "34827486", "38489193")],
    focusA: [cite("The Semax question is whether it aids recovery after a stroke. In 110 people, higher BDNF went with better daily function, which cannot show that Semax caused the recovery.", "29798983")],
    focusB: [
      cite("The Dihexa question is whether the early animal results hold up. A 2013 rat study carries a notice of concern.", "34551989"),
      cite("In 2024, Dihexa did not protect rats in a model of Huntington’s disease.", "38489193"),
    ],
    records: ["29798983", "41479572", "16996037", "34827486", "40312093", "34551989", "38489193", "41393340", "certain-bulk-drug-substances-use-compounding", "semax-instructions"],
  },
  {
    pair: ["melanotan-ii", "afamelanotide"],
    updated: "2026-12-25",
    hook: [cite("An approved implant and an unapproved peptide with toxicity reports.", "210797", "23121206")],
    summary: [
      cite("Both peptides mimic a hormone that darkens skin.", "8637402", "11045725"),
      cite("Afamelanotide is approved as an implant for adults with erythropoietic protoporphyria, a rare disorder that makes light painful.", "210797"),
      cite("Two randomized trials support that use.", "26132941"),
      cite("Melanotan II’s pigment data come from three men, and a case report describes muscle breakdown after injection.", "8637402", "23121206"),
      cite("Approval of the implant says nothing about the safety of melanotan II.", "210797", "23121206"),
    ],
    mechanism: [
      cite("Afamelanotide copies α-MSH with 2 residues changed. In seven volunteers it raised eumelanin, the darker skin pigment.", "11045725"),
      cite("Melanotan II is a shorter, ring-shaped copy that also caused erections in its first study.", "8637402"),
    ],
    combination: [cite("No study cited here gave the two together. The 2 afamelanotide trials compared the implant with placebo.", "26132941")],
    focusA: [
      cite("The melanotan II question starts with safety. In the first study, 2 of 3 men had darker skin a week after the last injection.", "8637402"),
      cite("A trial in vitiligo is recruiting and has no posted results.", "NCT07437560"),
    ],
    focusB: [cite("The afamelanotide question is time in sunlight without pain. In the US trial of 94 people, the median was 69.4 hours with the implant and 40.8 hours with placebo.", "26132941")],
    records: ["210797", "26132941", "8637402", "11045725", "23121206", "NCT07437560", "24334249", "33721252", "25230094"],
  },
];

// Keep existing plain strings for search, metadata and structured data consumers.
export const reviews: Review[] = authored.map(({ hook, summary, mechanism, combination, focusA, focusB, ...pair }) => ({
  ...pair, passages: { hook, summary, mechanism, combination, focusA, focusB },
  hook: plainText(hook),
  summary: plainText(summary),
  mechanism: plainText(mechanism),
  combination: plainText(combination),
  focusA: plainText(focusA),
  focusB: plainText(focusB),
}));

export const halfLives: Record<string, { value: string; key: string }> = {
  semaglutide: { value: "~1 week", key: "215256" },
  tirzepatide: { value: "~5 days", key: "217806" },
  liraglutide: { value: "~13 hours", key: "206321" },
  tesamorelin: { value: "11 minutes (Egrifta WR)", key: "022505s020" },
  "cjc-1295": { value: "5.8–8.1 days", key: "16352683" },
  ipamorelin: { value: "2 hours", key: "10496658" },
  bremelanotide: { value: "~2.7 hours", key: "210557" },
};
