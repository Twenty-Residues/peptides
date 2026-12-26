import { GLEMWAY, requireSource, sourceId } from "../../data/sources";
import { selections } from "./evidence-history";
import { monographReferences } from "./monograph-references";
import type { Peptide } from "./peptides";
import { isIsoDate, todayIso } from "./review";
import { reviewLock } from "./review-locks";

// Preserve the reviewed precision for each publication, label or registry posting.
// See docs/evidence-timeline.md for locators and the online/issue distinction.
const dates = {
  "34687253": "2021", "37480520": "2023",
  "11146367": "2000", jem157w: "2013",
  "16352683": "2006", "17018654": "2006",
  "12195242": "2002", "12937682": "2003", "42884164": "2026",
  "12750433": "2003", "18061177": "2008", "28143741": "2017",
  "18454096": "2008", "28280289": "2017",
  "16996037": "2006", "29798983": "2018",
  "35658024": "2022", "38078870": "2024", "217806": "2026-08", "215866": "2026-08",
  "26132939": "2015", "27295427": "2016", "28237263": "2017", "206321": "2026-02",
  "34798060": "2021", "40544433": "2025", [GLEMWAY]: "2026-12",
  "26132941": "2015", "210797": "2024-08",
  "022505s018": "2024-02", "022505s020": "2025-03",
  "37366315": "2023-06", "42814954": "2026-09", "42904878": "2026-10", "43001755": "2026-11",
  PMC6819021: "2019-11", "31599847": "2019-11", "210557": "2026-10",
  "34324435": "2021", NCT07437547: "2026-02-27", "42542926": "2026-07-23", "42885452": "2026-10",
  "33567185": "2021", "35441470": "2022", "37952131": "2023", "215256": "2026-05",
  "23327199": "2013", PMC11780596: "2025-01-15", PMC12123687: "2025-05-30",
  "10496658": "1999", "25331030": "2014",
  "9005976": "1997", "18031173": "1999", "2013-04827": "2013-03-04",
  "7559885": "1995", "9390009": "1997", "23079545": "2013",
  "7617137": "1995-05", "7581965": "1995-10", "42462342": "2026-07-16",
  "10469018": "1999", "11888836": "2002-03", "12144941": "2002-07",
  "certain-bulk-drug-substances-use-compounding": "2023-09-29",
  "20536472": "2010", "26056426": "2015", NCT03937882: "2026-08-28",
  "25738459": "2015", "29593067": "2018", NCT07505745: "2026-04-01",
  "16847171": "2006", NCT07437586: "2026-02-27",
  "38382158": "2024", NCT07487363: "2026-03-23",
  "8637402": "1996", "11018622": "2000", "23537392": "2013", NCT07437560: "2026-02-27",
  "23055539": "2013", "25187433": "2014", "34551989": "2021", "34827486": "2021", "40312093": "2025", "41393340": "2025-12-12",
  "23813215": "2013", "33077895": "2021", "37268435": "2023", "39605874": "2025", NCT07531251: "2026-04-15",
  "11371646": "2001", "19623253": "2009", "32444831": "2020", "34351816": "2021",
  "265572": "1977", "3622582": "1987", "1299794": "1992", "16539679": "2006",
  "16174713": "2005", "19820030": "2009", "28854728": "2017", "36287566": "2022", NCT07224438: "2025-11-04",
};
type Key = keyof typeof dates;
type Event = {
  source: Key;
  kind: string;
  title: string;
  text: string;
  action?: "correction" | "concern" | "retraction";
  target?: Key;
  replacedBy?: Key;
  excerpt?: string;
  safetyExcerpt?: string;
};

