import type { ChangeLogEntry, Source } from "./peptides";

/**
 * The news desk.
 *
 * Neutrality here is structural, not tonal. Every story is forced into the
 * same three blocks — what the record establishes, what it does not, and what
 * would change the answer — and every source is graded by whether it is the
 * record itself or someone's report of it. We publish the question, not the
 * verdict.
 */

export type NewsCategory =
  | "enforcement"
  | "regulation"
  | "litigation"
  | "clinical"
  | "industry"
  | "science";

export const CATEGORY_LABEL: Record<NewsCategory, string> = {
  enforcement: "Enforcement",
  regulation: "Regulation",
  litigation: "Litigation",
  clinical: "Clinical research",
  industry: "Industry",
  science: "Science",
};

/**
 * primary   — the record itself: court filing, agency letter, trial registry,
 *             the company's own release.
 * secondary — a report about the record. Useful; never load-bearing alone.
 */
export type SourceGrade = "primary" | "secondary";

export type NewsSource = Source & {
  grade: SourceGrade;
  /** What this source is, in a few words (e.g. "DOJ press release"). */
  kind: string;
};

export type NewsStatus = "developing" | "updated" | "settled";

export const STATUS_LABEL: Record<NewsStatus, string> = {
  developing: "Developing",
  updated: "Updated",
  settled: "Settled record",
};

export type NewsStory = {
  slug: string;
  title: string;
  /**
   * Optional card and share-image headline, ~80 characters at most. Falls
   * back to `title`. Must say the same thing as the title, only shorter.
   */
  shortTitle?: string;
  /** One-sentence dek. States the fact, not the take. */
  dek: string;
  category: NewsCategory;
  /** ISO date first published on peptides.info. */
  published: string;
  /** ISO date of last substantive revision. */
  updated?: string;
  status: NewsStatus;
  /** What the cited record establishes. Each line should trace to a source. */
  documented: string[];
  /** What the record does not establish — the claims circulating that it can't carry. */
  notEstablished: string[];
  /** The specific evidence that would move this story. */
  wouldChange: string;
  /** One neutral question both camps have to answer. The share hook. */
  openQuestion: string;
  /** Monograph slugs this story touches. */
  compounds: string[];
  /**
   * For trial-result and enforcement stories: per compound slug, one line on
   * why the monograph already reflects this story (or why the story changes
   * nothing in it). scripts/check-supersession.mjs requires this, or a
   * `supersededBy` on the entry or one of its claims pointing here, for every
   * compound listed.
   */
  newsReflected?: Record<string, string>;
  sources: NewsSource[];
  changelog?: ChangeLogEntry[];
};

