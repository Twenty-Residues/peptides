import type { ReviewDates } from "../src/lib/review";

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
  sermorelin: [gh, reserve, growth, "Height velocity"],
  "bpc-157": ["Tendon strength", "Collagen remodeling", "Intravenous safety"],
  "tb-500": ["Tendon strength", "Collagen remodeling", "Cardiovascular biomarkers"],
  selank: ["Anxiety behavior", "Brain connectivity", "Anxiety symptom scores"],
  semax: ["Anxiety behavior", "Brain connectivity", "Stroke rehabilitation"],
  bremelanotide: ["Sexual response", "Pigmentation", "Low sexual desire"],
  "melanotan-ii": ["Sexual response", "Pigmentation", "Toxicity reports"],
};

export type Review = ReviewDates & {
  pair: [string, string];
  hook: string;
  summary: string;
  mechanism: string;
  combination: string;
  focusA: string;
  focusB: string;
  records: string[];
};

export const reviews: Review[] = [
  {
    pair: ["semaglutide", "tirzepatide"],
    updated: "2026-12-20",
    hook: "A direct test of weight and waist change over 72 weeks.",
    summary: "SURMOUNT-5 randomly assigned 751 adults with obesity and no diabetes to tirzepatide or semaglutide. Mean weight loss reached 20.2% with tirzepatide and 13.7% with semaglutide. The open-label design matters when interpreting that gap. The trial measured weight and waist circumference, leaving cardiovascular events to separate studies.",
    mechanism: "Semaglutide activates the GLP-1 receptor. Tirzepatide also activates the GIP receptor.",
    combination: "SURMOUNT-5 assigned each participant to one drug. Its 72-week results cannot establish the safety of using the two together.",
    focusA: "SELECT addresses cardiovascular events with semaglutide in people with established cardiovascular disease and no diabetes over a mean follow-up of nearly 40 months.",
    focusB: "For waist circumference, the tirzepatide arm in SURMOUNT-5 averaged an 18.4 cm reduction against 13.0 cm with semaglutide.",
    records: ["40353578", "37952131", "215256", "217806"],
  },
  {
    pair: ["tirzepatide", "retatrutide"],
    hook: "Two phase 3 programs with different endpoints and follow-up.",
    summary: "Retatrutide adds a glucagon target to the two receptors activated by tirzepatide. Its 80-week TRIUMPH-1 report now includes knee pain and sleep apnea outcomes alongside weight. SURMOUNT-1 followed tirzepatide for 72 weeks. Subtracting those separate trial averages would give a misleading estimate of the benefit of the third target.",
    mechanism: "Tirzepatide acts at GIP and GLP-1 receptors. Retatrutide adds glucagon receptor activity.",
    combination: "The 80-week trial tested retatrutide against placebo. It cannot estimate adverse events from adding tirzepatide.",
    focusA: "SURMOUNT-1 reports weight and waist outcomes for 2,539 adults assigned to tirzepatide or placebo.",
    focusB: "TRIUMPH-1 separates retatrutide outcomes for people with knee osteoarthritis and obstructive sleep apnea at 80 weeks.",
    records: ["35658024", "217806", "42814954", "PMC11255275"],
  },
  {
    pair: ["semaglutide", "liraglutide"],
    updated: "2026-12-20",
    hook: "STEP 8 measured a 9.4 percentage point gap in one trial.",
    summary: "In STEP 8, adults without diabetes lost an average of 15.8% of baseline weight with semaglutide and 6.4% with liraglutide over 68 weeks. Gastrointestinal complaints were common in both groups. Treatment discontinuation showed a larger separation than the frequency of those complaints, a distinction the weight averages alone obscure.",
    mechanism: "Both activate GLP-1 receptors, but semaglutide persists for roughly a week and liraglutide for about 13 hours.",
    combination: "STEP 8 compared separate active arms with placebo. The Saxenda label advises against combining it with another GLP-1 receptor agonist.",
    focusA: "STEP 8 found that 38.5% of semaglutide participants reached at least 20% weight loss.",
    focusB: "For treatment persistence, 27.6% discontinued liraglutide for any reason in STEP 8, compared with 13.5% for semaglutide.",
    records: ["35015037", "215256", "206321", "27295427"],
  },
  {
    pair: ["semaglutide", "retatrutide"],
    hook: "Cardiovascular events and sleep apnea are separate outcomes.",
    summary: "SELECT counted heart attacks, strokes and cardiovascular deaths among people taking semaglutide or placebo. TRIUMPH-1 measured weight and, in relevant subgroups, joint pain and breathing interruptions with retatrutide. The latter trial adds evidence about obesity complications without answering the cardiovascular question that motivated SELECT.",
    mechanism: "Retatrutide engages GIP and glucagon receptors alongside GLP-1. Semaglutide targets GLP-1 alone.",
    combination: "The 80-week TRIUMPH-1 comparison used a placebo control, so it cannot resolve whether adding semaglutide changes tolerability.",
    focusA: "SELECT followed 17,604 participants with cardiovascular disease to assess semaglutide against placebo.",
    focusB: "Retatrutide investigators counted changes in sleep apnea events per hour at 80 weeks in participants with obstructive sleep apnea.",
    records: ["37952131", "215256", "42814954", "42904878"],
  },
  {
    pair: ["semaglutide", "cagrilintide"],
    hook: "REDEFINE 1 included each component separately.",
    summary: "REDEFINE 1 enrolled 3,417 adults and included semaglutide alone, cagrilintide alone, the combination and placebo. Most participants received the combination. Its reported 20.4% mean weight reduction belongs to that combined arm. Assigning the whole change to either component would erase the central distinction in the trial design.",
    mechanism: "Semaglutide stimulates the GLP-1 receptor, while cagrilintide is a long-acting analogue of the satiety hormone amylin.",
    combination: "REDEFINE 1 directly studied the combination for 68 weeks. The placebo comparison cannot tell us how much of the change each component caused.",
    focusA: "STEP 1 isolates semaglutide in a placebo-controlled study of 1,961 adults without diabetes.",
    focusB: "The cagrilintide dose-finding study compared 5 active amounts over 26 weeks and included a liraglutide arm.",
    records: ["40544433", "33567185", "34798060", "215256"],
  },
  {
    pair: ["liraglutide", "cagrilintide"],
    updated: "2026-12-20",
    hook: "One dose-finding study included a daily active comparator.",
    summary: "In the 26-week cagrilintide trial, the highest cagrilintide arm averaged 10.8% weight loss versus 9.0% with liraglutide under the trial product analysis. Participants could distinguish the different active treatments. The short comparison gives more context than a placebo contrast alone, but it leaves long-term maintenance unresolved.",
    mechanism: "Liraglutide activates GLP-1 receptors. The cagrilintide study instead examined an amylin signal over 26 weeks.",
    combination: "Liraglutide served as a separate comparator in the phase 2 trial. This trial cannot establish the safety of combining cagrilintide with liraglutide.",
    focusA: "Saxenda Study 3 examined liraglutide after a dietary run-in selected participants who had already lost weight.",
    focusB: "The 706-person cagrilintide trial separated a 26-week treatment period from six weeks of observation off treatment.",
    records: ["34798060", "206321", "40544433"],
  },
  {
    pair: ["tirzepatide", "liraglutide"],
    updated: "2026-12-20",
    hook: "Diabetes status changes which outcome a trial can answer.",
    summary: "Tirzepatide’s SURMOUNT-1 excluded people with diabetes and focused on weight change. Liraglutide’s LEADER enrolled people with type 2 diabetes at high cardiovascular risk and counted major cardiovascular events. The difference in populations is as important as the difference in receptors when interpreting these two records.",
    mechanism: "Liraglutide acts through GLP-1. Tirzepatide also stimulates the GIP receptor, giving it a second incretin target.",
    combination: "SURMOUNT-1 did not include liraglutide. The Saxenda label advises against combining it with another GLP-1 receptor agonist.",
    focusA: "SURMOUNT-1 tested three tirzepatide targets across 72 weeks, including 20 weeks of escalation.",
    focusB: "LEADER followed people with type 2 diabetes at high cardiovascular risk for a median of 3.8 years. Its results cannot establish long-term safety in people without diabetes.",
    records: ["35658024", "217806", "27295427", "206321"],
  },
  {
    pair: ["tirzepatide", "cagrilintide"],
    hook: "A 26-week dose search and a 72-week pivotal trial.",
    summary: "Cagrilintide researchers compared five weekly targets with placebo and an active comparator. Tirzepatide researchers tested three targets against placebo for almost three times as long. Both programs recorded gastrointestinal symptoms, but the shorter cagrilintide study gives participants much less time to report adverse events or discontinue treatment.",
    mechanism: "Tirzepatide activates GIP and GLP-1 receptors. Cagrilintide mimics amylin, a pancreatic signal involved in satiety.",
    combination: "The REDEFINE 1 combination used semaglutide. Its adverse event rates cannot be transferred to a tirzepatide and cagrilintide pairing.",
    focusA: "The tirzepatide label separates the 72-week obesity study from a second trial in adults with type 2 diabetes.",
    focusB: "The 26-week cagrilintide trial reports nausea separately from overall gastrointestinal events across its active arms.",
    records: ["35658024", "217806", "34798060", "40544433"],
  },
  {
    pair: ["cjc-1295", "ipamorelin"],
    updated: "2026-12-20",
    hook: "One growth hormone pulse versus several days of elevation.",
    summary: "CJC-1295 raised average growth hormone levels for at least six days in healthy adults. The ipamorelin infusion study recorded a single episode of growth hormone release. These studies tell us how long each signal lasted under different conditions. Neither measured a change in muscle strength or recovery from injury.",
    mechanism: "CJC-1295 mimics growth hormone releasing hormone at the GHRH receptor. Ipamorelin activates the ghrelin receptor, GHSR1a.",
    combination: "The two CJC-1295 trials lasted 28 and 49 days. Neither included an ipamorelin combination arm.",
    focusA: "CJC-1295 raised mean IGF-1 concentrations for 9 to 11 days after a single exposure.",
    focusB: "The ipamorelin infusion study measured a terminal half-life of 2 hours across five exposure levels.",
    records: ["16352683", "10496658", "9849822", "25331030", "certain-bulk-drug-substances-use-compounding", "26811125"],
  },
  {
    pair: ["tesamorelin", "cjc-1295"],
    updated: "2026-12-20",
    hook: "Visceral fat on a scan versus hormone levels in blood.",
    summary: "Tesamorelin trials measured changes in abdominal visceral fat by CT in adults with HIV-associated lipodystrophy. CJC-1295 researchers followed growth hormone and IGF-1 in healthy volunteers. A longer circulating half-life for CJC-1295 cannot tell us whether those volunteers would show the same change on a scan.",
    mechanism: "Both stimulate the GHRH receptor. The modified CJC-1295 molecule maintains exposure over days, whereas the WR label reports an 11-minute elimination half-life for tesamorelin.",
    combination: "The 26-week tesamorelin studies compared the original formulation with placebo. They did not test an additional GHRH analogue.",
    focusA: "Tesamorelin has two pivotal studies with a 26-week visceral fat endpoint in HIV-associated lipodystrophy.",
    focusB: "The CJC-1295 report estimates a half-life of 5.8 to 8.1 days in healthy adults.",
    records: ["022505s020", "16352683"],
  },
  {
    pair: ["sermorelin", "ghrp-2"],
    hook: "Why stimulation tests can disagree about pituitary reserve.",
    summary: "A normal response to sermorelin can miss growth hormone deficiency that originates in the hypothalamus. GHRP-2 investigators compared their stimulation test with insulin-induced hypoglycemia in adults awaiting pituitary surgery. The two records highlight different sources of diagnostic uncertainty, including the location of disease and the choice of reference test.",
    mechanism: "Sermorelin is a 29-residue GHRH analogue. GHRP-2 activates the ghrelin receptor and can stimulate growth hormone through a different signaling route.",
    combination: "A subset of 12 children received GHRH plus GHRP-2 in a stimulation experiment. That result cannot establish a long-term effect on height.",
    focusA: "The sermorelin review discusses changes in height velocity over 12 months alongside its diagnostic use.",
    focusB: "The GHRP-2 diagnostic study compared three tests in 71 adults with pituitary tumors.",
    records: ["18031173", "7559885", "23079545", "26811125"],
  },
  {
    pair: ["ghrp-2", "ghrp-6"],
    hook: "Different routes complicate the pediatric comparison.",
    summary: "Children in the GHRP-2 study underwent intravenous testing before a subset received an intranasal challenge. A separate GHRP-6 report compared an oral challenge with intravenous growth hormone releasing hormone. Selection of earlier responders makes the nasal results particularly hard to generalize to all children with short stature.",
    mechanism: "Both peptides engage GHSR1a. In the swine comparison, GHRP-2 showed greater potency but a lower maximum growth hormone response than GHRP-6.",
    combination: "The pediatric interaction study paired GHRP-2 with GHRH. Its 12-person subgroup provides no evidence for combining two ghrelin receptor agonists.",
    focusA: "All 15 children selected for nasal GHRP-2 testing had previously responded to intravenous stimulation.",
    focusB: "GHRP-6 researchers compared an oral stimulus with intravenous GHRH in children and separately measured stage 2 sleep in adults.",
    records: ["7559885", "7581965", "7617137", "9849822", "26811125"],
  },
  {
    pair: ["ipamorelin", "ghrp-2"],
    hook: "Hormone selectivity in animals and diagnostic performance in people.",
    summary: "The experiment often cited for ipamorelin’s selectivity compared adrenal hormone responses in swine. GHRP-2 has a separate human literature asking how accurately stimulation identifies severe growth hormone deficiency. An animal hormone panel and the sensitivity of a human diagnostic test answer different questions about pituitary function.",
    mechanism: "Both bind GHSR1a, but only GHRP-2 increased ACTH and cortisol relative to the GHRH response in the cited swine comparison of these two peptides.",
    combination: "The 71-patient diagnostic study evaluated GHRP-2 against other tests and provides no combined ipamorelin arm.",
    focusA: "The 5-level ipamorelin infusion study linked plasma exposure to the timing of one growth hormone pulse.",
    focusB: "In the Japanese cohort, the GHRP-2 test had 81.3% sensitivity for severe deficiency against the insulin tolerance test.",
    records: ["9849822", "10496658", "23079545", "26811125"],
  },
  {
    pair: ["ipamorelin", "ghrp-6"],
    hook: "Similar growth hormone responses can mask adrenal differences.",
    summary: "Ipamorelin and GHRP-6 produced similar growth hormone responses in a swine experiment. Cortisol and ACTH separated the two compounds in that model. In a different setting, researchers recorded overnight hormonal changes with GHRP-6 in men, while an ipamorelin trial examined recovery after abdominal surgery.",
    mechanism: "The GHSR1a agonists differed in adrenal signaling in swine. GHRP-6 increased ACTH and cortisol, while ipamorelin resembled the GHRH control.",
    combination: "The four intravenous GHRP-6 exposures in the sleep study were compared with placebo. The investigators did not study a second GHSR1a agonist alongside them.",
    focusA: "The phase 2 ipamorelin trial found no significant improvement in time to the first tolerated meal after bowel resection.",
    focusB: "The GHRP-6 sleep experiment distinguished increased stage 2 sleep from unchanged slow-wave sleep.",
    records: ["9849822", "25331030", "7617137", "26811125"],
  },
  {
    pair: ["hexarelin", "ghrp-2"],
    hook: "Can one challenge test assess two pituitary functions?",
    summary: "The hexarelin study asked whether a single challenge could assess both growth hormone and cortisol reserve. Its authors saw potential for growth hormone screening but found the cortisol response less useful. The GHRP-2 study instead estimated diagnostic accuracy for severe growth hormone deficiency against an insulin tolerance test.",
    mechanism: "Both activate GHSR1a. Hexarelin investigators measured the ACTH–cortisol pathway as a second test of pituitary reserve alongside growth hormone.",
    combination: "The 19-patient hexarelin study compared responses with insulin-induced hypoglycemia. GHRP-2 was not part of that challenge.",
    focusA: "The hexarelin paper reports why cortisol reserve remained uncertain in 19 patients with possible pituitary disease.",
    focusB: "The GHRP-2 study estimated 94.5% specificity against a defined severe growth hormone deficiency threshold.",
    records: ["10469018", "23079545", "26811125", "9849822"],
  },
  {
    pair: ["hexarelin", "ghrp-6"],
    hook: "A full day of sampling gives a different view from one night.",
    summary: "The hexarelin experiment followed six men for a full day and analyzed how much growth hormone each pulse released. The GHRP-6 experiment paired overnight blood sampling with a sleep recording. The reports differ on cortisol, but their sampling windows and routes make a direct comparison unreliable.",
    mechanism: "Both act at GHSR1a. The hexarelin report separated growth hormone pulse size from pulse frequency, whereas the GHRP-6 study tracked sleep stages alongside hormone release.",
    combination: "The 24-hour hexarelin experiment ended with a separate hexarelin challenge. It cannot establish how GHRP-6 would affect the same profile.",
    focusA: "Hexarelin increased growth hormone output without a measured change in IGF-1 during the one-day schedules.",
    focusB: "The GHRP-6 report quantified stage 2 sleep at about 270 minutes versus 245 minutes with placebo.",
    records: ["11888836", "7617137", "26811125"],
  },
  {
    pair: ["hexarelin", "ipamorelin"],
    hook: "A pulse measured after infusion versus total daily output.",
    summary: "Ipamorelin investigators modeled how blood concentrations predicted the timing of a growth hormone pulse after an infusion. Hexarelin investigators sampled repeatedly to estimate total secretion over a day. The first design describes an acute response, while the second can detect changes in the pattern of repeated pulses.",
    mechanism: "The two peptides engage the ghrelin receptor GHSR1a, but the hexarelin study also tracked prolactin, ACTH and cortisol across 24 hours.",
    combination: "The ipamorelin study included 5 infusion levels and no hexarelin arm. Concurrent receptor stimulation remains uncharacterized in these studies.",
    focusA: "The hexarelin study used 20-minute sampling intervals to examine growth hormone secretion in six young men.",
    focusB: "Ipamorelin investigators enrolled 8 healthy men at each exposure level to connect drug concentrations with hormone response.",
    records: ["11888836", "10496658", "26811125", "9849822"],
  },
  {
    pair: ["bpc-157", "tb-500"],
    updated: "2026-12-20",
    hook: "An Achilles tendon experiment leaves a molecular identity question.",
    summary: "A rat study compared BPC-157 with material the authors called synthetic thymosin beta-4 or TB-500. That wording matters because the catalog distinguishes a seven-residue fragment from the full protein. The report describes tendon strength and collagen organization, but its abstract alone cannot settle which molecular form the researchers tested.",
    mechanism: "The BPC-157 injury model examines matrix repair. Attribution of the same pathway to a 7-residue fragment requires confirmation of the tested material.",
    combination: "The 32-rat Achilles experiment included a combined arm and reported no additive effect. It provides no human combination safety data.",
    focusA: "The review found knee, bladder and IV reports. Four knee patients also received thymosin β4. The report cannot establish the safety of combining BPC-157 with the TB-500 fragment.",
    focusB: "The TB-500 question turns on whether the test material was the 7-residue fragment or the full 43-residue protein.",
    records: ["42542926", "40131143", "42885452", "34324435", "NCT07487363", "38382158"],
  },
  {
    pair: ["selank", "semax"],
    updated: "2026-12-20",
    hook: "A shared brain imaging experiment and two different clinical questions.",
    summary: "Researchers studied both peptides in a brain imaging experiment involving healthy participants. The separate clinical reports diverge sharply. Selank investigators measured anxiety symptoms against an active comparator, while Semax investigators followed functional recovery after ischemic stroke. A change in resting brain connectivity does not establish improvement in either clinical setting.",
    mechanism: "Selank researchers investigated GABA receptor modulation. Semax researchers measured BDNF and TrkB signaling in rat hippocampus.",
    combination: "The 52-person imaging study assigned separate Selank, Semax and placebo conditions. It did not measure the effects of combining the peptides.",
    focusA: "The Selank anxiety report compared 30 participants with 32 receiving medazepam.",
    focusB: "The Semax study tracked BDNF and functional recovery in 110 people after ischemic stroke.",
    records: ["32342318", "28702721", "30255741", "16996037", "18454096", "29798983"],
  },
  {
    pair: ["bremelanotide", "melanotan-ii"],
    updated: "2026-12-20",
    hook: "Sexual desire, erections and pigmentation are distinct endpoints.",
    summary: "Bremelanotide trials assessed distress and desire in premenopausal women with acquired, generalized low sexual desire. The early melanotan II pilot recorded pigmentation and spontaneous erections in three men. Those observations can illuminate melanocortin biology, but they cannot substitute for a clinical measure of desire or its associated distress.",
    mechanism: "The bremelanotide label links MC1R signaling to pigmentation and leaves the mechanism of improved desire unresolved. Melanotan II researchers measured skin color directly.",
    combination: "Neither of the two 24-week bremelanotide trials tested added melanotan II. Shared melanocortin activity leaves combined adverse effects uncertain.",
    focusA: "The two randomized trials measured desire and distress over 24 weeks. Adverse reactions led 18% on bremelanotide and 2% on placebo to stop.",
    focusB: "A separate crossover trial measured desire and erections in 10 men with erectile dysfunction. That study cannot establish effects on distress in women with HSDD.",
    records: ["210557", "8637402", "23121206", "23537392", "24355990", "11018622"],
  },
];

export const halfLives: Record<string, { value: string; key: string }> = {
  semaglutide: { value: "~1 week", key: "215256" },
  tirzepatide: { value: "~5 days", key: "217806" },
  liraglutide: { value: "~13 hours", key: "206321" },
  tesamorelin: { value: "11 minutes (Egrifta WR)", key: "022505s020" },
  "cjc-1295": { value: "5.8–8.1 days", key: "16352683" },
  ipamorelin: { value: "2 hours", key: "10496658" },
  bremelanotide: { value: "~2.7 hours", key: "210557" },
};