export const timelines: Partial<Record<string, Event[]>> = {
  "ll-37": [
    { source: "34687253", kind: "Clinical study", title: "Venous leg ulcers",
      excerpt: "Did not improve healing of hard-to-heal venous leg ulcers versus placebo in the full population",
      text: "Overall, the phase 2b trial found no significant improvement in healing with topical LL-37 compared with placebo. A later analysis suggested a benefit for larger ulcers. That finding needs confirmation." },
    { source: "37480520", kind: "Clinical study", title: "Diabetic foot ulcers",
      excerpt: "Increased granulation tissue in mildly infected diabetic foot ulcers versus placebo cream",
      text: "In a small trial of mildly infected ulcers, more granulation tissue formed with LL-37 cream than with placebo cream. This measure of new tissue growth cannot establish whether more wounds closed completely." },
  ],
  "aod-9604": [
    { source: "11146367", kind: "Animal study", title: "Weight gain in rats with obesity",
      excerpt: "Obese Zucker rats gained less weight",
      text: "Rats given AOD-9604 gained less weight over 19 days. Slower weight gain in rats cannot establish weight loss in people." },
    { source: "jem157w", kind: "Safety report", title: "Oral AOD-9604 in adults with obesity",
      safetyExcerpt: "24-week oral trial, researchers randomized 502 adults",
      text: "Across all groups, including placebo, 18 of 502 participants reported serious adverse events over 24 weeks. The authors attributed none to AOD-9604. Longer-term risks remain uncertain." },
  ],
  "cjc-1295": [
    { source: "16352683", kind: "Volunteer study", title: "Long-acting CJC-1295 in healthy adults",
      excerpt: "after a single dose in healthy adults",
      text: "After one dose, growth hormone stayed elevated for at least six days and IGF-1 for nine to eleven days. These trials did not include ipamorelin." },
    { source: "17018654", kind: "Volunteer study", title: "Overnight hormone pulses in healthy men",
      excerpt: "GH levels between pulses rose",
      text: "One week after exposure, growth hormone levels rose between pulses. Pulse frequency and size remained similar. These measurements cannot establish a clinical benefit." },
  ],
  epithalon: [
    { source: "12195242", kind: "Clinical study", title: "Synthetic Epitalon in people with retinal disease",
      excerpt: "study of retinitis pigmentosa reported improvement",
      text: "Researchers reported improvement in people with retinitis pigmentosa. The abstract leaves unclear how researchers assigned treatment or defined improvement." },
    { source: "12937682", kind: "Cell study", title: "Telomeres in cultured human cells",
      excerpt: "lengthened telomeres in cultured human fibroblasts",
      text: "Epithalon increased telomerase activity and lengthened telomeres in cultured fibroblasts. The experiment did not measure human lifespan." },
    { source: "42884164", kind: "Narrative review", title: "Synthetic Epitalon and Epithalamin",
      excerpt: "distinguished synthetic Epitalon from Epithalamin",
      text: "The review considered the two preparations separately. It found too little evidence to establish long-term safety or longer life in people." },
  ],
  kpv: [
    { source: "12750433", kind: "Animal study", title: "Inflammation in mice",
      excerpt: "independently of melanocortin receptors",
      text: "Mouse experiments suggested that KPV could reduce inflammation without acting through melanocortin receptors." },
    { source: "18061177", kind: "Laboratory study", title: "Colitis in mice and inflammation in cultured cells",
      excerpt: "two mouse models of colitis",
      text: "KPV reduced inflammation in two mouse models of colitis. In cultured cells, it reduced activation of NF-κB, a protein that regulates inflammation." },
    { source: "28143741", kind: "Animal study", title: "Two KPV formulations in mice",
      excerpt: "two nanoparticle formulations carrying KPV in a hydrogel",
      text: "Researchers compared two types of nanoparticles carrying KPV in a gel. Results varied with the formulation. The study cannot establish whether KPV treats colitis in people." },
  ],
  selank: [
    { source: "18454096", kind: "Clinical study", title: "Selank versus medazepam in 62 patients",
      excerpt: "similar anxiety relief with Selank and medazepam",
      text: "Researchers reported similar anxiety relief with both treatments. The abstract gives no follow-up after treatment to assess withdrawal or dependence." },
    { source: "28280289", kind: "Animal study", title: "Selank with diazepam in rats",
      safetyExcerpt: "tested Selank with diazepam in rats under stress",
      text: "Researchers studied the combination in rats under stress. The experiment cannot establish whether combining these drugs is safe in people." },
  ],
  semax: [
    { source: "16996037", kind: "Animal study", title: "Brain signaling in rats",
      excerpt: "BDNF and TrkB expression in the rat hippocampus",
      text: "Semax changed expression of the growth factor BDNF and its receptor TrkB in the rat hippocampus. This finding cannot establish a cognitive benefit in people." },
    { source: "29798983", kind: "Clinical study", title: "Rehabilitation in 110 people after stroke",
      excerpt: "higher plasma BDNF correlated with better Barthel Index scores",
      text: "Higher blood levels of BDNF correlated with better scores for daily activities. The association varied with rehabilitation timing and cannot show that Semax caused the improvement." },
  ],
  tirzepatide: [
    { source: "35658024", kind: "Clinical trial", title: "SURMOUNT-1 measured weight change",
      excerpt: "72 weeks on the top dose vs ~3.1% on placebo (SURMOUNT-1)",
      text: "At 72 weeks, participants lost about 20.9% of their weight on average with the highest dose of tirzepatide and 3.1% with placebo." },
    { source: "38078870", kind: "Withdrawal trial", title: "SURMOUNT-4 studied weight maintenance",
      excerpt: "participants switched to placebo regained weight over 52 weeks",
      text: "After 36 weeks on tirzepatide, participants who switched to placebo regained weight over the next 52 weeks. Those who continued lost more." },
    { source: "217806", kind: "US label revision", title: "Zepbound and oral contraception",
      safetyExcerpt: "Tirzepatide can reduce the effectiveness of oral hormonal contraceptives",
      text: "The Zepbound label warns that slower stomach emptying can make oral hormonal contraceptives less effective." },
    { source: "215866", kind: "US label revision", title: "Mounjaro and cardiovascular risk",
      excerpt: "reduce the risk of major adverse cardiovascular events in adults with type 2 diabetes",
      text: "The Mounjaro label includes reducing the risk of major cardiovascular events in adults with type 2 diabetes at high cardiovascular risk." },
  ],
  liraglutide: [
    { source: "26132939", kind: "Clinical trial", title: "SCALE studied adults without diabetes",
      excerpt: "8.0% mean body-weight loss vs 2.6% on placebo over 56 weeks",
      text: "Over 56 weeks, participants lost an average of 8.0% of their weight with liraglutide and 2.6% with placebo." },
    { source: "27295427", kind: "Clinical trial", title: "LEADER studied cardiovascular outcomes",
      excerpt: "Reduced major adverse cardiovascular events (hazard ratio 0.87)",
      text: "Liraglutide reduced major cardiovascular events in people with type 2 diabetes at high cardiovascular risk." },
    { source: "28237263", kind: "Follow-up", title: "SCALE followed adults with prediabetes",
      safetyExcerpt: "1,128 of 2,254 participants finished",
      text: "Only 1,128 of 2,254 participants completed 160 weeks. Researchers stopped following people who withdrew, leaving their later outcomes unknown." },
    { source: "206321", kind: "US label revision", title: "Saxenda and pregnancy",
      safetyExcerpt: "The Saxenda label advises stopping when pregnancy is recognized",
      text: "The Saxenda label advises stopping treatment when pregnancy is recognized because weight loss offers no benefit during pregnancy and may harm the fetus." },
  ],
  cagrilintide: [
    { source: "34798060", kind: "Phase 2", title: "Cagrilintide alone",
      excerpt: "6.0% to 10.8% mean weight loss across doses",
      text: "Assuming continued treatment, average weight loss at 26 weeks ranged from 6.0% to 10.8% across cagrilintide doses, compared with 3.0% with placebo." },
    { source: "40544433", kind: "Phase 3", title: "REDEFINE 1 tested the combination",
      excerpt: "Combined with semaglutide (CagriSema), produced 20.4% mean weight loss",
      text: "At 68 weeks, average weight loss was 20.4% with cagrilintide plus semaglutide and 3.0% with placebo. This comparison cannot isolate the effect of cagrilintide." },
    { source: GLEMWAY, kind: "US label", title: "Approval of the combination",
      safetyExcerpt: "7% of participants on the combination stopped treatment because of adverse reactions versus 3% on placebo",
      text: "FDA approved cagrilintide with semaglutide as Glemway. Cagrilintide alone is not approved. In the label's two weight-loss trials, 7% stopped because of adverse reactions versus 3% on placebo." },
  ],
  afamelanotide: [
    { source: "26132941", kind: "Clinical trials", title: "Time in sunlight without pain",
      excerpt: "Both randomized trials found longer pain-free sunlight exposure",
      text: "Two trials enrolled adults with erythropoietic protoporphyria. Those who received afamelanotide spent more time in sunlight without pain than those who received placebo." },
    { source: "210797", kind: "US label revision", title: "Scenesse and severe allergic reactions",
      safetyExcerpt: "serious allergic reactions to Scenesse, including anaphylaxis",
      text: "The label describes reports of anaphylaxis after approval. These reports cannot establish how often it occurs." },
  ],
  tesamorelin: [
    { source: "022505s018", kind: "US label revision", title: "Egrifta SV and blood glucose",
      safetyExcerpt: "Egrifta SV labeling describes glucose intolerance or diabetes",
      text: "The Egrifta SV label warns about glucose intolerance and diabetes. It also describes fluid retention and injection-site reactions." },
    { source: "022505s020", kind: "US label revision", title: "Egrifta WR has separate requirements",
      safetyExcerpt: "Pregnancy is a contraindication. Reducing visceral fat",
      text: "The WR label says the WR and SV formulations cannot substitute for one another. It lists pregnancy as a contraindication." },
  ],
  retatrutide: [
    { source: "37366315", kind: "Phase 2", title: "A 48-week weight trial",
      excerpt: "Mean loss was 24.2% in that group versus 2.1% with placebo",
      text: "Participants in the highest dose group lost an average of 24.2% of their weight, compared with 2.1% in the placebo group." },
    { source: "42814954", kind: "Phase 3", title: "TRIUMPH-1 measured weight change",
      excerpt: "2,339 adults with obesity without diabetes",
      text: "Researchers followed 2,339 adults with obesity and no diabetes for 80 weeks." },
    { source: "42904878", kind: "Phase 3", title: "TRIUMPH-2-OSA studied sleep apnea",
      excerpt: "448 adults with type 2 diabetes and moderate-to-severe sleep apnea",
      text: "Among 448 adults with type 2 diabetes and moderate-to-severe sleep apnea, breathing disruptions fell more with retatrutide than with placebo." },
    { source: "43001755", kind: "Phase 3", title: "TRIUMPH-4 studied knee pain",
      excerpt: "445 adults with obesity, with more serious adverse events than placebo",
      text: "In a trial of 445 adults with obesity and knee osteoarthritis, the retatrutide group reported less knee pain and had more serious adverse events than the placebo group." },
  ],
  bremelanotide: [
    { source: "PMC6819021", kind: "Clinical trials", title: "RECONNECT measured desire and distress",
      excerpt: "Across two 24-week RECONNECT trials",
      text: "Premenopausal women with acquired, generalized hypoactive sexual desire disorder reported greater improvements in desire and distress with bremelanotide than with placebo." },
    { source: "31599847", kind: "Open-label extension", title: "Who completed follow-up?",
      safetyExcerpt: "684 enrolled and 272 completed it",
      text: "Of 684 participants, 272 completed the 52-week extension. Everyone received bremelanotide, so there was no continuing placebo group." },
    { source: "210557", kind: "US label revision", title: "The label reports a separate outcome",
      excerpt: "satisfying sexual events, a secondary outcome",
      text: "Neither trial found a statistically significant difference from placebo in the change in the number of satisfying sexual events. This was a secondary outcome." },
  ],
  "bpc-157": [
    { source: "34324435", kind: "Human report", title: "Knee pain and mixed exposures",
      safetyExcerpt: "four also received thymosin β4",
      text: "Four participants also received thymosin beta-4. Without an untreated group, the study could not isolate the effect of BPC-157." },
    { source: "NCT07437547", kind: "Registry posting", title: "Hamstring trial first listed",
      excerpt: "The registered Phase 2 hamstring trial has no posted results.",
      text: "ClinicalTrials.gov first posted the record for a placebo-controlled trial of hamstring injury. At editorial review, the registry had no posted results." },
    { source: "42542926", kind: "Animal study", title: "Achilles tendon repair in rats",
      excerpt: "not significantly stronger than controls. Total tissue scores did not differ",
      text: "Four weeks after surgery, BPC-157 had not significantly improved breaking strength or total tissue scores compared with controls. Combining it with TB-500 added no benefit." },
    { source: "42885452", kind: "Systematic review", title: "Small human studies",
      safetyExcerpt: "plus an IV pilot (2)",
      text: "Reviewers found two small reports on knee or bladder symptoms and a two-person intravenous safety study. These studies cannot establish whether BPC-157 speeds hamstring recovery." },
  ],
  semaglutide: [
    { source: "33567185", kind: "Clinical trial", title: "STEP 1 measured weight change",
      excerpt: "14.9% mean body-weight loss",
      text: "Over 68 weeks, adults with obesity lost about 14.9% of their weight on average with semaglutide and 2.4% with placebo." },
    { source: "35441470", kind: "Follow-up", title: "After treatment ended",
      excerpt: "regained about two-thirds",
      text: "In the year after semaglutide and lifestyle support ended, participants regained about two-thirds of their previous weight loss on average." },
    { source: "37952131", kind: "Clinical trial", title: "SELECT studied cardiovascular events",
      excerpt: "overweight or obesity without diabetes (SELECT)",
      text: "In adults with cardiovascular disease, excess weight and no diabetes, semaglutide reduced the relative risk of major cardiovascular events by about 20%." },
    { source: "215256", kind: "US label revision", title: "Wegovy guidance varies by use",
      text: "Pregnancy guidance depends on the indication. The tablets carry a breastfeeding precaution." },
  ],
  "thymosin-alpha-1": [
    { source: "23327199", kind: "Superseded claim", title: "ETASS gave mixed results",
      replacedBy: "PMC11780596",
      text: "The statistical conclusion depended on the analysis. The larger TESTS trial now informs the survival assessment." },
    { source: "PMC11780596", kind: "Corrected trial", title: "TESTS compared treatment with placebo",
      text: "In the corrected analysis, 28-day mortality was 23.4% with thymosin alpha-1 and 24.1% with placebo." },
    { source: "PMC12123687", kind: "Correction", title: "The BMJ corrected the TESTS analysis",
      action: "correction", target: "PMC11780596",
      text: "The journal corrected the survival analysis after updating follow-up for nine participants." },
  ],
  ipamorelin: [
    { source: "10496658", kind: "Volunteer study", title: "Growth hormone release",
      excerpt: "single, dose-dependent GH pulse in healthy volunteers",
      text: "Researchers measured a brief rise in growth hormone in healthy volunteers. The size of the rise varied with the dose." },
    { source: "25331030", kind: "Phase 2", title: "Eating after bowel surgery",
      excerpt: "Did not significantly shorten time to first tolerated meal",
      text: "After bowel resection, patients who received ipamorelin did not tolerate a meal significantly sooner than those who received placebo." },
    { source: "certain-bulk-drug-substances-use-compounding", kind: "FDA 503B listing", title: "Ipamorelin acetate and compounding",
      safetyExcerpt: "FDA cites serious events including death during IV research",
      text: "FDA added ipamorelin acetate to category 2 for substances that may pose significant safety risks in compounding. It cites serious events, including death, in intravenous research. The summary does not identify a trial number or establish causation." },
  ],
  sermorelin: [
    { source: "9005976", kind: "Uncontrolled study", title: "Six weeks in older men",
      safetyExcerpt: "Eleven men aged 64 to 76 received GHRH(1–29)",
      text: "In 11 older men, nighttime growth hormone rose with GHRH(1–29). Body composition showed no significant change. The study lacked a control group." },
    { source: "18031173", kind: "Pediatric review", title: "Growth in children",
      excerpt: "prepubertal children with idiopathic GH deficiency",
      text: "The review described faster growth over 12 months in prepubertal children with growth hormone deficiency. These findings cannot predict benefits in adults." },
    { source: "2013-04827", kind: "FDA determination", title: "Why Geref left the market",
      excerpt: "FDA withdrew both Geref approvals in 2009",
      text: "FDA withdrew both approvals at the manufacturer’s request, effective June 18, 2009. In 2013, FDA determined that neither safety nor effectiveness concerns prompted the withdrawal from sale." },
  ],
  "ghrp-2": [
    { source: "7559885", kind: "Diagnostic study", title: "Growth hormone testing in children",
      excerpt: "Produced GH responses in children equal to GHRH",
      text: "Researchers compared growth hormone release in children after GHRP-2 and growth hormone-releasing hormone." },
    { source: "9390009", kind: "Pediatric follow-up", title: "Growth and follow-up",
      safetyExcerpt: "Fifteen children participated for six months",
      text: "Fifteen children took part for six months. Six continued for 18 to 24 months. Growth measurements cannot establish effects on puberty or later fertility." },
    { source: "23079545", kind: "Diagnostic study", title: "Stimulation tests in adults",
      excerpt: "higher peak GH than the insulin tolerance test",
      text: "Growth hormone peaked higher with GHRP-2 than with the insulin tolerance test. The test comparison cannot establish a treatment benefit." },
    { source: "certain-bulk-drug-substances-use-compounding", kind: "FDA 503B listing", title: "Injectable and nasal GHRP-2",
      safetyExcerpt: "FDA lists reports of infection, pancreatitis",
      text: "FDA added GHRP-2 for injectable and nasal use to category 2 for substances that may pose significant safety risks in compounding. It cites reports of infection, pancreatitis and increased insulin requirements. The reports do not establish causation." },
  ],
  "ghrp-6": [
    { source: "7617137", kind: "Sleep study", title: "Overnight changes in healthy men",
      excerpt: "increased stage 2 sleep in healthy men",
      text: "Compared with placebo, GHRP-6 increased stage 2 sleep and overnight levels of growth hormone, ACTH and cortisol. Longer-term effects remain unclear." },
    { source: "7581965", kind: "Pediatric study", title: "Hormone responses in children",
      safetyExcerpt: "seven took part in a comparison of oral GHRP-6",
      text: "Seven children of short stature took part in a comparison of growth hormone release after oral GHRP-6 and intravenous growth hormone-releasing hormone." },
    { source: "certain-bulk-drug-substances-use-compounding", kind: "FDA 503B listing", title: "Blood glucose and insulin sensitivity",
      safetyExcerpt: "FDA flags reduced insulin sensitivity",
      text: "FDA added GHRP-6 to category 2 for substances that may pose significant safety risks in compounding. It flagged reduced insulin sensitivity and higher blood glucose as potential risks without estimating their frequency." },
    { source: "42462342", kind: "Phase 3", title: "A stroke trial missed its endpoint",
      excerpt: "did not differ from standard care in disability, daily function or survival",
      text: "Researchers gave GHRP-6 with EGF to 95 people after stroke and standard care to 93. Disability and survival did not differ. The trial was not blinded." },
  ],
  hexarelin: [
    { source: "10469018", kind: "Diagnostic study", title: "Testing pituitary function",
      excerpt: "as a test of pituitary reserve",
      text: "In people with pituitary disease, growth hormone peaked higher after hexarelin than after insulin-induced low blood sugar." },
    { source: "11888836", kind: "Volunteer study", title: "Hormone release over one day",
      safetyExcerpt: "In six healthy men, subcutaneous exposure increased 24-hour GH secretion",
      text: "Researchers measured increased growth hormone secretion over 24 hours in six healthy men." },
    { source: "12144941", kind: "Surgical study", title: "Cardiac output during bypass surgery",
      excerpt: "During coronary bypass surgery, cardiac output",
      text: "Cardiac output rose for up to 90 minutes during surgery. This brief observation cannot establish whether hexarelin improved recovery." },
  ],
  "thymosin-beta-4": [
    { source: "20536472", kind: "Volunteer study", title: "Short-term intravenous safety",
      safetyExcerpt: "40 healthy volunteers examined single IV exposure",
      text: "In 40 healthy volunteers, researchers reported mild or moderate adverse events and no serious events. The study followed repeated doses for only 14 days." },
    { source: "26056426", kind: "Dry eye trial", title: "Eye drops in 72 participants",
      excerpt: "Missed both primary endpoints",
      text: "The eye drops missed both main goals for discomfort and staining of the lower cornea. Some secondary measures improved." },
    { source: "NCT03937882", kind: "Registry results", title: "ARISE-3 results first posted",
      excerpt: "ARISE-3 enrolled 700 people and reported primary outcomes for 699",
      text: "Of 700 people who enrolled, 699 contributed to the main analyses. Eye discomfort fell by an average of 0.4 points with both RGN-259 eye drops and placebo." },
  ],
  "mots-c": [
    { source: "25738459", kind: "Animal study", title: "Metabolic effects in mice",
      excerpt: "MOTS-c prevented insulin resistance",
      text: "MOTS-c prevented insulin resistance and diet-related obesity in mice. The experiment cannot establish a benefit in people." },
    { source: "29593067", kind: "Observational study", title: "Naturally occurring MOTS-c in blood",
      excerpt: "Researchers measured circulating MOTS-c in ten lean adults",
      text: "Among 20 adults, higher MOTS-c levels tracked with greater insulin resistance only in the lean group. Researchers measured existing levels without giving participants MOTS-c." },
    { source: "NCT07505745", kind: "Registry posting", title: "MOTS-MET first listed",
      excerpt: "The randomized MOTS-MET trial",
      text: "MOTS-MET compares injected MOTS-c with placebo in adults with prediabetes. At editorial review, the registry had no posted results." },
  ],
  "ghk-cu": [
    { source: "16847171", kind: "Skin study", title: "Topical GHK-Cu after laser resurfacing",
      excerpt: "higher patient satisfaction with GHK-Cu",
      text: "Participants reported higher satisfaction with GHK-Cu. At 12 weeks, assessments of wrinkles and skin quality showed no significant advantage." },
    { source: "NCT07437586", kind: "Registry posting", title: "CuHeal first listed",
      excerpt: "compares GHK-Cu gel with vehicle gel",
      text: "CuHeal compares how quickly acute wounds close with GHK-Cu gel or the same gel without GHK-Cu. At editorial review, the registry had no posted results." },
  ],
  "tb-500": [
    { source: "38382158", kind: "Cell study", title: "TB-500 and its breakdown products",
      excerpt: "only a breakdown product (Ac-LKKTE)",
      text: "Only the breakdown product Ac-LKKTE showed significant activity in the wound healing test. The intact TB-500 fragment showed no significant effect." },
    { source: "NCT07487363", kind: "Registry posting", title: "TBRIDGE-CV first listed",
      excerpt: "Its endpoints do not measure tendon or muscle repair",
      text: "This trial studies the fragment in people with stable cardiovascular disease. It does not measure tendon or muscle repair. At editorial review, the registry had no posted results." },
    { source: "42542926", kind: "Animal study", title: "Achilles tendon repair in rats",
      excerpt: "no sequence for the material, so its identity is uncertain",
      text: "Four weeks after surgery, breaking strength and total tissue scores were better than in controls. The paper gives no sequence for its TB-500, so the result may not apply to the seven-residue fragment." },
  ],
  "melanotan-ii": [
    { source: "8637402", kind: "Pilot study", title: "Skin pigmentation in three volunteers",
      excerpt: "Two of three volunteers showed increased pigmentation",
      text: "Two volunteers had more skin pigmentation at follow-up. A study this small cannot establish long-term safety." },
    { source: "11018622", kind: "Crossover trial", title: "Erectile response in ten men",
      excerpt: "erections after 12 of 19 melanotan II injections",
      text: "Ten men with erectile dysfunction reported erections after 12 of 19 melanotan II injections and 1 of 21 placebo injections." },
    { source: "23537392", kind: "Case report", title: "Priapism after an overdose",
      safetyExcerpt: "priapism after a melanotan II overdose",
      text: "Doctors reported a prolonged erection after a melanotan II overdose. This is a medical emergency. One case cannot establish how often it happens." },
    { source: "NCT07437560", kind: "Registry posting", title: "Vitiligo trial first listed",
      excerpt: "melanotan II alongside phototherapy for vitiligo",
      text: "The trial compares melanotan II with placebo alongside light therapy for vitiligo. At editorial review, the registry had no posted results." },
  ],
  dihexa: [
    { source: "23055539", kind: "Concern flagged", title: "McCoy and colleagues studied rats",
      text: "The journal later issued a notice of concern about this paper." },
    { source: "25187433", kind: "Retracted paper", title: "Benoist and colleagues studied a mechanism",
      text: "The journal retracted this paper in 2025. Its findings do not support the current assessment." },
    { source: "34551989", kind: "Notice of concern", title: "The journal flagged the 2013 rat study",
      action: "concern", target: "23055539",
      text: "This notice concerns the McCoy paper. The separate retraction concerns the Benoist paper." },
    { source: "34827486", kind: "Animal study", title: "An independent group studied mice",
      excerpt: "independent group reported better spatial learning",
      text: "Sun and colleagues examined spatial learning in a mouse model of Alzheimer’s disease. This animal study cannot establish a benefit in people." },
    { source: "40312093", kind: "Retraction", title: "The journal retracted the 2014 paper",
      action: "retraction", target: "25187433",
      text: "The retraction applies to the mechanism paper by Benoist and colleagues." },
    { source: "41393340", kind: "Clinical study", title: "A related drug in Alzheimer’s disease",
      excerpt: "did no better than placebo",
      text: "The LIFT-AD trial tested fosgonimeton, which the body converts to dihexa. It missed its primary and secondary endpoints." },
  ],
  "ss-31": [
    { source: "23813215", kind: "Animal study", title: "Cardiolipin binding in injured rat kidneys",
      excerpt: "SS-31 bound cardiolipin",
      text: "SS-31 bound a fat in the inner mitochondrial membrane and protected that membrane during interrupted blood flow. The experiment used rats." },
    { source: "33077895", kind: "Clinical study", title: "TAZPOWER in Barth syndrome",
      excerpt: "neither primary endpoint was met",
      text: "In 12 randomized participants, walking distance and fatigue did not improve significantly over placebo." },
    { source: "37268435", kind: "Clinical study", title: "MMPOWER-3 in mitochondrial myopathy",
      excerpt: "missed both primary endpoints",
      text: "The phase 3 trial in 218 people found no significant difference from placebo in walking distance or fatigue at 24 weeks." },
    { source: "39605874", kind: "Clinical study", title: "ReCLAIM-2 in dry macular degeneration",
      excerpt: "phase 2 ReCLAIM-2 trial missed both primary endpoints",
      text: "The trial missed both primary endpoints. Slower loss of the ellipsoid zone was an additional measure, which a phase 3 trial is now testing." },
    { source: "NCT07531251", kind: "Registry posting", title: "Barth syndrome trial first listed",
      excerpt: "plans to assess its primary endpoint at 72 weeks",
      text: "The randomized trial was recruiting at editorial review, with a primary endpoint planned for 72 weeks. Registration is not a result." },
  ],
  humanin: [
    { source: "11371646", kind: "Cell study", title: "Nerve cells and Alzheimer’s-linked genes",
      excerpt: "prevented death of cultured nerve cells",
      text: "Humanin prevented cell death in culture. The experiment did not test treatment of Alzheimer’s disease." },
    { source: "19623253", kind: "Animal study", title: "Insulin sensitivity in rodents",
      excerpt: "improved insulin sensitivity in rodents",
      text: "Humanin infused into the brain improved insulin sensitivity in rodents. The study cannot establish the same effect in people." },
    { source: "32444831", kind: "Animal study", title: "Tumor growth in mice",
      excerpt: "accelerated tumor growth",
      text: "In mice with triple-negative breast tumors, humanin sped up growth and weakened chemotherapy." },
    { source: "34351816", kind: "Observational study", title: "Natural humanin after exercise",
      excerpt: "natural humanin levels in blood rose",
      text: "Levels rose after endurance exercise in a study of 30 people. Participants did not receive humanin." },
  ],
  dsip: [
    { source: "265572", kind: "Animal study", title: "Isolation from rabbit blood",
      excerpt: "increased slow-wave activity",
      text: "Researchers reported the nine-residue sequence and found more slow-wave brain activity in rabbits after infusion into the brain." },
    { source: "3622582", kind: "Clinical study", title: "Seven nights in 14 people with insomnia",
      excerpt: "reported better sleep and daytime alertness",
      text: "The placebo-controlled study reported better sleep and alertness. Its small size limits what it can show." },
    { source: "1299794", kind: "Clinical study", title: "Sixteen people with chronic insomnia",
      excerpt: "Subjective sleep quality did not change",
      text: "Two sleep measures improved slightly. The authors said part of the effect could reflect a chance change in the placebo group." },
    { source: "16539679", kind: "Narrative review", title: "A review questions the sleep hypothesis",
      excerpt: "extremely poorly documented",
      text: "The review found that no gene, precursor protein or receptor had been isolated. It called the link with sleep weak." },
  ],
  kisspeptin: [
    { source: "16174713", kind: "Volunteer study", title: "Hormone release in six healthy men",
      excerpt: "raised LH, FSH and testosterone",
      text: "An infusion of kisspeptin-54 raised three reproductive hormones compared with saline. The study did not test a treatment." },
    { source: "19820030", kind: "Clinical study", title: "Repeated injections in absent periods",
      excerpt: "much smaller after two weeks",
      text: "The hormone response faded over two weeks of repeated injections. Each group had five participants." },
    { source: "28854728", kind: "Clinical study", title: "A second injection during IVF",
      excerpt: "71% reached the target egg yield",
      text: "More women reached the target egg yield with a second injection than with saline. The trial did not include an established trigger." },
    { source: "36287566", kind: "Clinical study", title: "Brain responses in women with low desire",
      excerpt: "changed brain responses to sexual images in 32 women",
      text: "One infusion changed brain responses on imaging. The trial did not test whether desire improves with ongoing treatment." },
    { source: "NCT07224438", kind: "Registry posting", title: "Hypothalamic amenorrhea trial first listed",
      excerpt: "has a single group",
      text: "The trial was recruiting at editorial review. Without a comparison group, it cannot isolate the effect of kisspeptin." },
  ],
};