export const news: NewsStory[] = [
  {
    slug: "vyleesi-bremelanotide-lactation-label-2026",
    title: "Vyleesi label reports low transfer into breast milk in a study of 10 women",
    dek: "The October 2026 FDA label reports milk measurements after one exposure and leaves infant outcomes unmeasured.",
    category: "regulation",
    published: "2026-12-20",
    status: "settled",
    documented: [
      "The 2019 label had no human milk data. Section 8.2 of the October 2026 label describes 10 healthy lactating women between 10 days and six months postpartum.",
      "Over 24 hours after a single injection, the estimated infant dose through milk was 0.132% of the maternal dose adjusted for body weight. At 24 hours, concentrations were below the measurement limit in every milk sample.",
      "The label describes transfer as clinically insignificant and says effects on breastfed infants are unlikely at that exposure.",
    ],
    notEstablished: [
      "The study measured milk concentrations. It did not follow breastfed infants for adverse effects or establish how repeated exposure affects them. The label reports no data on milk production.",
      "Pregnancy is a separate question. Seven pregnancies reported in the clinical program cannot establish human risk. Animal studies found developmental harm. The label advises effective contraception during treatment and stopping if pregnancy is suspected.",
    ],
    wouldChange: "A study following mothers and infants over repeated exposures could measure milk production, infant growth and adverse events directly.",
    openQuestion: "How do measured infant outcomes compare across different durations of exposure through milk?",
    compounds: ["bremelanotide"],
    newsReflected: {
      bremelanotide: "The safety section now separates milk transfer, infant outcomes and pregnancy evidence.",
    },
    sources: [
      {
        grade: "primary",
        kind: "FDA prescribing information",
        label: "Vyleesi, October 2026, sections 8.1–8.3",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
      },
      {
        grade: "primary",
        kind: "Original FDA prescribing information",
        label: "Vyleesi, June 2019, section 8.2",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2019/210557s000lbl.pdf",
      },
    ],
  },
  {
    slug: "bremelanotide-reconnect-desire-distress-sexual-events",
    title: "Bremelanotide trials found better desire and distress scores, no clear change in satisfying sexual event counts",
    shortTitle: "Bremelanotide improved desire scores without a clear change in event counts",
    dek: "Two 24-week trials asked premenopausal women how often they felt desire and how much low desire bothered them.",
    category: "clinical",
    published: "2026-12-20",
    status: "settled",
    documented: [
      "The two RECONNECT trials randomized 1,267 premenopausal women with acquired, generalized hypoactive sexual desire disorder (HSDD). Acquired means the difficulty developed after a period without it. Generalized means it occurred across situations, partners and types of stimulation.",
      "In the pooled analysis, the improvement over placebo averaged 0.35 points for desire on a scale from 1.2 to 6 and 0.33 points for distress on a scale from 0 to 4. Both differences were statistically significant.",
      "The FDA label reports no statistically significant difference between groups in the change in the number of satisfying sexual events in either trial. This was a secondary outcome.",
      "Nausea affected 40.0% on bremelanotide and 1.3% on placebo. Adverse reactions led 18% and 2%, respectively, to stop treatment.",
      "Only women who finished the 24 weeks without a serious adverse event could enter the 52-week open-label extension. Of 856 eligible women, 684 joined and 272 finished. Everyone received bremelanotide. Adverse events and withdrawal of consent were common reasons for leaving.",
      "Participants reported improved desire and less distress relative to baseline during the extension. The extension had no placebo group.",
    ],
    notEstablished: [
      "With fewer than half of entrants finishing and no continuing placebo comparison, the extension cannot establish how much benefit persisted because of treatment. A group average cannot predict whether an individual will notice a meaningful change. A count of sexual events cannot tell us how distressed someone feels about low desire.",
      "The results do not establish effects on orgasm, fertility or erectile dysfunction in men. FDA approval excludes sexual performance enhancement and does not extend to postmenopausal women.",
    ],
    wouldChange: "Longer controlled follow-up could show how often participants report sustained relief from distress and how often adverse effects lead them to stop.",
    openQuestion: "Which changes do participants describe as meaningful when their desire and event counts move in different directions?",
    compounds: ["bremelanotide"],
    newsReflected: {
      bremelanotide: "The entry reports the two primary measures separately from the secondary event count and distinguishes trial discontinuations from extension follow-up.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Open-label extension",
        label: "Simon et al., 2019, RECONNECT follow-up",
        href: "https://pubmed.ncbi.nlm.nih.gov/31599847/",
      },
      {
        grade: "primary",
        kind: "Randomized trial report",
        label: "Kingsberg et al., 2019, RECONNECT",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6819021/",
      },
      {
        grade: "primary",
        kind: "FDA prescribing information",
        label: "Vyleesi, October 2026, sections 1, 6 and 14",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
      },
    ],
  },
  {
    slug: "retatrutide-sleep-apnea-nejm-phase-3-2026",
    title: "Retatrutide sleep-apnea trials in NEJM: 14 to 24 fewer breathing events per hour than placebo at 80 weeks",
    shortTitle: "Retatrutide sleep-apnea trials: 14 to 24 fewer events per hour than placebo",
    dek: "Two Phase 3 trials nested inside TRIUMPH-1 and TRIUMPH-2, published online October 21, 2026 in the New England Journal of Medicine, report larger drops in the apnea-hypopnea index with retatrutide than with placebo, in adults with and without type 2 diabetes.",
    category: "clinical",
    published: "2026-12-15",
    status: "settled",
    documented: [
      "The paper (Grunstein RR, Somers VK, Azarbarzin A, Malhotra A et al., N Engl J Med, online 2026-10-21, DOI 10.1056/NEJMoa2611477, PMID 42904878) reports two double-blind, placebo-controlled Phase 3 trials nested in larger basket trials: TRIUMPH-1-OSA (243 adults without diabetes) and TRIUMPH-2-OSA (448 adults with type 2 diabetes), all with moderate-to-severe obstructive sleep apnea and a BMI of at least 27.",
      "Baseline apnea-hypopnea index (AHI) averaged 58.6 and 55.9 events per hour. The primary end point was the change in AHI at 80 weeks on the two higher doses.",
      "Difference from placebo in AHI change (hybrid-treatment estimand), lowest to highest dose: −13.0, −24.4, and −21.9 events per hour without diabetes; −8.9, −14.4, and −15.1 with diabetes. The intention-to-treat estimand gives similar figures (−13.2, −24.7, −22.5 and −8.8, −13.9, −15.0). Placebo groups fell by about 10 events per hour.",
      "Mean body-weight change was −12.5% to −22.2% (without diabetes) and −12.1% to −18.5% (with diabetes) on retatrutide, versus −4.8% and −5.6% on placebo. The most common adverse events were gastrointestinal.",
      "The trials were funded by Eli Lilly (NCT05929066 and NCT05929079).",
    ],
    notEstablished: [
      "The TRIUMPH-1 sleep-apnea group is the same 243 participants already reported in the September TRIUMPH-1 paper. Only the diabetes trial is new data.",
      "AHI is a count of breathing events, not a measure of how people feel or of cardiovascular outcomes. The abstract does not report sleepiness, quality of life, or whether participants could stop using CPAP.",
      "Subtracting the average drop from the average starting value leaves roughly 24 to 31 events per hour on the higher doses, which is still in the moderate-to-severe range (15 or more counts as moderate). How many participants reached remission is not in the abstract.",
      "The trials do not separate the effect of weight loss from any direct effect of the drug on breathing during sleep.",
      "Retatrutide is not approved anywhere. Nothing here describes products sold outside these trials.",
    ],
    wouldChange:
      "Published remission rates and patient-reported outcomes from the full paper, a regulatory submission for sleep apnea, or a head-to-head trial against tirzepatide, which is already approved for this use.",
    openQuestion:
      "Tirzepatide is approved for sleep apnea on the strength of weight loss. If retatrutide works the same way, is a second drug for the same use progress, or a larger dose of the same idea?",
    compounds: ["retatrutide", "tirzepatide"],
    newsReflected: {
      retatrutide: "The TRIUMPH-1 subgroup is in the TRIUMPH-1 claim; the TRIUMPH-2 sleep-apnea result is its own Tier 1 claim citing this paper.",
      tirzepatide: "Named only as the approved comparator; the story has no new tirzepatide data, and the entry already lists the sleep-apnea approval.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Grunstein RR et al. Retatrutide Once Weekly for Treatment of Obstructive Sleep Apnea. N Engl J Med, online 2026-10-21 (PMID 42904878)",
        href: "https://pubmed.ncbi.nlm.nih.gov/42904878/",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Same article, publisher record (DOI 10.1056/NEJMoa2611477)",
        href: "https://doi.org/10.1056/NEJMoa2611477",
      },
      {
        grade: "primary",
        kind: "Trial registry",
        label: "NCT05929079 — TRIUMPH-2 (ClinicalTrials.gov)",
        href: "https://clinicaltrials.gov/study/NCT05929079",
      },
    ],
  },
  {
    slug: "retatrutide-knee-osteoarthritis-nejm-phase-3-2026",
    title: "Retatrutide knee-osteoarthritis trials in NEJM: about 1.4 to 1.8 points less pain than placebo on a 10-point scale",
    shortTitle: "Retatrutide knee-osteoarthritis trials: 1.4 to 1.8 points less pain than placebo",
    dek: "TRIUMPH-4 and a knee-osteoarthritis group within TRIUMPH-1, published online November 8, 2026 in the New England Journal of Medicine, report reductions in pain and body weight with retatrutide, and more serious adverse events than with placebo.",
    category: "clinical",
    published: "2026-12-15",
    status: "settled",
    documented: [
      "The paper (Schnitzer TJ, Hunter DJ, Conaghan PG, Sharma AM et al., N Engl J Med, online 2026-11-08, DOI 10.1056/NEJMoa2610676, PMID 43001755) reports two Phase 3 trials in adults without diabetes who had painful knee osteoarthritis and a BMI of at least 27: TRIUMPH-4 (445 participants, 68 weeks) and TRIUMPH-1-OA (574 participants, 80 weeks).",
      "Pain was measured with the WOMAC pain score (0 to 10, higher is worse). In TRIUMPH-4, the difference from placebo was −1.83 and −1.61 points on the two doses tested (hybrid-treatment estimand), or −1.70 and −1.38 with intention-to-treat. Placebo groups improved by about 2 points.",
      "In TRIUMPH-1-OA, the differences from placebo were −1.35, −1.61, and −1.77 points across the three doses (hybrid-treatment estimand), or −0.96, −1.41, and −1.64 with intention-to-treat.",
      "In TRIUMPH-4, body weight fell 20.0% and 23.7% on retatrutide versus 4.6% on placebo. In both trials serious adverse events were more common with retatrutide than with placebo, and the most common adverse events were gastrointestinal.",
      "In TRIUMPH-4, 14 of 147 participants in the 9 mg group and 16 of 148 in the 12 mg group had a serious adverse event, compared with 3 of 149 on placebo. Safety follow-up extended to 72 weeks. One participant died in each active group and none in the placebo group. These counts do not establish causation.",
      "The trials were funded by Eli Lilly (NCT05931367 and NCT05929066).",
    ],
    notEstablished: [
      "The TRIUMPH-1 knee group is the same 574 participants already reported in the September TRIUMPH-1 paper. TRIUMPH-4 is the new trial.",
      "Pain scores improved, but the abstract reports nothing about joint structure, cartilage, or need for knee replacement. Less pain is not evidence that the disease changed course.",
      "The trials do not separate pain relief from weight loss from any direct effect of the drug on the joint.",
      "The TRIUMPH-4 safety table covers 444 of the 445 randomized participants. Its counts do not describe the TRIUMPH-1 knee subgroup.",
      "Retatrutide is not approved anywhere. Nothing here describes products sold outside these trials.",
    ],
    wouldChange:
      "Arm-specific safety results for the TRIUMPH-1 knee subgroup, imaging or joint-replacement outcomes over a longer follow-up, or a trial that compares retatrutide with equal weight loss by another route.",
    openQuestion:
      "Placebo groups also improved by about two points. How much of the drug's benefit on a 10-point pain scale would a patient notice, and how should that weigh against the serious-adverse-event signal?",
    compounds: ["retatrutide"],
    newsReflected: {
      retatrutide: "The TRIUMPH-1 knee group is in the TRIUMPH-1 claim; TRIUMPH-4 is its own Tier 1 claim citing this paper.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Schnitzer TJ et al. Retatrutide Once Weekly in Adults with Knee Osteoarthritis Pain and Obesity. N Engl J Med, online 2026-11-08 (PMID 43001755)",
        href: "https://pubmed.ncbi.nlm.nih.gov/43001755/",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Same article, publisher record (DOI 10.1056/NEJMoa2610676)",
        href: "https://doi.org/10.1056/NEJMoa2610676",
      },
      {
        grade: "primary",
        kind: "Trial registry",
        label: "NCT05931367 — TRIUMPH-4 (ClinicalTrials.gov)",
        href: "https://clinicaltrials.gov/study/NCT05931367",
      },
    ],
  },
  {
    slug: "fda-import-alert-66-80-september-2026",
    title: "FDA widens GLP-1 import alert; adds orforglipron to the Green List",
    dek: "The September 21 revision of Import Alert 66-80 broadens detention-without-examination to more peptide product codes and names which foreign API makers have cleared FDA's bar.",
    category: "regulation",
    published: "2026-10-03",
    updated: "2026-11-30",
    status: "updated",
    documented: [
      "Import Alert 66-80 (\"Detention Without Physical Examination of GLP-1 Receptor Agonist Bulk Drug Substances\") was republished September 21, 2026.",
      "FDA says that of 48 GLP-1 API sites it evaluated, 21% were noncompliant with manufacturing standards, and describes a pattern of firms registering as GLP-1 API makers, refusing records requests, then deregistering.",
      "The Green List names firms and drugs excluded from detention. Orforglipron API was added for three manufacturers in China and one in Ireland; an orforglipron drug-product intermediate was added for one Portugal-based manufacturer.",
      "Covered product codes include semaglutide, tirzepatide, liraglutide, exenatide, and dulaglutide, plus additional hormone and peptide codes.",
      "As of November 30, 2026 the alert page shows a Published Date of 11/25/2026 and calls the change a \"major revision\" made in response to a CDER Imports Compliance Branch request supporting a March 19, 2026 Office of Manufacturing Quality memo. The change summary lists an updated guidance section on what a manufacturer should submit to be considered for the Green List, the orforglipron additions above, a new orforglipron product code (61P--77), and four new Hormone N.E.C. product codes (64R--S99, --T99, --R99, --Z99).",
    ],
    notEstablished: [
      "The alert concerns bulk API entering the U.S. supply chain for compounding and manufacturing. It does not, by itself, say anything about the quality of any finished product sold to consumers.",
      "Being absent from the Green List is not a finding of noncompliance. It means FDA has not evaluated the firm against the criteria, or the firm has not applied.",
      "The alert is not a ban on GLP-1 imports. Listed firms continue to ship.",
      "The page's change summary for the 11/25/2026 publication reads the same on orforglipron as the September 21 revision this story first described. Whether FDA re-issued the same changes, or the September date was a different step, is not explained on the page, and we have not seen the earlier text to compare.",
    ],
    wouldChange:
      "A published list of the 21% noncompliant sites, or an FDA statement connecting a specific detained shipment to a named downstream seller, would turn this from supply-chain policy into a consumer-facing story.",
    openQuestion:
      "If one in five inspected GLP-1 API sites fails FDA's standard, what does that imply about the API behind products that never pass through an inspected site at all?",
    compounds: ["semaglutide", "tirzepatide"],
    sources: [
      {
        grade: "primary",
        kind: "FDA import alert",
        label: "Import Alert 66-80 (FDA, published 2026-09-21)",
        href: "https://www.accessdata.fda.gov/cms_ia/importalert_1186.html",
      },
    ],
    changelog: [
      {
        date: "2026-11-30",
        note: "Import Alert 66-80 now shows a Published Date of 11/25/2026 and a major-revision note (updated Green List guidance, new orforglipron and Hormone N.E.C. product codes). Added to the record; open discrepancy with the September 21 date noted under 'not established'.",
      },
    ],
  },
  {
    slug: "fda-warning-letters-five-peptide-sellers-august-2026",
    title: "FDA warning letters to five online peptide sellers address 'research use only' labeling",
    dek: "Five letters dated August 24, 2026 went to online sellers of research-use peptides. FDA explains why it read the products as intended for human use despite 'research use only' labels.",
    category: "enforcement",
    published: "2026-10-03",
    updated: "2026-12-20",
    status: "updated",
    changelog: [
      { date: "2026-12-20", note: "Distinguished the PT-141 listings in the letters from the approved Vyleesi product." },
    ],
    documented: [
      "All five letters are dated August 24, 2026 and allege the firms marketed unapproved new drugs and misbranded drugs under the Federal Food, Drug, and Cosmetic Act.",
      "One letter names tirzepatide, semaglutide, retatrutide, SS-31 (elamipretide), PT-141, tesamorelin, and BIMORELIN.",
      "FDA's stated reasoning: despite 'for research use only' and 'not for human or animal consumption' labeling, website evidence established the products were intended as drugs for human use. It cites the sale of bacteriostatic water alongside a 'peptide guide' and 'peptide calculator.'",
      "Each firm was given 15 business days to respond with corrective steps.",
    ],
    notEstablished: [
      "A warning letter is not a court finding, a seizure, or a shutdown order. It is FDA's allegation and a demand for a response.",
      "The PT-141 listings do not establish that the products contain bremelanotide or match Vyleesi. The letters leave the FDA approval of Vyleesi for acquired, generalized HSDD in premenopausal women unchanged.",
      "The letters do not test or characterize the products. They say nothing about purity, identity, or contamination.",
      "Five letters on one day is a visible signal, but the letters themselves do not announce a policy change or a broader sweep.",
    ],
    wouldChange:
      "The firms' responses, a follow-up FDA action (seizure, injunction, consent decree), or a court ruling on whether the 'intended use' reading holds would each move this story.",
    openQuestion:
      "FDA's position is that a 'research use only' label is irrelevant if the surrounding context implies human use. If that reading stands, is there any way to sell a research peptide online that FDA would accept?",
    compounds: ["tirzepatide", "semaglutide", "retatrutide", "tesamorelin", "bremelanotide", "ss-31"],
    newsReflected: {
      "ss-31": "Action against sellers; the entry separates approved Forzinity from material labeled SS-31 for research.",
      tirzepatide: "Action against sellers, not against the approved product; the entry's status and evidence are unchanged.",
      semaglutide: "Action against sellers, not against the approved product; the entry's status and evidence are unchanged.",
      retatrutide: "Letters to sellers; the entry covers US approval status and the uncertain quality of products marketed for research.",
      tesamorelin: "Action against sellers, not against the approved product; the entry's status and evidence are unchanged.",
      bremelanotide: "The entry distinguishes the name PT-141 from verification of an approved product.",
    },
    sources: [
      {
        grade: "primary",
        kind: "FDA prescribing information",
        label: "Vyleesi (bremelanotide), section 1",
        href: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/210557s005lbl.pdf",
      },
      {
        grade: "primary",
        kind: "FDA warning letter",
        label: "Warning Letter 734884 (FDA, 2026-08-24)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/royal-peptides-llc-734884-08242026",
      },
      {
        grade: "primary",
        kind: "FDA warning letter",
        label: "Warning Letter 733652 (FDA, 2026-08-24)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/nuscience-peptides-llc-733652-08242026",
      },
      {
        grade: "secondary",
        kind: "Law-firm analysis",
        label: "McDermott Will & Emery — Federal regulators and state boards crack down on RUO peptides",
        href: "https://www.mcdermottlaw.com/insights/federal-regulators-and-state-boards-crack-down-on-ruo-peptides/",
      },
    ],
  },
  {
    slug: "lilly-sues-six-retatrutide-sellers-august-2026",
    title: "Lilly files six federal lawsuits over retatrutide offered ahead of approval",
    dek: "On August 12, 2026 Eli Lilly sued a med spa, a compounding pharmacy, and four online peptide sellers in California and Texas federal courts. Lilly says it has also referred more than 200 parties to regulators.",
    category: "litigation",
    published: "2026-10-03",
    status: "developing",
    documented: [
      "Lilly's release lists six defendants: a med spa (N.D. Cal.), a compounding pharmacy (S.D. Tex.), and four online peptide sellers (one in E.D. Tex., two in W.D. Tex., one in S.D. Tex.).",
      "Lilly states retatrutide is investigational, in Phase 3, and not approved for human use by any regulator anywhere.",
      "Lilly says it has referred more than 200 individuals and entities to FDA, DOJ, state attorneys general, law enforcement, and licensing boards, and reported more than 14,000 listings in over 100 countries to platforms and carriers.",
      "The release calls on payment processors, platforms, and shipping carriers to cut off sellers.",
    ],
    notEstablished: [
      "These are civil complaints filed by a company. No court has ruled. The release does not state the legal claims asserted (trademark, false advertising, or otherwise); the dockets do.",
      "Lilly's release does not allege that any defendant's product was tested and found to be something other than retatrutide. It argues the sale itself is unlawful.",
      "Nothing here addresses whether the product being sold is chemically the same as what is in Lilly's trials. That question is simply unanswered in the public record.",
    ],
    wouldChange:
      "A ruling on a motion to dismiss, a settlement, a default judgment, or any docket document characterizing the products' contents.",
    openQuestion:
      "A drugmaker is suing to stop sales of a molecule it has not yet proven safe enough to sell itself. Who is that protecting, and does the answer change if the gray-market product turns out to be real retatrutide?",
    compounds: ["retatrutide"],
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Lilly calls on online platforms, payment companies and regulators to shut down the illegal retatrutide black market (Lilly IR, 2026-08-12)",
        href: "https://investor.lilly.com/news-releases/news-release-details/lilly-calls-online-platforms-payment-companies-and-regulators",
      },
      {
        grade: "secondary",
        kind: "News report",
        label: "CNBC — Lilly sues six companies over alleged illegal sales of experimental obesity drug retatrutide",
        href: "https://www.cnbc.com/2026/08/12/lilly-lawsuits-obesity-drug-retatrutide.html",
      },
    ],
  },
  {
    slug: "peptide-seller-owner-sentenced-70-months",
    title: "Federal court sentences owner of online peptide and SARMs business in unapproved-drug case",
    dek: "The owner of an online peptide and SARMs business pleaded guilty to introducing unapproved new drugs into interstate commerce with intent to defraud. DOJ says the business served about 54,000 customers and that lab testing found some products labeled as SARMs were testosterone.",
    category: "enforcement",
    published: "2026-10-03",
    status: "settled",
    documented: [
      "Sentencing was announced by the U.S. Attorney's Office, Northern District of Indiana, on July 30, 2026. The owner received 70 months' prison and one year supervised release; a co-defendant received 16 months and one year.",
      "The owner pleaded guilty to introducing unapproved new drugs into interstate commerce with intent to defraud and mislead, and to illegally importing merchandise. Both defendants were ordered to pay $78,317.52 in restitution; a $5 million money judgment was entered against the owner.",
      "DOJ states the business claimed FDA registration, U.S. manufacturing, and in-house testing, while in fact importing from China and India and not testing. Lab analysis found many products sold as SARMs were testosterone.",
      "DOJ states the owner received FDA warning letters in 2020 and 2022 and continued selling; from 2019 to 2024 the business sold to more than 54,000 customers in 50 states and over 80 countries.",
    ],
    notEstablished: [
      "The charges and the reported harms center on mislabeled SARMs and false claims about origin and testing. The press release does not identify any peptide product as adulterated or mislabeled.",
      "This is one vendor. The record does not characterize the rest of the market, in either direction.",
      "DOJ's statement that customers were 'poisoned' is the U.S. Attorney's characterization of the harm reports, not a toxicology finding stated in the release.",
    ],
    wouldChange:
      "The sentencing memorandum or plea agreement, which would list the specific products and lab results, or an appeal.",
    openQuestion:
      "The decisive evidence in this case was that products were not what the label said. Every argument about peptides, for or against, assumes the vial contains the peptide. How often is that assumption checked, and by whom?",
    compounds: [],
    sources: [
      {
        grade: "primary",
        kind: "DOJ press release",
        label: "U.S. Attorney's Office, N.D. Ind. — Illinois Man and Indiana Woman Sentenced Respectively to 70 Months and 16 Months in Prison (2026-07-30)",
        href: "https://www.justice.gov/usao-ndin/pr/illinois-man-and-indiana-woman-sentenced-respectively-70-months-and-16-months-prison",
      },
      {
        grade: "secondary",
        kind: "News report",
        label: "CBS News — Judge sentences peptide vendor to nearly 6 years in prison",
        href: "https://www.cbsnews.com/news/peptides-seller-prison-sentence-unapproved-drugs/",
      },
    ],
  },
  {
    slug: "fda-advisory-committee-votes-six-peptides-compounding-july-2026",
    title: "FDA advisory panel recommends six peptides for the compounding list, over staff objections",
    dek: "At its July 23–24, 2026 meeting the Pharmacy Compounding Advisory Committee voted to recommend BPC-157, KPV, TB-500, MOTS-c, Semax, and Epitalon for the 503A Bulks List and against emideltide (DSIP). The vote changes nothing yet.",
    category: "regulation",
    published: "2026-10-03",
    status: "developing",
    documented: [
      "FDA's meeting page confirms the committee met July 23–24, 2026 to evaluate nominated bulk substances for the 503A Bulks List, and lists the seven substances and their proposed uses (e.g. BPC-157 for ulcerative colitis, KPV and TB-500 for wound healing, MOTS-c for obesity and osteoporosis, Epitalon for insomnia, Semax for cerebral ischemia, migraine, and trigeminal neuralgia).",
      "Reported tallies (secondary): BPC-157, KPV, and TB-500 each 8–6 with one abstention in favor; MOTS-c 7–5 with two abstentions in favor; Semax and Epitalon in favor by similar margins; emideltide rejected 7–6 with one abstention.",
      "Reported (secondary): FDA's own reviewers had recommended against including all seven.",
      "A favorable committee vote is advisory. Adding a substance to the 503A list requires FDA to accept the recommendation and complete notice-and-comment rulemaking. As of this writing none of the seven is on the list.",
    ],
    notEstablished: [
      "The vote is not an approval of any peptide for any use, and does not make compounding them legal today.",
      "A recommendation for the bulks list is a judgment about whether pharmacists may compound a substance for individual prescriptions. It is not a finding that the substance works for the nominated use.",
      "The official vote record is not on FDA's meeting page as of our review. The tallies above come from reporting, and we grade them accordingly.",
    ],
    wouldChange:
      "FDA posting the official meeting minutes or vote summary, a proposed rule adding any of the six, or a public FDA statement declining to follow the committee.",
    openQuestion:
      "An advisory panel voted narrowly to let pharmacists compound peptides that FDA's own scientists said lacked human efficacy data. Is this access winning over evidence, or evidence standards failing to keep up with what people are already using? Both camps claim this vote.",
    compounds: ["bpc-157", "kpv", "tb-500", "mots-c", "semax", "epithalon", "dsip"],
    sources: [
      {
        grade: "primary",
        kind: "FDA meeting notice",
        label: "July 23–24, 2026: Meeting of the Pharmacy Compounding Advisory Committee (FDA)",
        href: "https://www.fda.gov/advisory-committees/advisory-committee-calendar/july-23-24-2026-meeting-pharmacy-compounding-advisory-committee-07232026",
      },
      {
        grade: "secondary",
        kind: "Trade-press report",
        label: "AJMC — FDA Panel Backs 6 Peptides for Compounding (2026-07-31)",
        href: "https://www.ajmc.com/view/fda-panel-backs-6-peptides-for-compounding",
      },
      {
        grade: "secondary",
        kind: "Trade-association report",
        label: "NCPA — FDA advisory committee nominates six peptides for pharmacies to compound (2026-07-31)",
        href: "https://ncpa.org/newsroom/qam/2026/07/31/fda-advisory-committee-nominates-six-peptides-pharmacies-compound",
      },
    ],
  },
  {
    slug: "retatrutide-triumph-1-phase-3-topline",
    title: "Retatrutide Phase 3: 28.3% mean weight loss at 80 weeks, 11.3% quit the top dose",
    dek: "Lilly's May 21, 2026 topline release for TRIUMPH-1 reports all three doses met primary and key secondary endpoints. The same release reports discontinuation for adverse events rising with dose.",
    category: "clinical",
    published: "2026-10-03",
    updated: "2026-12-15",
    status: "updated",
    documented: [
      "TRIUMPH-1 (NCT05929066) is an 80-week, randomized, double-blind, placebo-controlled Phase 3 trial in adults with obesity or overweight plus at least one weight-related comorbidity, without diabetes.",
      "Efficacy-estimand mean weight change at 80 weeks: −19.0% (4 mg), −25.9% (9 mg), −28.3% (12 mg), −2.2% (placebo). The treatment-regimen estimand, which counts people who stopped, reads −17.6%, −23.7%, −25.0%, and −3.9%.",
      "45.3% of the 12 mg group lost at least 30% of body weight, versus 0.5% on placebo. In a pre-specified extension of 532 participants with BMI ≥35, the 12 mg-to-maximum-tolerated-dose arm reached −30.3% at 104 weeks.",
      "Most common adverse events at 12 mg vs placebo: nausea 42.4% vs 14.8%, diarrhea 32.0% vs 13.5%, vomiting 25.3% vs 4.8%. Dysesthesia 12.5% vs 0.9%. Discontinuation due to adverse events: 4.1%, 6.9%, 11.3% across doses vs 4.9% on placebo.",
      "Results were first reported as topline in a company release. The full trial was published online September 29, 2026 in the New England Journal of Medicine (PMID 42814954), with the same treatment-regimen figures: −17.6%, −23.7%, and −25.0% versus −3.9% on placebo.",
    ],
    notEstablished: [
      "The May figures were the sponsor's summary. The September paper is the peer-reviewed record; the knee-osteoarthritis and sleep-apnea groups within the trial are reported in separate papers.",
      "Weight loss at 80 weeks says nothing yet about what happens after stopping, cardiovascular outcomes, or safety over years. Those are separate trials (TRIUMPH-2, -3, and an outcomes study).",
      "Retatrutide is not approved anywhere. Anything sold under that name today is outside this trial and outside this evidence.",
    ],
    wouldChange:
      "Topline results from TRIUMPH-3 or the cardiovascular outcomes trial, or a regulatory submission.",
    openQuestion:
      "The 12 mg arm produced surgery-level weight loss and more than one in ten participants stopped because of side effects. Is the right dose the one that works best or the one most people can stay on? The 4 mg arm, with a lower dropout rate than placebo, is the quiet half of this release.",
    compounds: ["retatrutide"],
    newsReflected: {
      retatrutide: "The entry cites the peer-reviewed TRIUMPH-1 paper as Tier 1, which replaces this May sponsor topline as the record.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Lilly's triple agonist, retatrutide, delivered powerful weight loss in pivotal Phase 3 obesity trial (Lilly IR, 2026-05-21)",
        href: "https://investor.lilly.com/news-releases/news-release-details/lillys-triple-agonist-retatrutide-delivered-powerful-weight-loss",
      },
      {
        grade: "primary",
        kind: "Trial registry",
        label: "NCT05929066 — TRIUMPH-1 (ClinicalTrials.gov)",
        href: "https://clinicaltrials.gov/study/NCT05929066",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Jastreboff AM et al. Retatrutide, a Triple Hormone Receptor Agonist, for Treatment of Obesity. N Engl J Med, online 2026-09-29 (PMID 42814954)",
        href: "https://pubmed.ncbi.nlm.nih.gov/42814954/",
      },
    ],
    changelog: [
      { date: "2026-12-15", note: "Added the peer-reviewed NEJM publication of TRIUMPH-1; removed the statement that the trial had not been peer-reviewed." },
    ],
  },
  {
    slug: "doj-charges-two-counterfeit-ozempic-scheme-september-2026",
    title: "Federal indictment alleges counterfeit Ozempic was supplied to U.S. distributors",
    dek: "An indictment announced September 29, 2026 in the Middle District of Florida alleges two defendants obtained counterfeit Ozempic from unauthorized sources in China between July 2023 and April 2024. An indictment is an allegation; no verdict has been reached.",
    category: "enforcement",
    published: "2026-10-05",
    status: "developing",
    documented: [
      "DOJ announced charges September 29, 2026 against two Indian nationals: one count of conspiracy to commit smuggling and to defraud the United States, three counts of smuggling, and two counts of selling counterfeit drugs and holding counterfeit drugs for sale.",
      "The indictment alleges they obtained counterfeit Ozempic from unauthorized sources in China between July 2023 and April 2024, with fake boxes, inserts, pen labels, and needles, and sold it at reduced prices to distributors in the United States.",
      "DOJ and FDA both state the alleged conduct continued after FDA's December 2023 seizure of counterfeit Ozempic and public warning.",
      "DOJ states the maximum penalty is 71 years in prison per defendant, and that an indictment is only an allegation and the defendants are presumed innocent.",
    ],
    notEstablished: [
      "No court has found anything. The release does not report a trial, plea, or verdict.",
      "The releases do not say what the counterfeit pens contained, or that anyone was injured by them. The officials' statements about threats to health are the officials' characterizations, not a stated test result.",
      "The case concerns counterfeit versions of a branded, approved product. It does not address research-use peptides or compounded semaglutide, and should not be read as evidence about either, in either direction.",
      "Neither release states how much counterfeit product reached patients or how many distributors were involved.",
    ],
    wouldChange:
      "The indictment itself or later filings (lab analysis of seized pens, a plea agreement, a superseding indictment naming co-conspirators), or a verdict.",
    openQuestion:
      "The alleged fakes copied the packaging of an approved drug. When a counterfeit and a gray-market copy both depend on trusting an unverified label, where does one category end and the other begin?",
    compounds: ["semaglutide"],
    newsReflected: {
      semaglutide: "A counterfeit-supply case, not a finding about the approved product; the entry's status and evidence are unchanged.",
    },
    sources: [
      {
        grade: "primary",
        kind: "DOJ press release",
        label: "Two Indian Nationals Charged in Connection with Transnational Counterfeit Ozempic Scheme (DOJ Office of Public Affairs, 2026-09-29)",
        href: "https://www.justice.gov/opa/pr/two-indian-nationals-charged-connection-transnational-counterfeit-ozempic-scheme",
      },
      {
        grade: "primary",
        kind: "FDA press announcement",
        label: "FDA Investigation Leads to Charges Against Two Indian Nationals Involved in Transnational Counterfeit Drug Distribution Scheme (FDA, 2026-09-29)",
        href: "https://www.fda.gov/news-events/press-announcements/fda-investigation-leads-charges-against-two-indian-nationals-involved-transnational-counterfeit-drug",
      },
      {
        grade: "secondary",
        kind: "News report",
        label: "CNBC — Two Indian nationals charged with smuggling counterfeit Ozempic from China (2026-09-29)",
        href: "https://www.cnbc.com/2026/09/29/ozempiz-counterfeit-china-smuggling-doj.html",
      },
    ],
  },
  {
    slug: "novo-wegovy-liver-fat-step-up-easd-october-2026",
    title: "Novo: 23 of 26 semaglutide 7.2 mg participants with excess liver fat reached normal levels – in a post hoc analysis of 55 people",
    shortTitle: "Novo post hoc analysis: liver fat normalized in 23 of 26 on semaglutide 7.2 mg",
    dek: "Novo Nordisk's October 1, 2026 release, tied to a presentation at EASD 2026, reports a liver-fat sub-analysis of the STEP UP trials. The company itself labels it post hoc and exploratory.",
    category: "clinical",
    published: "2026-10-05",
    status: "developing",
    documented: [
      "STEP UP and STEP UP T2D were Phase 3b randomized, double-blind, placebo-controlled trials; the pooled analysis covers 1,919 adults (semaglutide 7.2 mg n=1,312, 2.4 mg n=304, placebo n=303).",
      "The liver-fat sub-analysis included 55 participants with excess liver fat. Of 26 with baseline liver fat above 5%, 23 (88.5%) were below 5% at week 72; mean liver fat fell from 8.8% to 3.1%.",
      "Novo states the analysis was post hoc and exploratory and not a pre-specified primary or secondary endpoint of the parent trials. It was presented at EASD 2026 in Milan on October 1, 2026.",
      "The release gives no adverse-event data and does not report which dose arm the 26 participants were in.",
    ],
    notEstablished: [
      "A company release is the sponsor's summary. The analysis is not peer-reviewed and the underlying data are not public.",
      "Twenty-six participants cannot establish how often semaglutide normalizes liver fat. The headline '9 out of 10' rests on that small base.",
      "Liver fat on imaging is not liver outcomes. The release does not report fibrosis change, liver events, or longer-term follow-up, and fewer than 1% of participants met advanced-fibrosis criteria.",
      "Nothing here applies to compounded or research-use semaglutide, whose contents and dose are outside the trial.",
    ],
    wouldChange:
      "A peer-reviewed publication or poster with dose-arm breakdown and confidence intervals, or a pre-specified liver endpoint from a dedicated trial.",
    openQuestion:
      "If a small post hoc subgroup is the only place a liver signal appears, is it a hypothesis worth chasing or a result that was found because someone went looking?",
    compounds: ["semaglutide"],
    newsReflected: {
      semaglutide: "Post hoc sponsor release, not a fixed record, so it cannot carry a claim; it contradicts none, and the MASH approval stands on the label.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo's Wegovy (semaglutide) reduced liver fat to normal levels in 9 out of 10 adults with obesity and excess liver fat – EASD2026 (Novo Nordisk, 2026-10-01)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=917205",
      },
    ],
  },
  {
    slug: "retatrutide-metabolomics-phase-2-jcem-october-2026",
    title: "Retatrutide Phase 2 metabolomics: biomarker shifts mediated 23.2% of weight loss without T2D, 12.7% with T2D",
    shortTitle: "Retatrutide Phase 2 metabolomics: biomarkers mediated 13% to 23% of weight loss",
    dek: "A post hoc analysis of two Lilly-sponsored Phase 2 trials, published October 16, 2026 in the Journal of Clinical Endocrinology & Metabolism, reports changes in fatty-acid-oxidation and insulin-resistance metabolite clusters.",
    category: "science",
    published: "2026-10-19",
    status: "settled",
    documented: [
      "The paper analyzes fasting plasma samples from two randomized, placebo-controlled Phase 2 trials: 282 participants with obesity (36 weeks; retatrutide 1, 4, 8, 12 mg or placebo) and 213 with type 2 diabetes (48 weeks; retatrutide 0.5, 4, 8, 12 mg, placebo, or dulaglutide 1.5 mg).",
      "The metabolomic and lipidomic work was a post hoc, exploratory analysis. Higher doses were associated with changes in a cluster including 3-hydroxybutyrate, acetylcarnitine, free carnitine, and long-chain acylcarnitines, in both populations.",
      "Mediation analyses suggested these biomarker changes accounted for 23.2% of the weight reduction in participants without T2D, and 12.7% in participants with T2D.",
      "Retatrutide was also associated with changes in metabolites linked to insulin resistance, including branched-chain amino acids, 2-aminoadipic acid, 2-hydroxybutyrate, urate, and certain triglycerides, sustained across study endpoints.",
      "The authors include Eli Lilly and Company employees; Eli Lilly and Company is listed as the funder of the work.",
    ],
    notEstablished: [
      "A post hoc exploratory analysis can show association, not mechanism. A mediation estimate of 23.2% is a statistical model output, not a measured share of causation.",
      "The authors describe the direction of change as one associated with improved metabolic health and reduced cardiovascular risk. That is an inference from biomarkers; it is not a cardiovascular outcome, and the cited Phase 2 trials did not test one.",
      "Nothing here bears on retatrutide products sold outside clinical trials. Retatrutide is not approved, and the samples came from supervised trial participants.",
      "The paper does not show the changes are unique to retatrutide, or larger than with other incretin drugs, other than the dulaglutide comparison arm in the T2D trial.",
    ],
    wouldChange:
      "Metabolomic results from the Phase 3 TRIUMPH program, an independent replication, or cardiovascular outcome data from a dedicated retatrutide trial.",
    openQuestion:
      "If a quarter of weight loss tracks with a shift toward fatty-acid oxidation, is that a window into how the drug works or a readout of the weight loss itself? Which way the arrow runs is the question each camp will want to argue.",
    compounds: ["retatrutide"],
    sources: [
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Pearson MJ et al. Retatrutide and lipid and metabolite profiles in participants with obesity with or without type 2 diabetes. J Clin Endocrinol Metab 2026;111(11):3217-3228 (PMID 42135195)",
        href: "https://pubmed.ncbi.nlm.nih.gov/42135195/",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Same article, publisher record (DOI 10.1210/clinem/dgag201)",
        href: "https://doi.org/10.1210/clinem/dgag201",
      },
    ],
  },
  {
    slug: "novo-cagrisema-redefine-1-women-menopause-october-2026",
    title: "Novo: CagriSema –25.0% body weight in women at 68 weeks – in a post hoc analysis that was not adjusted for multiplicity",
    shortTitle: "Novo: CagriSema –25.0% body weight in women, in an unadjusted post hoc analysis",
    dek: "Novo Nordisk's October 20, 2026 release, tied to posters at The Menopause Society annual meeting, reports women-only analyses of REDEFINE 1. The company labels both analyses post hoc, exploratory, and hypothesis-generating.",
    category: "clinical",
    published: "2026-10-26",
    status: "developing",
    documented: [
      "REDEFINE 1 is a 68-week, double-blind, placebo- and active-controlled Phase 3 trial of once-weekly CagriSema in 3,417 adults with obesity or overweight and at least one comorbidity, without type 2 diabetes. About two-thirds of participants were women.",
      "Efficacy-estimand mean weight change at week 68 in 2,309 women: −25.0% on CagriSema (n=1,441), −19.0% on semaglutide 2.4 mg (n=199), −13.4% on cagrilintide 2.4 mg (n=208), −3.0% on placebo (n=461). 68.7% of women on CagriSema lost at least 20% of body weight, versus 1.8% on placebo.",
      "By menopausal status, CagriSema vs placebo: premenopausal −26.7% vs −2.1% (408 vs 122), perimenopausal −24.8% vs −1.7% (256 vs 81), postmenopausal −23.1% vs −2.6% (530 vs 168). Menopausal status was derived from age, medical history, and recorded symptoms, not prospective staging or hormone assays.",
      "Novo states the p-values were not adjusted for multiplicity and that no formal treatment-by-sex or treatment-by-subgroup interaction testing was performed.",
      "Novo states the efficacy estimand reflects an idealized scenario in which everyone stayed on treatment. Per the release, discontinuation for adverse events in the primary publication was 5.9% (CagriSema) vs 3.5% (placebo); any gastrointestinal adverse event 79.6% vs 39.9%.",
    ],
    notEstablished: [
      "The release does not show that women respond differently from men, or that response differs by menopausal stage. No interaction testing was done, and the gaps between stages are the authors' own 'need for further research.'",
      "The efficacy estimand counts what happened on treatment. It is not the figure for everyone randomized, and it says nothing about weight regain after stopping.",
      "Nothing here is a finding about menopausal symptoms, bone, or cardiovascular outcomes. And CagriSema is not approved in the U.S.; a New Drug Application was filed in December 2025 with a decision expected in Q4 2026, per Novo. Nothing here applies to cagrilintide or semaglutide products sold outside the trial.",
    ],
    wouldChange:
      "Peer-reviewed publication of the poster data with confidence intervals and covariate adjustment, a pre-specified sex or menopause analysis in another CagriSema trial, or an FDA action on the pending application.",
    openQuestion:
      "If weight loss is similar across menopausal stages but not identical, is the spread a biological signal or the ordinary scatter of subgroups sliced after the fact?",
    compounds: ["cagrilintide", "semaglutide"],
    newsReflected: {
      cagrilintide: "Post hoc sponsor analysis of REDEFINE 1, whose primary result the entry already cites; it changes no claim.",
      semaglutide: "CagriSema data; the semaglutide entry makes no claim about the combination.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo's CagriSema was associated with 25% weight loss on average for women in a post hoc analysis of REDEFINE 1 (Novo Nordisk, 2026-10-20)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=918569",
      },
    ],
  },
  {
    slug: "novo-semaglutide-mash-aasld-november-2026",
    title: "Novo's AASLD releases: semaglutide 2.4 mg vs resmetirom in a non-randomized records comparison, and a post hoc subgroup of 106 patients with BMI under 27",
    shortTitle: "Novo at AASLD: semaglutide MASH records comparison and post hoc subgroup",
    dek: "Two Novo Nordisk releases dated November 6 and 8, 2026, tied to The Liver Meeting (AASLD) in Denver, report semaglutide 2.4 mg liver-marker data in MASH. The company labels one analysis observational and the other post hoc and exploratory.",
    category: "clinical",
    published: "2026-11-09",
    status: "developing",
    documented: [
      "November 6 release: two retrospective, observational studies of de-identified electronic records (Truveta database, June 2021 to March 2026). PLATINUM-Truveta compared 2,873 adults starting semaglutide 2.4 mg with 2,285 starting resmetirom; RHODIUM-2 compared 2,479 semaglutide starters with 70,702 non-starters.",
      "In PLATINUM-Truveta at six months, mean AST change was -10.4 U/L (semaglutide) vs -4.5 U/L (resmetirom), P<0.001; ALT change was -14.8 vs -11.6 U/L, P=0.20. LDL fell less on semaglutide (-13.7 vs -29.1, P<0.001). Weight change was -18.9 lb vs -5.6 lb.",
      "In RHODIUM-2 at 12 months, ALT change was -14.0 vs -3.8 U/L (adjusted difference -10.5, P<0.01) and weight change -30.7 vs -2.4 lb.",
      "November 8 release: a post hoc analysis of 106 adults with MASH, liver scarring, and BMI under 27 kg/m², drawn from the 800-person 72-week interim set of the Phase 3 ESSENCE trial. ALT ratio vs placebo 0.61 (95% CI 0.48-0.79); ELF score difference -0.45 (-0.73 to -0.17); liver stiffness (VCTE-LSM) ratio 0.88 (0.73-1.06), a CI that includes 1.0.",
      "Novo's releases state that both analyses cannot show causation, that the subgroup work is exploratory, and that the PLATINUM-Truveta table footnote and methods note describe the averaging differently, which the release does not resolve.",
    ],
    notEstablished: [
      "The semaglutide-vs-resmetirom comparison is not randomized. Who was prescribed which drug, and who stayed on it long enough to be counted, may differ in ways the records do not capture. It does not show one drug is better for liver disease.",
      "ALT, AST, and the fibrosis scores are blood or imaging markers. Neither release reports biopsy results, liver events, or outcomes for the real-world cohorts or this subgroup.",
      "A lower BMI subgroup of 106 with post hoc endpoints can generate a hypothesis, as Novo itself frames it; it cannot support a claim that the pattern holds across people with lower BMI.",
      "Skeptics should not read the observational design as evidence of no effect either: the releases show an association in the direction of liver-marker improvement, and the confidence intervals for most markers exclude no change.",
      "None of this concerns compounded or research-use semaglutide, whose contents and dose lie outside these studies.",
    ],
    wouldChange:
      "Peer-reviewed publication of the abstracts with full methods, a randomized head-to-head comparison, or the ESSENCE part 2 clinical-events readout.",
    openQuestion:
      "When a sponsor reports records-based comparisons against a competitor and a post hoc subgroup in the same week, how much weight should each carry, and what would each camp need to see to move?",
    compounds: ["semaglutide"],
    newsReflected: {
      semaglutide: "Observational and post hoc sponsor releases, not fixed records; they contradict no claim, and the MASH approval stands on the label.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo real-world studies link Wegovy 2.4 mg to reductions in liver enzymes, weight, and blood sugar in adults with MASH – AASLD 2026 (Novo Nordisk, 2026-11-06)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=919926",
      },
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo post hoc analysis: Wegovy 2.4 mg and liver markers in adults with MASH, liver scarring and BMI under 27 – AASLD 2026 (Novo Nordisk, 2026-11-08)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=920080",
      },
    ],
  },
  {
    slug: "novo-cagrisema-redefine-9-lower-doses-november-2026",
    title: "Novo: CagriSema at lower doses –20.7% and –21.0% body weight at 68 weeks (efficacy estimand), –19.4% and –18.6% counting everyone randomized",
    shortTitle: "Novo: lower-dose CagriSema, about 19% to 21% body-weight loss at 68 weeks",
    dek: "Novo Nordisk's November 14, 2026 release reports primary results of REDEFINE 9, the first Phase 3 weight-management trial of CagriSema below 2.4 mg/2.4 mg, presented at ObesityWeek 2026 and stated to be published in The Lancet Diabetes & Endocrinology.",
    category: "clinical",
    published: "2026-11-16",
    status: "developing",
    documented: [
      "REDEFINE 9 is a 68-week, randomized, placebo-controlled Phase 3 trial in 309 adults with obesity, or overweight plus a weight-related complication, without diabetes. Analysis groups: CagriSema 1.7/1.7 mg (n=104), 1.0/1.0 mg (n=103), pooled placebo (n=102). Novo states the trial was not powered to compare the two doses.",
      "Efficacy-estimand mean weight change at week 68: −20.7% (1.7/1.7 mg), −21.0% (1.0/1.0 mg), −2.0% (placebo). The treatment-regimen estimand, which counts people regardless of discontinuation or rescue medication, reads −19.4%, −18.6%, and −4.6%.",
      "At least 20% weight loss at week 68 (efficacy estimand): 51.3% and 48.3% on the two doses vs 2.7% on placebo.",
      "Permanent discontinuation due to adverse events: 2.9% (1.7/1.7 mg), 4.9% (1.0/1.0 mg), 4.9% (placebo). Novo describes the most common adverse events as gastrointestinal and mostly mild to moderate, but the release gives no event rates.",
      "Novo states a New Drug Application for CagriSema 2.4/2.4 mg was filed in December 2025, with a decision expected in Q4 2026, and that CagriSema is not approved in the U.S.",
    ],
    notEstablished: [
      "The release is the sponsor's summary. We have not reviewed the journal paper it says was published, so full adverse-event tables and subgroup data are not part of this record.",
      "The trial was not powered to compare the two doses. Near-identical weight loss on 1.7/1.7 mg and 1.0/1.0 mg does not show that dose makes no difference, and does not show that it does.",
      "The headline figures use the efficacy estimand, which assumes participants stayed on treatment. The release itself puts the figure for everyone randomized at 18.6% to 19.4%.",
      "Nothing here applies to cagrilintide or semaglutide products sold outside the trial, whose contents and doses are outside this evidence.",
    ],
    wouldChange:
      "The peer-reviewed paper's full adverse-event and dropout tables, an FDA action on the pending application, or a randomized trial designed to compare CagriSema doses directly.",
    openQuestion:
      "If a lower dose produces a similar average result in a trial not built to tell the doses apart, is the interesting number the weight loss or the dropout rate, and who decides which one a dose is chosen for?",
    compounds: ["cagrilintide", "semaglutide"],
    newsReflected: {
      cagrilintide: "Sponsor summary of lower CagriSema doses; no claim is added until the journal paper is reviewed, and the cited REDEFINE 1 result still stands.",
      semaglutide: "CagriSema data; the semaglutide entry makes no claim about the combination.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "CagriSema REDEFINE 9 Phase 3 results at ObesityWeek 2026 (Novo Nordisk, 2026-11-14)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=920561",
      },
    ],
  },
  {
    slug: "novo-cagrisema-early-responders-redefine-1-november-2026",
    title: "Novo: CagriSema early responders lost 25.4% by week 68 vs 17.8% for delayed responders – a post hoc split on observed on-treatment data",
    shortTitle: "Novo post hoc split: early CagriSema responders lost 25.4% vs 17.8% by week 68",
    dek: "Novo Nordisk's November 15, 2026 release, tied to ObesityWeek 2026, reports two post hoc analyses of REDEFINE 1: weight loss by response at week 8, and patient-reported physical and psychosocial function. The company says the values are not the basis for changing clinical decision-making.",
    category: "clinical",
    published: "2026-11-16",
    status: "developing",
    documented: [
      "Early responders were defined as at least 5% weight loss by week 8: 67.8% of CagriSema participants (n=1,367) vs 649 delayed responders. Mean weight loss at week 68 was 25.4% in early responders and 17.8% in delayed responders; at least 20% loss was reached by 73.3% vs 37.2%.",
      "Novo labels both analyses post hoc and hypothesis-generating, and the weight data observed on-treatment figures, not a primary endpoint. REDEFINE 1 is a 68-week Phase 3 trial of 3,417 adults without type 2 diabetes.",
      "In the quality-of-life analysis (IWQOL-Lite-CT, efficacy estimand), 73.1% of CagriSema participants (n=2,108) vs 49.1% of placebo (n=705) reported a meaningful improvement in physical function; psychosocial function 69.0% vs 42.1%.",
      "Discontinuation due to adverse events in REDEFINE 1 was 5.9% on CagriSema vs 3.5% on placebo; any gastrointestinal adverse event 79.6% vs 39.9% (nausea 55% vs 12.6%, vomiting 26.1% vs 4.1%), per the release.",
    ],
    notEstablished: [
      "Splitting people by early weight loss and then comparing later weight loss uses information from the trial's own course. It does not show that early response can be used to predict who will benefit, or that slow responders should be treated differently.",
      "The delayed-responder figure is not a failure rate: the release reports 17.8% mean loss in that group. Equally, the early-responder figure is not what a new patient should expect.",
      "Observed on-treatment weights leave out people who stopped. The release gives the number of delayed responders but does not report how many in either group discontinued.",
      "CagriSema is not approved in the U.S. Nothing here applies to cagrilintide or semaglutide products sold outside the trial.",
    ],
    wouldChange:
      "A peer-reviewed publication with the discontinuation counts per group and confidence intervals, a prospective trial that uses week-8 response to guide treatment, or an FDA action on the pending application.",
    openQuestion:
      "If response at eight weeks sorts people into very different outcomes, is that a tool for deciding who continues, or a description that only exists after the fact?",
    compounds: ["cagrilintide", "semaglutide"],
    newsReflected: {
      cagrilintide: "Post hoc sponsor analysis of REDEFINE 1, whose primary result the entry already cites; it changes no claim.",
      semaglutide: "CagriSema data; the semaglutide entry makes no claim about the combination.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo's CagriSema was associated with 25% mean weight loss among early responders in a post hoc analysis of REDEFINE 1 presented at ObesityWeek 2026 (Novo Nordisk, 2026-11-15)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=920645",
      },
    ],
  },
  {
    slug: "novo-wegovy-food-noise-real-world-obesityweek-november-2026",
    title: "Novo: self-reported food noise fell 0.72 points on a 5-point scale at six months in 26,213 telehealth semaglutide starters – an uncontrolled records study",
    shortTitle: "Novo: food-noise scores fell on semaglutide in an uncontrolled records study",
    dek: "Two retrospective studies of de-identified Ro telehealth data, announced by Novo Nordisk on November 14, 2026 at ObesityWeek, report lower scores on a food-noise questionnaire after starting semaglutide. Novo says real-world studies cannot determine causality.",
    category: "clinical",
    published: "2026-11-16",
    status: "developing",
    documented: [
      "SIGNAL: 26,213 treatment-naïve adults starting semaglutide injection (May 20, 2025 to June 8, 2026), followed up to six months. On the 7-item RAID-FN questionnaire, adjusted mean baseline was 2.72; the change was −0.42 at month 1 and −0.72 at month 6, per Novo.",
      "OCTANE: 7,669 adults starting oral semaglutide (January 5 to February 7, 2026), three months. Total RAID-FN score fell from 2.8 to 2.1 (p<0.001); food-noise change was reported by 6,180 patients.",
      "Neither study has a comparison group. Novo lists its own limitations: variable timing and completeness of routine telehealth data, self-reported data bias, selection bias from the persistence requirement, and limited generalizability.",
      "Both studies were run in partnership with Ro, and Novo issued the release. They are cited as conference abstracts.",
    ],
    notEstablished: [
      "Scores fell in people who stayed on treatment. With no control group and a persistence requirement, the release cannot separate the drug's effect from expectation, weight loss itself, or who chose to keep answering.",
      "Food noise is, in the release's words, an emerging research area, and its clinical relevance remains to be clarified. A lower score is a self-report, not a measured change in appetite biology.",
      "A skeptic should not read the design as showing no effect: the change is large relative to the starting score and moves in the same direction in both cohorts. It is an association, in either direction.",
      "These are branded semaglutide products (injection and tablet) dispensed through a telehealth platform. Nothing here applies to compounded or research-use semaglutide.",
    ],
    wouldChange:
      "Peer-reviewed publication with the persistence and dropout counts, a randomized trial with food noise as a pre-specified endpoint, or independent replication outside a sponsor partnership.",
    openQuestion:
      "If people who like the effect are the ones who keep taking the drug and keep answering the survey, is the score measuring the drug or the people who stayed?",
    compounds: ["semaglutide"],
    newsReflected: {
      semaglutide: "Uncontrolled records study in a sponsor release; it cannot carry a claim and contradicts none.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo's Wegovy was associated with a reduction in food noise according to real-world studies at ObesityWeek 2026 (Novo Nordisk, 2026-11-14)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=920563",
      },
    ],
  },
  {
    slug: "retatrutide-meta-analysis-dom-november-2026",
    title: "Retatrutide meta-analysis of five placebo-controlled trials (2,323 participants): –10.77 kg body weight, more GI adverse events, comparable serious adverse events",
    shortTitle: "Retatrutide meta-analysis of five trials: –10.77 kg, more GI adverse events",
    dek: "A systematic review and meta-analysis posted online November 26, 2026 in Diabetes, Obesity & Metabolism pools five randomized trials comparing retatrutide with placebo. It is a pooled analysis of existing trials, not a new trial.",
    category: "clinical",
    published: "2026-11-30",
    status: "settled",
    documented: [
      "The paper (Elbahloul MA et al., Diabetes Obes Metab, published online 2026-11-26, DOI 10.1111/dom.71573, PMID 43098770) pools five randomized controlled trials including 2,323 participants with type 2 diabetes, overweight, or obesity, comparing retatrutide with placebo. Random-effects models; the primary outcome was absolute change in body weight.",
      "Pooled mean differences versus placebo: body weight −10.77 kg (95% CI −14.56 to −6.98), HbA1c −1.03 percentage points (−1.17 to −0.89), waist circumference −8.20 cm (−10.28 to −6.11).",
      "Retatrutide increased the risks of nausea, vomiting, diarrhoea, and constipation. The authors report serious adverse events were comparable with placebo.",
      "The authors write that further large-scale trials are needed to establish long-term efficacy, safety, and cardiovascular effects. The PubMed record lists the publication status as ahead of print; the record shown does not include a funding statement.",
    ],
    notEstablished: [
      "A meta-analysis of five trials is only as informative as the trials in it. It adds no new participants, and pooling doses and populations with different durations produces an average that no single trial arm reported.",
      "The record does not say which five trials were pooled or how heterogeneous they were; the abstract gives pooled estimates only. Readers should not treat −10.77 kg as the expected result for any dose.",
      "'Comparable' serious adverse events across a few thousand participants over trial-length follow-up does not show the absence of rarer or later harms, and the authors themselves call for longer trials. Equally, it is not a signal of harm.",
      "Retatrutide is not approved anywhere. The trials involved supervised, sponsor-supplied drug; nothing here characterizes products sold outside trials.",
    ],
    wouldChange:
      "The full text with the trial list and heterogeneity statistics, peer-reviewed publication of the TRIUMPH Phase 3 trials, or cardiovascular outcome data.",
    openQuestion:
      "When a pooled analysis rolls different doses, durations, and populations into one number, who is that number useful to: the reader weighing the drug, or the one deciding what trial to run next?",
    compounds: ["retatrutide"],
    newsReflected: {
      retatrutide: "Pools existing trials and adds no participants; it agrees in direction with the cited Phase 2 and Phase 3 claims.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Elbahloul MA et al. Efficacy and Safety of Retatrutide in Adults With Type 2 Diabetes, Overweight or Obesity: A Meta-Analysis of Randomized Controlled Trials. Diabetes Obes Metab, online 2026-11-26 (PMID 43098770)",
        href: "https://pubmed.ncbi.nlm.nih.gov/43098770/",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Same article, publisher record (DOI 10.1111/dom.71573)",
        href: "https://doi.org/10.1111/dom.71573",
      },
    ],
  },
  {
    slug: "fda-approves-ozempic-pill-25-mg-december-2026",
    title: "Novo: FDA approves a 25 mg dose of the oral semaglutide 'Ozempic pill' – HbA1c −1.9 vs −1.5 points, body weight −7.0 vs −4.5 kg against the 14 mg dose",
    shortTitle: "Novo: FDA approves a 25 mg dose of the oral semaglutide 'Ozempic pill'",
    dek: "Novo Nordisk's release dated December 3, 2026 (page metadata December 2) says the FDA approved a higher oral semaglutide dose for adults with type 2 diabetes, based on the Phase 3b PIONEER PLUS trial. The FDA's own action document was not reviewed for this story.",
    category: "regulation",
    published: "2026-12-07",
    status: "developing",
    documented: [
      "Novo's release states the FDA approved a 25 mg once-daily dose of the Ozempic pill (oral semaglutide) for adults with type 2 diabetes, and that the approval is based on PIONEER PLUS.",
      "PIONEER PLUS is described as a 68-week, randomised, double-blinded Phase 3b trial. At week 52, per the release, HbA1c fell 1.9 percentage points on 25 mg vs 1.5 on 14 mg; body weight fell a mean 7.0 kg vs 4.5 kg.",
      "The release says gastrointestinal side effects were mostly mild to moderate and that the trial reaffirmed semaglutide's well-known safety profile. It gives no adverse-event rates or discontinuation figures.",
      "Novo says it expects a US launch of the 25 mg dose in January 2027, and that the 1.5, 4 and 9 mg Ozempic pill doses launched in the US in May 2026.",
    ],
    notEstablished: [
      "This record is the sponsor's release. The FDA approval letter and label were not reviewed here, so the approved indication wording, warnings and any dose restrictions are not part of this story.",
      "The release reports differences between two doses in people with type 2 diabetes. It does not show how the 25 mg dose compares with injectable semaglutide, and it does not report the 50 mg arm's results.",
      "The release gives no discontinuation or adverse-event rates. 'Mostly mild to moderate' is the sponsor's summary; skeptics should not read its absence of numbers as a hidden problem, and enthusiasts should not read it as a clean record.",
      "This is a branded, approved oral product studied in a diabetes population. Nothing here describes compounded or research-use semaglutide, whose contents and doses lie outside this evidence.",
    ],
    wouldChange:
      "The FDA approval letter and label for the 25 mg dose, the PIONEER PLUS peer-reviewed publication with full adverse-event and discontinuation tables, or the 50 mg arm's results.",
    openQuestion:
      "When a higher dose of the same molecule gives a larger average change, is the question what it adds on top of the lower dose, or what it costs the people who cannot stay on it?",
    compounds: ["semaglutide"],
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Novo's Ozempic pill, the only oral GLP-1 peptide for adults with type 2 diabetes, now FDA-approved in a higher 25 mg dose (Novo Nordisk, 2026-12-03)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=921440",
      },
    ],
  },
  {
    slug: "fda-warning-letters-nine-telehealth-glp1-december-2026",
    title: "FDA posts warning letters to nine telehealth firms over compounded GLP-1 marketing; two letters also cite retatrutide",
    shortTitle: "Nine FDA warning letters on compounded GLP-1 marketing; two cite retatrutide",
    dek: "Nine letters dated November 24, 2026 appeared on FDA's warning letter index on December 8. FDA's stated objection is to website claims such as 'FDA-approved' and 'FDA-registered' applied to compounded semaglutide and tirzepatide.",
    category: "enforcement",
    published: "2026-12-13",
    status: "developing",
    documented: [
      "FDA's index lists nine letters with the subject 'False & Misleading Claims/Misbranded (Telehealth)', all with a December 8, 2026 posting date and a November 24, 2026 letter date. We read all nine letters.",
      "All nine name compounded semaglutide and tirzepatide and cite misbranding under sections 502(a) and 502(bb) of the FD&C Act. Recurring claims FDA calls misleading: product labels showing the telehealth firm's logo (implying it is the compounder), 'FDA-approved' applied to compounded products or pharmacies, and 'FDA-registered' pharmacies or facilities.",
      "Two of the nine letters also name compounded retatrutide. FDA states there are no approved applications on file for retatrutide, and that it is not eligible for the section 503A or 503B compounding exemptions because it is not on the applicable bulks lists, in an approved drug, or on the shortage list.",
      "Several letters state that only outsourcing facilities register with FDA, that registration is not FDA approval, and that outsourcing facilities may not compound GLP-1 products from bulk substances under section 503B.",
      "Each firm was given 15 working days from receipt to respond, identify the entities producing its products, and provide representative labeling.",
    ],
    notEstablished: [
      "A warning letter is FDA's allegation and a request for a response. It is not a court finding, seizure, or shutdown.",
      "The letters concern how the firms describe their products on websites. They do not report testing of any product, and they do not say what any product contained.",
      "The retatrutide language comes from two of nine letters. It does not show FDA has changed its position on compounded GLP-1s generally, and it does not decide whether any compounded product helps or harms the people using it.",
      "The posting date is the index date. The letters are dated November 24, so we do not know when the firms received them, or whether any has responded.",
    ],
    wouldChange:
      "The firms' responses, a follow-up FDA action such as an injunction, or letters that name additional telehealth firms or other peptides.",
    openQuestion:
      "If telehealth firms are barred from implying they compound what a partner pharmacy compounds, who is the patient supposed to hold responsible for what is in the vial?",
    compounds: ["semaglutide", "tirzepatide", "retatrutide"],
    newsReflected: {
      semaglutide: "Letters about marketing of compounded copies, not the approved product; the entry's status and evidence are unchanged.",
      tirzepatide: "Letters about marketing of compounded copies, not the approved product; the entry's status and evidence are unchanged.",
      retatrutide: "Letters to sellers; the entry covers US approval status and the uncertain quality of products marketed for research.",
    },
    sources: [
      {
        grade: "primary",
        kind: "FDA warning letter index",
        label: "Warning Letters index, entries posted 2026-12-08 (FDA)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters",
      },
      {
        grade: "primary",
        kind: "FDA warning letter",
        label: "Warning Letter 736490 (FDA, 2026-11-24)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/siavoshi-inc-dba-drbrainrx-736490-11242026",
      },
      {
        grade: "primary",
        kind: "FDA warning letter",
        label: "Warning Letter 736487 (FDA, 2026-11-24)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/california-trim-clinic-736487-11242026",
      },
      {
        grade: "primary",
        kind: "FDA warning letter",
        label: "Warning Letter 736478 (FDA, 2026-11-24)",
        href: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/agelessrx-736478-11242026",
      },
    ],
  },
  {
    slug: "novo-wegovy-menopause-lancet-december-2026",
    title: "Novo: semaglutide weight loss of 16.5%–17.8% (2.4 mg) and 19.7%–22.6% (7.2 mg) across menopausal stages – an exploratory post hoc analysis",
    shortTitle: "Novo post hoc: semaglutide weight loss by menopausal stage, 16.5% to 22.6%",
    dek: "Novo Nordisk's December 8, 2026 release reports pooled STEP and STEP UP analyses by menopausal status in women without diabetes. The company labels the work exploratory and post hoc and says the two doses were not compared directly.",
    category: "clinical",
    published: "2026-12-13",
    status: "developing",
    documented: [
      "Novo's release cites Hurtado Andrade MD, Dunsmoor-Su R, Jacobsen CSF et al., The Lancet Obstetrics, Gynaecology, & Women's Health, 2026 (article ID PIIS3050-5038(26)00330-4): an exploratory analysis of the STEP and STEP UP trials in women with overweight or obesity, grouped as pre-, peri-, and postmenopausal.",
      "Per the release, mean weight loss with semaglutide 2.4 mg in pooled STEP trials (68 weeks) was 16.5% to 17.8% of starting weight, and with 7.2 mg in STEP UP (72 weeks) 19.7% to 22.6%. At least 74% of women in every menopausal group lost 10% or more at 68 weeks on the combined STEP data.",
      "The release says 2.4 mg produced greater weight loss than placebo at every menopausal stage, and reports improvements from baseline in waist circumference, blood pressure, lipids, blood sugar, physical function, and weight-related quality of life, without numeric values.",
      "Novo states the analyses are exploratory and post hoc, that the two doses were not compared directly, and that only selected STEP analyses are reported. The release gives no adverse-event data.",
    ],
    notEstablished: [
      "We have not reviewed the journal article itself, only the company's description of it. The figures above are the sponsor's and are not independently verified here.",
      "Similar weight loss across menopausal stages does not show that menopause makes no difference, and the analysis was not designed to test that.",
      "The release gives no numbers for the non-weight outcomes and describes the incontinence finding only as 'some women' in an exploratory analysis.",
      "Nothing here concerns compounded or research-use semaglutide, whose contents and dose lie outside these trials.",
    ],
    wouldChange:
      "The full paper's tables with confidence intervals and adverse events, or a pre-specified menopause analysis in a dedicated trial.",
    openQuestion:
      "If the drug performs about the same before and after menopause, is that the finding, or only what a subgroup split designed after the fact can show?",
    compounds: ["semaglutide"],
    newsReflected: {
      semaglutide: "Exploratory post hoc sponsor summary of STEP and STEP UP; the journal article was not reviewed, and it contradicts no claim.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "Wegovy (semaglutide) weight loss before, during and after menopause – The Lancet Obstetrics, Gynaecology, & Women's Health (Novo Nordisk, 2026-12-08)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=921922",
      },
    ],
  },
  {
    slug: "retatrutide-meta-analysis-naunyn-schmiedeberg-december-2026",
    title: "Second retatrutide meta-analysis (six trials, 4,369 participants): –10.76 to –18.35 percentage points of body weight by dose, with more GI discontinuations at 12 mg",
    shortTitle: "Second retatrutide meta-analysis: –10.76 to –18.35 points of body weight by dose",
    dek: "A systematic review and meta-analysis published online December 8, 2026 in Naunyn-Schmiedeberg's Archives of Pharmacology pools six randomized trials. It follows a November meta-analysis of five trials and overlaps with it; it is a pooled analysis, not a new trial.",
    category: "clinical",
    published: "2026-12-14",
    status: "settled",
    documented: [
      "The paper (Abbas M et al., Naunyn Schmiedebergs Arch Pharmacol, electronic date 2026-12-08, DOI 10.1007/s00210-026-06170-3, PMID 43149865) searched PubMed, Embase, Scopus, and ClinicalTrials.gov through October 2, 2026 and included six randomized trials with 4,369 participants, using random-effects models, RoB 2 for bias, and GRADE for certainty.",
      "Dose-specific body-weight reductions versus comparator: 10.76 percentage points at 4 mg (95% CI 6.36 to 15.15), 16.69 at 9 mg (9.22 to 24.16), and 18.35 at 12 mg (12.63 to 24.08). The authors label the overall mean difference of 15.05 points exploratory.",
      "Other overall mean differences reported: HbA1c 1.25 points, fasting glucose 33.15 mg/dL, systolic blood pressure 5.17 mmHg, waist circumference 8.67 cm. The authors report substantial heterogeneity for several outcomes.",
      "Treatment-emergent and gastrointestinal adverse events leading to discontinuation increased significantly, particularly at 12 mg. Serious adverse events and adverse-event discontinuations showed borderline upward signals. All-cause mortality did not differ significantly (risk ratio 0.80, 95% CI 0.29 to 2.18).",
      "The record declares no competing interests; funding is not stated in the record we read. The PubMed status is ahead of print.",
    ],
    notEstablished: [
      "A pooled analysis adds no new participants. The abstract does not say which six trials were pooled, so we cannot say how much they overlap with the five-trial analysis published in November. The two should not be counted as independent confirmation of each other.",
      "The authors themselves caution that improvements in weight, glucose, lipids, and blood pressure are surrogate markers and do not establish fewer cardiovascular events or lower mortality.",
      "A mortality risk ratio of 0.80 with a confidence interval of 0.29 to 2.18 is compatible with benefit, no difference, or harm. Enthusiasts should not read it as protection; skeptics should not read the borderline serious-adverse-event signal as demonstrated harm, since the authors call safety events sparse.",
      "Retatrutide is not approved anywhere. The trials used supervised, sponsor-supplied drug, and nothing here characterizes products sold outside trials.",
    ],
    wouldChange:
      "The full text with the trial list and heterogeneity statistics, peer-reviewed publication of the TRIUMPH Phase 3 trials, or cardiovascular outcome data from a dedicated trial.",
    openQuestion:
      "When two independent teams pool overlapping trials and land on different headline numbers, is the spread a sign of how fragile pooled estimates are, or of how much the choice of trials and comparators matters?",
    compounds: ["retatrutide"],
    newsReflected: {
      retatrutide: "Pools existing trials and adds no participants; it agrees in direction with the cited Phase 2 and Phase 3 claims.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Abbas M et al. Efficacy and safety of retatrutide in adults with overweight, obesity, or type 2 diabetes: a systematic review and meta-analysis of randomized controlled trials. Naunyn Schmiedebergs Arch Pharmacol, online 2026-12-08 (PMID 43149865)",
        href: "https://pubmed.ncbi.nlm.nih.gov/43149865/",
      },
      {
        grade: "primary",
        kind: "Peer-reviewed article",
        label: "Same article, publisher record (DOI 10.1007/s00210-026-06170-3)",
        href: "https://doi.org/10.1007/s00210-026-06170-3",
      },
    ],
  },
  {
    slug: "fda-approves-glemway-cagrisema-december-2026",
    title: "FDA approves Glemway (semaglutide + cagrilintide): −20.4% vs −2.8% body weight at 68 weeks, 7% vs 3% stopped for adverse reactions",
    shortTitle: "FDA approves Glemway: −20.4% vs −2.8% weight, 7% vs 3% stopped for AEs",
    dek: "Novo Nordisk announced on December 17, 2026 that the FDA approved CagriSema as Glemway for chronic weight management in adults. The prescribing information (revised 12/2026) carries a boxed warning on thyroid C-cell tumors.",
    category: "regulation",
    published: "2026-12-21",
    status: "developing",
    documented: [
      "Novo's company announcement No 74/2026 (December 17, 2026) says the FDA approved once-weekly subcutaneous Glemway, a combination of semaglutide (up to 2.4 mg) and cagrilintide (up to 2.4 mg), for adults with obesity, or with overweight and at least one weight-related condition, alongside diet and physical activity.",
      "Label Section 14: in Trial 1 (REDEFINE 1, NCT05567796; 3,417 adults without type 2 diabetes), mean body-weight change at week 68 was −20.4% on Glemway vs −2.8% on placebo, −14.9% on semaglutide 2.4 mg and −11.3% on cagrilintide 2.4 mg, using all data regardless of treatment discontinuation. Novo's release reports −22.7% vs −2.3% under its efficacy estimand, which assumes treatment continued.",
      "Label Section 14: in Trial 2 (NCT05394519; 1,206 adults with type 2 diabetes), the change was −13.9% on Glemway vs −3.1% on placebo. At week 68, 57% (Trial 1) and 62% (Trial 2) of patients were on the 2.4/2.4 mg dose.",
      "Label Section 6: in the pooled trials, 7% of Glemway patients and 3% of placebo patients permanently stopped treatment because of adverse reactions, mostly gastrointestinal. Nausea was reported in 52% vs 12%, vomiting 26% vs 4%, constipation 29% vs 11%, diarrhea 24% vs 13%. In Trial 1, 12% stopped trial drug on Glemway vs 24% on placebo for any reason.",
      "The label's boxed warning states that semaglutide causes thyroid C-cell tumors in rodents, that it is unknown whether Glemway does so in humans, and that the drug is contraindicated with a personal or family history of medullary thyroid carcinoma or MEN 2. Novo expects a US launch in early January 2027.",
    ],
    notEstablished: [
      "We reviewed Novo's announcement and the label as hosted by Novo. We did not review an FDA approval letter or Drugs@FDA record, so the approval date and review documents are as the company states them.",
      "Weight loss from two trials with 68 weeks of follow-up does not show how long the loss lasts after treatment stops, or what the combination does to cardiovascular events: the label says an effect on major adverse cardiovascular events has not been established for Glemway.",
      "The rodent tumor finding in the boxed warning is a warning about an unknown, not a finding of tumors in people. The label itself says human relevance has not been determined. Equally, 'not determined' is not 'ruled out'.",
      "This is an approved, supervised, dose-escalated product studied in trials. It says nothing about the contents, dose or purity of cagrilintide or semaglutide sold outside the approved supply.",
    ],
    wouldChange:
      "The FDA approval letter and review documents, peer-reviewed publication of REDEFINE 1 and 2 long-term safety data, post-marketing safety reports, or a head-to-head trial against another approved weight-management drug.",
    openQuestion:
      "If the same label shows the largest average weight change yet approved for a peptide combination and also an adverse-reaction dropout rate more than double placebo's, which of those two numbers should a prescriber lead with, and who gets to decide?",
    compounds: ["cagrilintide", "semaglutide"],
    newsReflected: {
      cagrilintide: "Approval of a branded combination; earlier cagrilintide entries cite the same trials as sponsor results, and this story adds the label's figures.",
      semaglutide: "Approval of a semaglutide combination product; the semaglutide entry makes no claim about the combination.",
    },
    sources: [
      {
        grade: "primary",
        kind: "Company press release",
        label: "FDA approves Novo's Glemway (CagriSema), company announcement No 74/2026 (Novo Nordisk, 2026-12-17)",
        href: "https://www.novonordisk.com/news-and-media/news-and-ir-materials/news-details.html?id=922643",
      },
      {
        grade: "primary",
        kind: "Prescribing information",
        label: "GLEMWAY full prescribing information, Revised 12/2026, Reference ID 5923872 (Novo Nordisk-hosted)",
        href: "https://www.novo-pi.com/glemway.pdf",
      },
    ],
  },
];

/** The card and share-image headline: `shortTitle`, else the full title. */
export function cardTitle(n: Pick<NewsStory, "title" | "shortTitle">): string {
  return n.shortTitle ?? n.title;
}

export function getStory(slug: string): NewsStory | undefined {
  return news.find((n) => n.slug === slug);
}

/** Newest first, by last substantive date. */
export function sortedNews(): NewsStory[] {
  return [...news].sort((a, b) =>
    (b.updated ?? b.published).localeCompare(a.updated ?? a.published),
  );
}

export function newsForCompound(slug: string): NewsStory[] {
  return sortedNews().filter((n) => n.compounds.includes(slug));
}

export function primaryCount(n: NewsStory): number {
  return n.sources.filter((s) => s.grade === "primary").length;
}