// Resolve after D4 has validated the active passages, notices and replacement.
export function resolveTimeline(p: Peptide, events = timelines[p.slug]) {
  if (!events) return null;
  const refs = monographReferences(p);
  const source = (key: Key) => requireSource(refs, key, p.slug);
  const records = selections[p.slug].records;
  const keys = events.map(e => e.source);
  function invalid(reason: string): never {
    throw new Error(p.slug + ": invalid timeline " + reason);
  }
  if (p.reviewed !== reviewLock(p.slug) || p.supersededBy || keys.length < 2 || new Set(keys).size !== keys.length) {
    invalid("review or duplicate source");
  }
  const actions = events.filter(e => e.action);
  if (actions.length !== records.filter(r => r.notice).length ||
      events.filter(e => e.replacedBy).length !== records.filter(r => r.replacedBy).length) invalid("history links");
  return events.map((event, i) => {
    const { source: key, target, action, replacedBy, excerpt, safetyExcerpt } = event;
    const date = dates[key];
    const day = date.length === 4 ? date + "-01-01" : date.length === 7 ? date + "-01" : date;
    if (!isIsoDate(day) || day > todayIso() || day > p.reviewed || (i && dates[keys[i - 1]] > date)) invalid("date");
    const notice = actions.find(a => a.target === key);
    // The retracted paper is intentionally absent from the bibliography.
    const citations: Key[] = key === "25187433" ? [] : [key];
    if (notice) citations.push(notice.source);
    if (action || target) {
      if (!target || !action || !keys.slice(0, i).includes(target) ||
          !records.some(r => r.id === sourceId(source(key).href) && r.notice?.kind === action &&
            r.notice.affected === (target === "25187433" ? "https://pubmed.ncbi.nlm.nih.gov/25187433/" : source(target).href))) {
        invalid("notice target");
      }
    }
    if (replacedBy) {
      if (!keys.slice(i + 1).includes(replacedBy) ||
          !records.some(r => r.id === sourceId(source(key).href) && r.replacedBy === sourceId(source(replacedBy).href))) {
        invalid("replacement");
      }
      citations.push(replacedBy);
    }
    if (excerpt && p.claims.filter(c => !c.supersededBy && c.source?.href === source(key).href &&
        c.text.includes(excerpt)).length !== 1) invalid("claim support");
    if (safetyExcerpt && p.safety?.filter(row => row.source?.href === source(key).href &&
        row.text.includes(safetyExcerpt)).length !== 1) invalid("safety support");
    // Only these three rows on the shared FDA page have this verified listing date.
    if (key === "certain-bulk-drug-substances-use-compounding" &&
        (!["ipamorelin", "ghrp-2", "ghrp-6"].includes(p.slug) || event.kind !== "FDA 503B listing" || !safetyExcerpt)) {
      invalid("FDA listing");
    }
    if (key.startsWith("NCT")) {
      const kind = key === "NCT03937882" ? "Registry results" : "Registry posting";
      if (event.kind !== kind || !excerpt) invalid("registry event");
    }
    if (key === "NCT07437547" && (selections[p.slug].kind !== "Registry review" ||
        !records.some(r => r.id === sourceId(source(key).href)))) invalid("registry review");
    if (!citations.length) invalid("uncited event");
    const warning = Boolean(replacedBy || [action, notice?.action].some(a => a === "concern" || a === "retraction"));
    return { ...event, date, warning, citations: citations.map(k => refs.indexOf(source(k)) + 1) };
  });
}
