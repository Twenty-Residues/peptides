import type { Entry } from "../../data/regions";
import type { Peptide } from "./peptides";

// Each excerpt identifies a single passage, even when multiple rows cite one label.
type NonEmpty<T> = readonly [T, ...T[]];
export type Support = {
  readonly from: "claim" | "safety" | "regulatory";
  readonly sourceId: `ref-${string}`; // data/catalog.ts sourceId(exact href)
  readonly excerpt: string; // unique exact substring of the cited row on this page
};
export type Line = { readonly text: string; readonly support: NonEmpty<Support> };
type Research = Line & {
  readonly basis: "intervention" | "observational" | "preclinical" | "mixed" | "unresolved";
};
type Trial = Line & (
  | { readonly state: "reported" }
  | { readonly state: "registered"; readonly registryId: `NCT${string}`;
      readonly recruitment: "recruiting" | "completed" | "other" }
  | { readonly state: "unverified" }
);
type Limit = Line & {
  readonly basis: "label" | "observed" | "protocol" | "unresolved";
};
type Notice = Line & {
  readonly kind: "concern" | "retraction" | "correction";
  readonly affected: `https://${string}`; // original record, never the notice itself
};
export type Glance = {
  readonly slug: Peptide["slug"];
  readonly reviewedWith: string; // ISO day, must equal Peptide.reviewed at publish
  // Optional precision for intervention reports with an unresolved trial question.
  readonly searchCue?: "Human safety study" | "Active comparator";
  readonly human: Research;
  readonly trial: Trial;
  readonly longTerm: Limit;
  readonly reproduction: Limit;
  readonly interactions: Limit;
  // Separate, explicitly scoped context. Never sets the region or its classification.
  readonly context?: Line & { readonly scope: Entry["region"] };
  readonly notices?: NonEmpty<Notice>;
};
// The review lock is independent of the catalog date so a re-review forces
// the short copy and its supporting passages to be checked together.
export const glances: readonly Glance[] = [
  {
    slug: "semaglutide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "STEP 1 studied adults with obesity. SELECT studied adults with cardiovascular disease, excess weight and no diabetes.",
      support: [
        { from: "claim", sourceId: "ref-68da66f4fb9230736a18", excerpt: "Produced ~14.9% mean body-weight loss vs ~2.4% on placebo" },
        { from: "claim", sourceId: "ref-39f88574788ea664ec0d", excerpt: "Cut major adverse cardiovascular events by ~20% in adults" },
      ],
    },
    trial: {
      state: "reported",
      text: "In SELECT, semaglutide reduced the relative risk of major cardiovascular events by about 20%.",
      support: [
        { from: "claim", sourceId: "ref-39f88574788ea664ec0d", excerpt: "Cut major adverse cardiovascular events by ~20% in adults" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "In adults with type 2 diabetes at high cardiovascular risk, two-year retinal complication rates were 3.0% on injections and 1.8% on placebo.",
      support: [
        { from: "safety", sourceId: "ref-c1c6c0b01a3c7d4db4e7", excerpt: "In a two-year trial of adults with type 2 diabetes at high" },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Pregnancy guidance varies by indication. Wegovy tablets carry a breastfeeding precaution.",
      support: [
        { from: "safety", sourceId: "ref-2be97cdf3c37c3d2f7b7", excerpt: "For weight or cardiovascular risk reduction, the Wegovy label" },
        { from: "safety", sourceId: "ref-2be97cdf3c37c3d2f7b7", excerpt: "Wegovy labeling advises against breastfeeding during tablet" },
      ],
    },
    interactions: {
      basis: "label",
      text: "Insulin or sulfonylureas can increase the risk of low blood sugar with semaglutide.",
      support: [
        { from: "safety", sourceId: "ref-c1c6c0b01a3c7d4db4e7", excerpt: "Delayed stomach emptying can affect oral medicines. Rare" },
      ],
    },
  },
  {
    slug: "retatrutide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "TRIUMPH-1 followed adults with obesity and no diabetes for 80 weeks.",
      support: [
        { from: "claim", sourceId: "ref-3e2a13e1123879909395", excerpt: "Produced 25.0% mean body-weight loss at 80 weeks on the top" },
      ],
    },
    trial: {
      state: "reported",
      text: "Phase 3 trials found less knee pain and fewer sleep apnea events in separate populations.",
      support: [
        { from: "claim", sourceId: "ref-a5b97e5b2e6b0b3c9109", excerpt: "Reduced knee-osteoarthritis pain by 1.61 to 1.83 points more" },
        { from: "claim", sourceId: "ref-d62e797687c5c245bdcc", excerpt: "Lowered the apnea-hypopnea index by 8.9 to 15.1 more events" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "At 68 and 80 weeks, serious adverse events were more common with retatrutide than with placebo in knee trials. Causation remains unclear.",
      support: [
        { from: "safety", sourceId: "ref-a5b97e5b2e6b0b3c9109", excerpt: "In the knee osteoarthritis trials at 68 weeks (TRIUMPH-4) and" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The weight loss results cannot establish pregnancy safety or effects on fertility.",
      support: [
        { from: "claim", sourceId: "ref-3e2a13e1123879909395", excerpt: "Produced 25.0% mean body-weight loss at 80 weeks on the top" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "A completed study of two contraceptive hormones has no posted results. It cannot establish contraceptive failure rates.",
      support: [
        { from: "safety", sourceId: "ref-e7635e2cc8a93b78a418", excerpt: "A completed study in postmenopausal women examined blood" },
      ],
    },
    context: {
      scope: "US",
      text: "The FDA reports no approved drug containing retatrutide.",
      support: [
        { from: "claim", sourceId: "ref-8c4c16373434f816169e", excerpt: "FDA reports that no FDA-approved drug contains" },
      ],
    },
  },
  {
    slug: "bremelanotide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "RECONNECT enrolled premenopausal women with acquired, generalized hypoactive sexual desire disorder.",
      support: [
        { from: "claim", sourceId: "ref-d47e61d33dfe11875176", excerpt: "FDA approved Vyleesi in 2019 for acquired, generalized HSDD" },
        { from: "safety", sourceId: "ref-85ee7d0a0cbadf76b16b", excerpt: "Across two 24-week RECONNECT trials, researchers randomized" },
      ],
    },
    trial: {
      state: "reported",
      text: "Desire improved and distress fell. The change in satisfying sexual events did not differ significantly from placebo.",
      support: [
        { from: "claim", sourceId: "ref-85ee7d0a0cbadf76b16b", excerpt: "Across two 24-week RECONNECT trials, desire improved by 0.35" },
        { from: "claim", sourceId: "ref-d47e61d33dfe11875176", excerpt: "Neither trial found a statistically significant difference" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "Of 684 participants, 272 completed the 52-week extension. It had no control group.",
      support: [
        { from: "safety", sourceId: "ref-f0ddd39ab4634ba25c6a", excerpt: "Only women who finished the trials without a serious adverse" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Seven pregnancies provide too little information to estimate human risk. Infant effects remain unknown.",
      support: [
        { from: "safety", sourceId: "ref-d47e61d33dfe11875176", excerpt: "Seven pregnancies in the clinical program provide too little" },
        { from: "safety", sourceId: "ref-d47e61d33dfe11875176", excerpt: "In 10 lactating women after a single dose, estimated infant" },
      ],
    },
    interactions: {
      basis: "label",
      text: "Vyleesi can reduce exposure to oral naltrexone and compromise treatment.",
      support: [
        { from: "safety", sourceId: "ref-d47e61d33dfe11875176", excerpt: "Vyleesi can slow stomach emptying. The label advises avoiding" },
      ],
    },
    context: {
      scope: "US",
      text: "The FDA indication excludes sexual performance enhancement.",
      support: [
        { from: "regulatory", sourceId: "ref-d47e61d33dfe11875176", excerpt: "The US indication covers low desire that causes marked" },
      ],
    },
  },
  {
    slug: "mots-c",
    reviewedWith: "2026-12-25",
    human: {
      basis: "observational",
      text: "Researchers measured naturally occurring MOTS-c in 20 adults without giving them the peptide.",
      support: [
        { from: "claim", sourceId: "ref-a0198da610f11bfa700d", excerpt: "Researchers measured circulating MOTS-c in ten lean adults" },
      ],
    },
    trial: {
      state: "registered",
      text: "At editorial review, MOTS-MET was recruiting adults with prediabetes. The registry had no posted results for injected MOTS-c.",
      support: [
        { from: "regulatory", sourceId: "ref-c3674428b64751ea90e2", excerpt: "MOTS-c remains investigational. The phase 2a MOTS-MET trial" },
        { from: "claim", sourceId: "ref-c3674428b64751ea90e2", excerpt: "The randomized MOTS-MET trial is recruiting." },
      ],
      registryId: "NCT07505745",
      recruitment: "recruiting",
    },
    longTerm: {
      basis: "protocol",
      text: "The trial plans to track adverse events for 16 weeks. Longer-term risks remain unknown.",
      support: [
        { from: "safety", sourceId: "ref-c3674428b64751ea90e2", excerpt: "The protocol compares subcutaneous MOTS-c with placebo. It" },
      ],
    },
    reproduction: {
      basis: "protocol",
      text: "The trial excludes pregnancy, planned pregnancy and breastfeeding. Effects on fertility remain unknown.",
      support: [
        { from: "safety", sourceId: "ref-c3674428b64751ea90e2", excerpt: "The trial excludes pregnancy, breastfeeding and planned" },
      ],
    },
    interactions: {
      basis: "protocol",
      text: "The trial excludes recent use of glucose-lowering drugs. That leaves interactions unresolved.",
      support: [
        { from: "safety", sourceId: "ref-c3674428b64751ea90e2", excerpt: "The trial excludes people who used glucose-lowering medicines" },
      ],
    },
  },
  {
    slug: "dihexa",
    reviewedWith: "2026-12-25",
    human: {
      basis: "intervention",
      text: "FDA found no human exposure data for Dihexa acetate products. A phase 2/3 trial tested fosgonimeton, a drug that the body converts to dihexa.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA found no human exposure data for drug products containing" },
        { from: "claim", sourceId: "ref-c4f437cdee29c91f9160", excerpt: "In a phase 2/3 trial, people with mild-to-moderate Alzheimer’s disease" },
      ],
    },
    trial: {
      state: "unverified",
      text: "Fosgonimeton did no better than placebo in Alzheimer’s disease. The rat and mouse studies cannot establish a treatment benefit in people.",
      support: [
        { from: "claim", sourceId: "ref-c4f437cdee29c91f9160", excerpt: "did no better than placebo on the primary or secondary endpoints" },
        { from: "claim", sourceId: "ref-87b05b0a19ed5791b510", excerpt: "McCoy and colleagues reported better performance in rat" },
        { from: "claim", sourceId: "ref-5c539cd5d2d51d2e1e96", excerpt: "An independent group reported better spatial learning and" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "The proposed mechanism cannot establish whether Dihexa changes cancer risk in people.",
      support: [
        { from: "safety", sourceId: "ref-2ea887eeaaa011d6cf39", excerpt: "HGF/c-Met signaling plays a role in some cancers. A tumor" },
        { from: "safety", sourceId: "ref-f5e550170fc8b6c88ef3", excerpt: "The journal retracted the 2014 HGF/c-Met paper after an" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The mouse study leaves human fertility, sexual function, pregnancy and transfer into milk unresolved.",
      support: [
        { from: "safety", sourceId: "ref-5c539cd5d2d51d2e1e96", excerpt: "Spatial learning and inflammation in mice cannot establish" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "The proposed HGF pathway cannot identify drug interactions in people.",
      support: [
        { from: "safety", sourceId: "ref-f5e550170fc8b6c88ef3", excerpt: "The journal retracted the 2014 HGF/c-Met paper after an" },
      ],
    },
    notices: [
      {
        kind: "concern",
        affected: "https://pubmed.ncbi.nlm.nih.gov/23055539/",
        text: "The 2013 rat study carries a notice of concern.",
        support: [
          { from: "claim", sourceId: "ref-b522660eb6a7a711d815", excerpt: "The 2021 Notice of Concern applies to the rat study by McCoy" },
        ],
      },
      {
        kind: "retraction",
        affected: "https://pubmed.ncbi.nlm.nih.gov/25187433/",
        text: "The journal retracted the separate 2014 mechanism paper.",
        support: [
          { from: "claim", sourceId: "ref-f5e550170fc8b6c88ef3", excerpt: "In 2025 the journal retracted the 2014 paper linking Dihexa’s" },
        ],
      },
    ],
  },
  {
    slug: "tirzepatide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "SURMOUNT-1 measured weight change over 72 weeks. SURMOUNT-4 followed people who continued or stopped treatment.",
      support: [
        { from: "claim", sourceId: "ref-605e62fe01ed3a11fef1", excerpt: "mean body-weight reduction at 72 weeks on the top dose vs ~3.1% on placebo (SURMOUNT-1)" },
        { from: "claim", sourceId: "ref-7a909464ed7f9d5d474d", excerpt: "After a 36-week lead-in, SURMOUNT-4 participants switched to placebo regained weight" },
      ],
    },
    trial: {
      state: "reported",
      text: "After 36 weeks on tirzepatide, participants who switched to placebo regained weight. Those who continued lost more.",
      support: [
        { from: "claim", sourceId: "ref-7a909464ed7f9d5d474d", excerpt: "After a 36-week lead-in, SURMOUNT-4 participants switched to placebo regained weight" },
      ],
    },
    longTerm: {
      basis: "label",
      text: "The boxed warning concerns thyroid C-cell tumors in rats. The risk to people remains uncertain.",
      support: [
        { from: "safety", sourceId: "ref-a4836867c35f23cbba7a", excerpt: "The boxed warning concerns thyroid C-cell tumors in rats." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Tirzepatide can reduce the effectiveness of oral hormonal contraceptives. Human pregnancy data remain limited.",
      support: [
        { from: "safety", sourceId: "ref-a4836867c35f23cbba7a", excerpt: "Tirzepatide can reduce the effectiveness of oral hormonal contraceptives by slowing stomach emptying." },
        { from: "safety", sourceId: "ref-a4836867c35f23cbba7a", excerpt: "Human pregnancy data are insufficient to estimate risk." },
      ],
    },
    interactions: {
      basis: "label",
      text: "Insulin and sulfonylureas increase the risk of low blood sugar with tirzepatide. Delayed absorption can matter for warfarin.",
      support: [
        { from: "safety", sourceId: "ref-a9da0b0942a9cdf1096d", excerpt: "Insulin and sulfonylureas increase the risk of low blood sugar with tirzepatide." },
      ],
    },
    context: {
      scope: "US",
      text: "Zepbound has separate indications for weight management and moderate-to-severe obstructive sleep apnea in adults with obesity.",
      support: [
        { from: "claim", sourceId: "ref-a4836867c35f23cbba7a", excerpt: "Zepbound has US approval for chronic weight management and for moderate-to-severe" },
      ],
    },
  },
  {
    slug: "liraglutide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "SCALE studied weight loss in adults without diabetes. LEADER studied people with type 2 diabetes at high cardiovascular risk.",
      support: [
        { from: "claim", sourceId: "ref-eda2b985bd563c66e158", excerpt: "Produced 8.0% mean body-weight loss vs 2.6% on placebo over 56 weeks in adults without diabetes (SCALE)." },
        { from: "claim", sourceId: "ref-0027e8fa842c01ad0648", excerpt: "Reduced major adverse cardiovascular events (hazard ratio 0.87) in type 2 diabetes at high" },
      ],
    },
    trial: {
      state: "reported",
      text: "In SCALE, participants lost 8.0% of body weight on average with liraglutide and 2.6% with placebo over 56 weeks.",
      support: [
        { from: "claim", sourceId: "ref-eda2b985bd563c66e158", excerpt: "Produced 8.0% mean body-weight loss vs 2.6% on placebo over 56 weeks in adults without diabetes (SCALE)." },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "In the 160-week prediabetes study, 1,128 of 2,254 participants finished. Follow-up ended at withdrawal.",
      support: [
        { from: "safety", sourceId: "ref-a786d693d0a02ec2524c", excerpt: "In the 160-week SCALE study of adults with prediabetes, 1,128 of 2,254 participants finished." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Pregnancy guidance differs for Saxenda and Victoza. Human data cannot establish the risk to a pregnancy.",
      support: [
        { from: "safety", sourceId: "ref-8e1ca6b9b83396c7fd04", excerpt: "The Saxenda label advises stopping when pregnancy is recognized." },
        { from: "safety", sourceId: "ref-20991e4b2c8840195769", excerpt: "Human data cannot establish the risk from liraglutide." },
      ],
    },
    interactions: {
      basis: "label",
      text: "Insulin or sulfonylureas raise the risk of low blood sugar with Saxenda. Its label advises against combining GLP-1 drugs.",
      support: [
        { from: "safety", sourceId: "ref-8e1ca6b9b83396c7fd04", excerpt: "such as sulfonylureas, increase the risk of low blood sugar with Saxenda." },
      ],
    },
    context: {
      scope: "US",
      text: "Victoza has separate indications for type 2 diabetes and cardiovascular risk reduction.",
      support: [
        { from: "claim", sourceId: "ref-20991e4b2c8840195769", excerpt: "FDA approved Victoza for glycemic control in type 2 diabetes from age 10 and" },
      ],
    },
  },
  {
    slug: "tesamorelin",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Two randomized trials studied excess abdominal fat in adults with HIV-associated lipodystrophy.",
      support: [
        { from: "claim", sourceId: "ref-f29684d6eb508d3309b2", excerpt: "FDA-approved to reduce visceral adipose tissue in HIV-associated lipodystrophy, based" },
        { from: "regulatory", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "FDA approved tesamorelin in 2010 for excess abdominal fat in adults with HIV-associated lipodystrophy." },
      ],
    },
    trial: {
      state: "reported",
      text: "Visceral fat increased in participants who switched to placebo after 26 weeks of tesamorelin.",
      support: [
        { from: "claim", sourceId: "ref-f29684d6eb508d3309b2", excerpt: "Visceral fat increased during the extension in participants who switched from tesamorelin" },
      ],
    },
    longTerm: {
      basis: "label",
      text: "Tesamorelin raises IGF-1. The effects of sustained elevations and long-term cardiovascular safety remain uncertain.",
      support: [
        { from: "safety", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "Tesamorelin raises insulin-like growth factor 1 (IGF-1)." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Egrifta WR lists pregnancy as a contraindication. Its label advises against breastfeeding during treatment.",
      support: [
        { from: "safety", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "Pregnancy is a contraindication." },
        { from: "safety", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "The Egrifta WR label advises against breastfeeding during treatment." },
      ],
    },
    interactions: {
      basis: "label",
      text: "The WR label flags possible interactions with sex steroids, anticonvulsants and cyclosporine.",
      support: [
        { from: "safety", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "The WR label flags possible interactions with sex steroids, anticonvulsants and cyclosporine." },
      ],
    },
    context: {
      scope: "US",
      text: "The label says Egrifta WR and Egrifta SV cannot substitute for one another.",
      support: [
        { from: "regulatory", sourceId: "ref-8a5393e89b18ffc000c0", excerpt: "The WR label says they cannot be substituted for one another." },
      ],
    },
  },
  {
    slug: "afamelanotide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Two randomized trials studied pain-free sunlight exposure in adults with erythropoietic protoporphyria.",
      support: [
        { from: "claim", sourceId: "ref-94f4dccb7a6c5d1c9f6b", excerpt: "Both randomized trials found longer pain-free sunlight exposure with afamelanotide than with placebo." },
        { from: "regulatory", sourceId: "ref-aad23118508618acf12f", excerpt: "FDA approved Scenesse in 2019 as a subcutaneous implant to increase pain-free light" },
      ],
    },
    trial: {
      state: "reported",
      text: "Participants had more time in sunlight without pain than with placebo. The European trial also found fewer phototoxic reactions.",
      support: [
        { from: "claim", sourceId: "ref-94f4dccb7a6c5d1c9f6b", excerpt: "The European trial also found fewer phototoxic reactions." },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "Trials lasted 180 and 270 days. Reports of anaphylaxis after approval cannot establish how often it occurs.",
      support: [
        { from: "safety", sourceId: "ref-94f4dccb7a6c5d1c9f6b", excerpt: "The US and European randomized trials followed participants for 180 and 270 days, respectively." },
        { from: "safety", sourceId: "ref-aad23118508618acf12f", excerpt: "Spontaneous reports cannot establish how often these reactions occur." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "The label reports no human pregnancy or breastfeeding data. Rat studies cannot establish human fertility effects.",
      support: [
        { from: "safety", sourceId: "ref-aad23118508618acf12f", excerpt: "The label reports no human pregnancy data to assess risk and no data on milk transfer," },
      ],
    },
    interactions: {
      basis: "label",
      text: "The Scenesse label reports no drug interaction studies. The risks of combining the implant with other medicines remain unclear.",
      support: [
        { from: "safety", sourceId: "ref-aad23118508618acf12f", excerpt: "The label reports that researchers conducted no drug interaction studies with afamelanotide." },
      ],
    },
    context: {
      scope: "US",
      text: "The FDA indication excludes cosmetic tanning.",
      support: [
        { from: "regulatory", sourceId: "ref-aad23118508618acf12f", excerpt: "This indication does not cover cosmetic tanning." },
      ],
    },
  },
  {
    slug: "cagrilintide",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "A 26-week study tested cagrilintide alone. REDEFINE 1 also tested it with semaglutide over 68 weeks.",
      support: [
        { from: "claim", sourceId: "ref-841c854f8c41c77773ba", excerpt: "Produced 6.0% to 10.8% mean weight loss across doses vs 3.0% on placebo over 26 weeks," },
        { from: "claim", sourceId: "ref-2b653980b9a42b875bf3", excerpt: "Combined with semaglutide (CagriSema), produced 20.4% mean weight loss vs 3.0% on placebo" },
        { from: "safety", sourceId: "ref-7843fe9835aca9fdb2f8", excerpt: "REDEFINE 1 compared four groups at 68 weeks." },
      ],
    },
    trial: {
      state: "reported",
      text: "Mean weight loss with cagrilintide alone ranged from 6.0% to 10.8% versus 3.0% with placebo at 26 weeks, assuming continued treatment.",
      support: [
        { from: "claim", sourceId: "ref-841c854f8c41c77773ba", excerpt: "Produced 6.0% to 10.8% mean weight loss across doses vs 3.0% on placebo over 26 weeks," },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "The phase 2 study followed participants for six weeks off treatment. Its safety counts through week 32 cannot exclude later harm.",
      support: [
        { from: "safety", sourceId: "ref-8afc8df4be1985e2bd55", excerpt: "Through week 32, the numbers of participants with serious adverse events were 6 of 101" },
        { from: "safety", sourceId: "ref-841c854f8c41c77773ba", excerpt: "The study included six weeks of observation off treatment." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "The Glemway label says to stop at least two months before a planned pregnancy. Animals given cagrilintide alone had fetal abnormalities.",
      support: [
        { from: "safety", sourceId: "ref-c8b4594f4c496e61fa57", excerpt: "The Glemway label tells women to stop at least two months before a planned pregnancy." },
      ],
    },
    interactions: {
      basis: "label",
      text: "Neither Glemway nor cagrilintide alone had an apparent effect on stomach emptying at steady state. Effects on oral medicines when treatment starts cannot be ruled out.",
      support: [
        { from: "safety", sourceId: "ref-c8b4594f4c496e61fa57", excerpt: "Glemway had no apparent effect on stomach emptying at steady state" },
      ],
    },
    context: {
      scope: "US",
      text: "FDA approved cagrilintide only in combination with semaglutide, as Glemway.",
      support: [
        { from: "regulatory", sourceId: "ref-c8b4594f4c496e61fa57", excerpt: "FDA approved cagrilintide only in combination with semaglutide, as Glemway" },
      ],
    },
  },
  {
    slug: "aod-9604",
    searchCue: "Human safety study",
    reviewedWith: "2026-12-25",
    human: {
      basis: "intervention",
      text: "A 24-week oral trial randomized 502 adults with obesity. Across all groups, 18 people reported serious adverse events.",
      support: [
        { from: "safety", sourceId: "ref-b92281abeccd791a8d04", excerpt: "In a 24-week oral trial, researchers randomized 502 adults with obesity." },
      ],
    },
    trial: {
      state: "unverified",
      text: "The safety report cannot establish weight loss versus placebo in people. The weight-gain finding comes from rats.",
      support: [
        { from: "safety", sourceId: "ref-b92281abeccd791a8d04", excerpt: "Across all groups, including placebo, 18 participants reported at least one serious adverse event." },
        { from: "claim", sourceId: "ref-fe3cc06e01935f8d8fcb", excerpt: "Obese Zucker rats gained less weight and showed increased fat breakdown in adipose tissue over 19 days." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "FDA flagged serious events with uncertain causes. The oral trial cannot establish injection safety or rule out delayed harm.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA identified serious events with uncertain causality." },
        { from: "safety", sourceId: "ref-b92281abeccd791a8d04", excerpt: "The report does not resolve longer-term risks" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The 24-week report leaves sexual function, fertility, pregnancy and breastfeeding outcomes unresolved.",
      support: [
        { from: "safety", sourceId: "ref-b92281abeccd791a8d04", excerpt: "The report does not resolve longer-term risks or effects on sexual function, fertility," },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Glucose measurements at 24 weeks cannot establish whether AOD-9604 interacts with diabetes medicines.",
      support: [
        { from: "safety", sourceId: "ref-b92281abeccd791a8d04", excerpt: "At 24 weeks, changes in glucose before a glucose challenge did not differ significantly between groups." },
      ],
    },
    context: {
      scope: "US",
      text: "FDA has raised concerns about impurities in compounded products.",
      support: [
        { from: "regulatory", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA has raised concerns about impurities in compounded products." },
      ],
    },
  },
  {
    slug: "cjc-1295",
    reviewedWith: "2026-12-25",
    human: {
      basis: "intervention",
      text: "Two trials of CJC-1295 with DAC followed healthy adults for 28 and 49 days.",
      support: [
        { from: "claim", sourceId: "ref-f3d82da9d21d99858fb7", excerpt: "Raised GH 2–10× (for ≥6 days) and IGF-1 1.5–3× (for 9–11 days) after a single dose" },
        { from: "safety", sourceId: "ref-f3d82da9d21d99858fb7", excerpt: "The two trials of CJC-1295 with DAC lasted 28 and 49 days." },
      ],
    },
    trial: {
      state: "reported",
      text: "Growth hormone rose for at least six days and IGF-1 for nine to eleven days after one exposure.",
      support: [
        { from: "claim", sourceId: "ref-f3d82da9d21d99858fb7", excerpt: "Raised GH 2–10× (for ≥6 days) and IGF-1 1.5–3× (for 9–11 days) after a single dose" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "The short trials leave long-term glucose effects unclear. FDA separately reported serious events including increased heart rate.",
      support: [
        { from: "safety", sourceId: "ref-f3d82da9d21d99858fb7", excerpt: "They cannot establish combined safety or long-term effects on glucose regulation." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA separately identified serious events associated with CJC-1295, including increased" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "A review found no established improvement in sexual function in healthy men despite the hormone response.",
      support: [
        { from: "safety", sourceId: "ref-f6f3af892608d9793356", excerpt: "A review found no established improvement in sexual function, strength or recovery" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Neither trial included ipamorelin. The studies cannot establish the safety of combining the two peptides.",
      support: [
        { from: "safety", sourceId: "ref-f3d82da9d21d99858fb7", excerpt: "Neither trial included ipamorelin." },
      ],
    },
    context: {
      scope: "US",
      text: "CJC-1295 has no FDA-approved indication.",
      support: [
        { from: "regulatory", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "CJC-1295 has no FDA-approved indication." },
      ],
    },
  },
  {
    slug: "ipamorelin",
    reviewedWith: "2026-12-25",
    human: {
      basis: "intervention",
      text: "A postoperative trial enrolled 117 adults and included 114 in its safety analysis. A separate study measured hormone release.",
      support: [
        { from: "safety", sourceId: "ref-20d71182347f4fdf59c0", excerpt: "The trial enrolled 117 adults and included 114 in the safety analysis." },
        { from: "claim", sourceId: "ref-cbb70ee8a6952da5b347", excerpt: "Produced a single, dose-dependent GH pulse in healthy volunteers, with a terminal" },
      ],
    },
    trial: {
      state: "reported",
      text: "After bowel resection, patients who received ipamorelin did not tolerate a meal significantly sooner than those on placebo.",
      support: [
        { from: "claim", sourceId: "ref-20d71182347f4fdf59c0", excerpt: "Did not significantly shorten time to first tolerated meal versus placebo in a Phase 2" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "IV treatment lasted up to seven days. FDA cites a death during IV research, with no established causal link to ipamorelin.",
      support: [
        { from: "safety", sourceId: "ref-20d71182347f4fdf59c0", excerpt: "IV treatment lasted up to seven days or until discharge." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA cites serious events including death during IV research on gastric motility." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The volunteer study measured growth hormone. It leaves sexual function, fertility, pregnancy and milk transfer unresolved.",
      support: [
        { from: "safety", sourceId: "ref-cbb70ee8a6952da5b347", excerpt: "sexual function, fertility, pregnancy outcomes or transfer into milk." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Researchers tested ipamorelin alone in volunteers. That study cannot establish the effects of adding CJC-1295.",
      support: [
        { from: "safety", sourceId: "ref-cbb70ee8a6952da5b347", excerpt: "It cannot establish the effects of combining it with CJC-1295 or predict sexual function," },
      ],
    },
    context: {
      scope: "US",
      text: "FDA flags limited safety information for several injection routes.",
      support: [
        { from: "regulatory", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA flags limited safety information for several injection routes." },
      ],
    },
  },
  {
    slug: "sermorelin",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Children with growth hormone deficiency grew faster over 12 months. A separate six-week study followed 11 older men.",
      support: [
        { from: "claim", sourceId: "ref-20ebeef09fba7b4e068d", excerpt: "Increased height velocity over 12 months in prepubertal children with idiopathic GH" },
        { from: "safety", sourceId: "ref-2cdba23b0d57b7b352f3", excerpt: "Eleven men aged 64 to 76 received GHRH(1–29) for six weeks." },
        { from: "safety", sourceId: "ref-249ffe4145f2a2ea73fb", excerpt: "The review identifies the GHRH(1–29) study as sermorelin research." },
      ],
    },
    trial: {
      state: "unverified",
      text: "The adult study compared men before and after treatment. It found no significant change in body composition and lacked a control group.",
      support: [
        { from: "safety", sourceId: "ref-2cdba23b0d57b7b352f3", excerpt: "Nighttime GH rose, while IGF-1 and body composition showed no significant change." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "The pediatric review describes injection-site pain and flushing. Six weeks of adult observation cannot rule out delayed harm.",
      support: [
        { from: "safety", sourceId: "ref-20ebeef09fba7b4e068d", excerpt: "The pediatric review identified injection-site pain and temporary facial flushing as" },
        { from: "safety", sourceId: "ref-2cdba23b0d57b7b352f3", excerpt: "Eleven men aged 64 to 76 received GHRH(1–29) for six weeks." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Pediatric growth measurements cannot establish effects on adult sexual function, fertility, pregnancy or breastfeeding.",
      support: [
        { from: "safety", sourceId: "ref-20ebeef09fba7b4e068d", excerpt: "Growth measurements cannot establish adult sexual benefit, fertility, pregnancy safety" },
      ],
    },
    interactions: {
      basis: "observed",
      text: "In six volunteers, dexamethasone increased or suppressed the hormone response depending on the regimen.",
      support: [
        { from: "safety", sourceId: "ref-3918ce0f56cdac1668e8", excerpt: "In six volunteers, one dexamethasone regimen increased the GH response to GHRH(1–29)" },
      ],
    },
    context: {
      scope: "US",
      text: "FDA withdrew both Geref approvals in 2009. FDA later ruled out safety and effectiveness as reasons for withdrawal from sale.",
      support: [
        { from: "regulatory", sourceId: "ref-85fb596afb21f791826d", excerpt: "In 2013 FDA determined that safety and effectiveness were not the reasons for withdrawal from sale." },
      ],
    },
  },
  {
    slug: "ghrp-2",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Researchers studied growth hormone release in children and compared tests for growth hormone deficiency in adults.",
      support: [
        { from: "claim", sourceId: "ref-bd5e6f79ce491be71be5", excerpt: "Produced GH responses in children equal to GHRH and synergistic with it; intranasal doses" },
        { from: "claim", sourceId: "ref-bb655751439d2f7e24db", excerpt: "As a stimulation test, produced higher peak GH than the insulin tolerance test with high" },
      ],
    },
    trial: {
      state: "unverified",
      text: "Growth hormone peaked higher with GHRP-2 than with the insulin tolerance test. The comparison cannot establish a treatment benefit.",
      support: [
        { from: "claim", sourceId: "ref-bb655751439d2f7e24db", excerpt: "As a stimulation test, produced higher peak GH than the insulin tolerance test with high" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "Six children continued for 18 to 24 months. FDA separately reports serious events in critically ill patients. Causation remains unclear.",
      support: [
        { from: "safety", sourceId: "ref-1968e160873007e969a4", excerpt: "Fifteen children participated for six months and six continued for 18 to 24 months." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA lists reports of infection, pancreatitis, increased insulin requirements and deaths" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Growth and hormone measurements cannot establish effects on puberty, adult sexual function or fertility.",
      support: [
        { from: "safety", sourceId: "ref-1968e160873007e969a4", excerpt: "Growth accelerated, but height and GH measurements cannot establish effects on puberty," },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "FDA reports include increased insulin requirements. Those reports alone cannot establish a drug interaction.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA lists reports of infection, pancreatitis, increased insulin requirements and deaths" },
      ],
    },
    context: {
      scope: "US",
      text: "GHRP-2 has no FDA approval. Its use in Japan is diagnostic.",
      support: [
        { from: "regulatory", sourceId: "ref-bb655751439d2f7e24db", excerpt: "none in any form from the FDA or EMA." },
      ],
    },
  },
  {
    slug: "ghrp-6",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Two trials gave GHRP-6 with EGF after stroke. Smaller studies measured sleep in healthy men and hormone responses in children.",
      support: [
        { from: "claim", sourceId: "ref-3f6fcbc016ac5309f5de", excerpt: "In a phase 3 stroke trial of 188 people" },
        { from: "claim", sourceId: "ref-8797347294c6e1c219f2", excerpt: "In an open-label phase 1/2 trial of 36 people with stroke" },
        { from: "claim", sourceId: "ref-3abecc41751c22a1afde", excerpt: "Raised overnight GH, ACTH and cortisol and increased stage 2 sleep in healthy men (placebo-controlled)." },
        { from: "safety", sourceId: "ref-c0d20aaaf38d403cf5c8", excerpt: "Of 13 children of short stature, seven took part in a comparison of oral GHRP-6 with IV" },
      ],
    },
    trial: {
      state: "reported",
      text: "In a phase 3 stroke trial, GHRP-6 with EGF did not improve disability or survival over standard care.",
      support: [
        { from: "claim", sourceId: "ref-3f6fcbc016ac5309f5de", excerpt: "did not differ from standard care in disability, daily function or survival" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Overnight hormone changes leave lasting adrenal effects unclear. FDA also flags reduced insulin sensitivity as a potential risk.",
      support: [
        { from: "safety", sourceId: "ref-3abecc41751c22a1afde", excerpt: "The experiment cannot quantify lasting changes in adrenal function." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA flags reduced insulin sensitivity and higher blood glucose as potential risks." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The hormone tests give no measure of sexual desire or fertility and no data on pregnancy or breastfeeding.",
      support: [
        { from: "safety", sourceId: "ref-c0d20aaaf38d403cf5c8", excerpt: "Hormone responses do not measure sexual desire or fertility and provide no pregnancy or lactation data." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "FDA flags possible increases in blood glucose. The review cannot establish an interaction with diabetes medicines.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "The review does not quantify the risk or establish an interaction with diabetes medicines." },
      ],
    },
  },
  {
    slug: "hexarelin",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "One study measured cardiac output during bypass surgery. Another tracked growth hormone over one day in healthy men.",
      support: [
        { from: "claim", sourceId: "ref-067e092f25d98c1954fd", excerpt: "During coronary bypass surgery, cardiac output and left ventricular ejection fraction" },
        { from: "claim", sourceId: "ref-8a4dc08de206fdf53b42", excerpt: "Two or three daily injections raised 24-hour GH secretion in healthy men without changing" },
      ],
    },
    trial: {
      state: "reported",
      text: "Cardiac output rose for up to 90 minutes during surgery. Heart rate was similar to placebo.",
      support: [
        { from: "claim", sourceId: "ref-067e092f25d98c1954fd", excerpt: "During coronary bypass surgery, cardiac output and left ventricular ejection fraction" },
        { from: "safety", sourceId: "ref-067e092f25d98c1954fd", excerpt: "Heart rate was similar to placebo." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Blood pressure rose under anesthesia. The short observation period cannot establish the risk of abnormal heart rhythms.",
      support: [
        { from: "claim", sourceId: "ref-067e092f25d98c1954fd", excerpt: "During coronary bypass surgery, cardiac output and left ventricular ejection fraction" },
        { from: "safety", sourceId: "ref-067e092f25d98c1954fd", excerpt: "Mean arterial pressure increased under anesthesia." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "One day of hormone measurements in six men cannot establish effects on libido, erections, fertility, pregnancy or milk transfer.",
      support: [
        { from: "safety", sourceId: "ref-8a4dc08de206fdf53b42", excerpt: "The one-day study cannot establish tolerance, changes in libido or erections, fertility," },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "The bypass study compared several treatments. It cannot establish how hexarelin interacts with cardiovascular medicines.",
      support: [
        { from: "safety", sourceId: "ref-067e092f25d98c1954fd", excerpt: "The study cannot settle arrhythmia risk or interactions with cardiovascular medicines." },
      ],
    },
  },
  {
    slug: "bpc-157",
    reviewedWith: "2026-12-26",
    human: {
      basis: "mixed",
      text: "A review found two small reports on knee or bladder symptoms and a two-person IV safety study.",
      support: [
        { from: "safety", sourceId: "ref-6fe110a97fb9c1cee41c", excerpt: "The review included retrospective reports on knee injections (16 people) and bladder" },
      ],
    },
    trial: {
      state: "registered",
      registryId: "NCT07437547",
      recruitment: "recruiting",
      text: "At editorial review, the placebo-controlled hamstring injury trial was recruiting. The registry had no posted results.",
      support: [
        { from: "regulatory", sourceId: "ref-eb96d56fd18612e5b233", excerpt: "A placebo-controlled hamstring injury trial is recruiting and has no posted results." },
        { from: "claim", sourceId: "ref-eb96d56fd18612e5b233", excerpt: "The registered Phase 2 hamstring trial has no posted results." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Short-term monitoring of two volunteers cannot exclude delayed harm. FDA flags possible immune reactions to compounded products.",
      support: [
        { from: "safety", sourceId: "ref-82d01b2494c8667adee9", excerpt: "Blood tests and vital signs over a short interval cannot exclude uncommon or delayed harm." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA flags possible immune reactions and uncertainty about peptide impurities in compounded BPC-157." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Bladder symptom scores do not measure sexual function. The studies leave fertility, pregnancy and breastfeeding outcomes unclear.",
      support: [
        { from: "safety", sourceId: "ref-6fe110a97fb9c1cee41c", excerpt: "Bladder symptoms do not measure sexual function." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Four people in the knee study also received thymosin β4. Without an untreated group, the study cannot estimate interaction rates.",
      support: [
        { from: "safety", sourceId: "ref-86992107b9d4965f6f0f", excerpt: "Twelve received BPC-157 alone and four also received thymosin β4." },
      ],
    },
  },
  {
    slug: "tb-500",
    reviewedWith: "2026-12-25",
    human: {
      basis: "unresolved",
      text: "FDA found no human exposure data for products containing this fragment in its compounding review.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "Its review identifies no human exposure data for products containing the fragment." },
      ],
    },
    trial: {
      state: "registered",
      registryId: "NCT07487363",
      recruitment: "recruiting",
      text: "At editorial review, the cardiovascular trial was recruiting with no posted results. Its outcomes do not measure tendon or muscle repair.",
      support: [
        { from: "claim", sourceId: "ref-467801a98e18399b0aec", excerpt: "Its endpoints do not measure tendon or muscle repair." },
        { from: "safety", sourceId: "ref-467801a98e18399b0aec", excerpt: "With no results posted, the record cannot establish interactions, reproductive effects" },
      ],
    },
    longTerm: {
      basis: "protocol",
      text: "The trial tracks adverse events over 12 weeks. That window leaves later risks unresolved.",
      support: [
        { from: "safety", sourceId: "ref-467801a98e18399b0aec", excerpt: "The cardiovascular trial tracks adverse events over 12 weeks on stable background therapy." },
      ],
    },
    reproduction: {
      basis: "protocol",
      text: "The trial excludes pregnancy and breastfeeding. Those exclusions cannot establish reproductive risk.",
      support: [
        { from: "safety", sourceId: "ref-467801a98e18399b0aec", excerpt: "It excludes pregnancy and breastfeeding." },
      ],
    },
    interactions: {
      basis: "protocol",
      text: "Participants continue stable background therapy. Without results, the protocol cannot establish drug interactions.",
      support: [
        { from: "safety", sourceId: "ref-467801a98e18399b0aec", excerpt: "The cardiovascular trial tracks adverse events over 12 weeks on stable background therapy." },
      ],
    },
    context: {
      scope: "US",
      text: "FDA reviews this fragment separately from full-length thymosin β4.",
      support: [
        { from: "regulatory", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA discusses the LKKTETQ fragment separately from full-length thymosin β4 in its review" },
      ],
    },
  },
  {
    slug: "ghk-cu",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Thirteen people finished a skin study after laser resurfacing. In older trials, a cream did not beat placebo on leg ulcers, while a gel improved closure of diabetic foot ulcers.",
      support: [
        { from: "safety", sourceId: "ref-3832076dde214849fb08", excerpt: "Thirteen participants completed the post-laser study." },
        { from: "claim", sourceId: "ref-d8c9c0ca0e83a66047bc", excerpt: "In 86 people with venous leg ulcers, a tripeptide copper cream did not shrink ulcers" },
        { from: "claim", sourceId: "ref-57dea7ac7fc1a2f3e212", excerpt: "median ulcer closure was 98.5% with a GHK-Cu gel versus 60.8% with the gel alone." },
      ],
    },
    trial: {
      state: "reported",
      text: "Participants reported higher satisfaction after laser treatment. Objective wrinkle and skin quality scores showed no significant advantage.",
      support: [
        { from: "claim", sourceId: "ref-3832076dde214849fb08", excerpt: "After laser resurfacing, the randomized study found higher patient satisfaction" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Twelve weeks of topical observations leave long-term safety unclear. FDA flags possible immune reactions to injectable GHK-Cu.",
      support: [
        { from: "safety", sourceId: "ref-3832076dde214849fb08", excerpt: "Twelve weeks of skin assessments cannot establish long-term safety." },
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA identifies limited human data for injectable GHK-Cu and a potential for immune" },
      ],
    },
    reproduction: {
      basis: "protocol",
      text: "A registered wound trial requires pregnancy testing and contraception for people who could become pregnant. Fetal risk remains uncertain.",
      support: [
        { from: "safety", sourceId: "ref-5d1762ddde6f5372530b", excerpt: "A separate wound study requires pregnancy testing and contraception for participants who" },
      ],
    },
    interactions: {
      basis: "protocol",
      text: "The trial restricts other topical products at the wound site. That restriction cannot establish an interaction.",
      support: [
        { from: "safety", sourceId: "ref-5d1762ddde6f5372530b", excerpt: "It restricts other topical products at the wound site." },
      ],
    },
  },
  {
    slug: "kpv",
    reviewedWith: "2026-12-25",
    human: {
      basis: "preclinical",
      text: "Researchers studied inflammation in mice and cultured cells. FDA found no human exposure data for KPV drug products in its review.",
      support: [
        { from: "claim", sourceId: "ref-3f1d03e8d091f1efe103", excerpt: "In cultured cells, KPV reduced activation of NF-κB, a regulator of inflammation." },
        { from: "regulatory", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA’s compounding review identified no human exposure data for drug products containing" },
      ],
    },
    trial: {
      state: "unverified",
      text: "The catalog review found no colitis trial of KPV itself. A human ulcerative colitis trial tested a different peptide, K(D)PT.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "A December 21, 2026 search of PubMed records and ClinicalTrials.gov found no clinical" },
        { from: "safety", sourceId: "ref-5d1823128895f7f94e56", excerpt: "A randomized trial in people with ulcerative colitis tested a different tripeptide, K(D)PT." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Mouse colitis studies cannot estimate long-term digestive risks or adverse event rates in people.",
      support: [
        { from: "safety", sourceId: "ref-3f1d03e8d091f1efe103", excerpt: "The mouse studies cannot estimate adverse-event rates or long-term gastrointestinal safety in people." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Effects of the parent hormone cannot predict changes in sexual desire with KPV. Human fertility and pregnancy outcomes remain unclear.",
      support: [
        { from: "safety", sourceId: "ref-243f0d4a88938c7e4148", excerpt: "The parent hormone’s effects cannot predict changes in pigmentation or sexual desire with KPV." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "KPV entered cultured cells through the PepT1 transporter. That finding alone cannot establish a drug interaction in people.",
      support: [
        { from: "safety", sourceId: "ref-3f1d03e8d091f1efe103", excerpt: "PepT1 uptake in cultured cells does not establish a drug interaction in patients." },
      ],
    },
  },
  {
    slug: "epithalon",
    reviewedWith: "2026-12-25",
    human: {
      basis: "intervention",
      text: "A study of synthetic Epitalon reported improvements in people with retinitis pigmentosa. It did not test lifespan.",
      support: [
        { from: "claim", sourceId: "ref-e4ff3af6e6f12f47c7c1", excerpt: "A study of retinitis pigmentosa reported improvement in patients treated with synthetic Epitalon." },
        { from: "claim", sourceId: "ref-ca3ada6fd2753f41b844", excerpt: "A review distinguished synthetic Epitalon from Epithalamin and found insufficient evidence" },
      ],
    },
    trial: {
      state: "unverified",
      text: "The retinal study abstract leaves treatment assignment and the definition of improvement unclear. Human longevity benefits remain unproven.",
      support: [
        { from: "claim", sourceId: "ref-e4ff3af6e6f12f47c7c1", excerpt: "The abstract does not specify how researchers assigned treatment or defined improvement." },
        { from: "claim", sourceId: "ref-ca3ada6fd2753f41b844", excerpt: "A review distinguished synthetic Epitalon from Epithalamin and found insufficient evidence" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "A 15-year study followed people given Epithalamin, a different preparation. It cannot quantify cancer risk with synthetic Epithalon.",
      support: [
        { from: "safety", sourceId: "ref-14ba4629a44a2fa473c2", excerpt: "A 15-year follow-up report compared 39 heart patients who received Epithalamin" },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Research on mouse eggs and pregnant rabbits cannot establish effects on human fertility, fetal exposure or transfer into milk.",
      support: [
        { from: "safety", sourceId: "ref-6c968fc559372aac5459", excerpt: "Researchers studied mouse egg cells in culture after ovulation." },
        { from: "safety", sourceId: "ref-893157545d740d2a1995", excerpt: "In pregnant rabbits, researchers detected a fluorescently labeled form of Epithalon in fetal organs." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Studies of Epithalamin and Thymalin cannot establish how synthetic Epithalon interacts with other medicines.",
      support: [
        { from: "safety", sourceId: "ref-7cffd684c988fa2feb3c", excerpt: "These groups cannot establish how synthetic Epithalon interacts with medicines or other peptides." },
      ],
    },
  },
  {
    slug: "selank",
    searchCue: "Active comparator",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Researchers compared Selank with medazepam in 62 patients with anxiety symptoms.",
      support: [
        { from: "claim", sourceId: "ref-9b8ba803f337468ba656", excerpt: "A study of 62 patients reported similar anxiety relief with Selank and medazepam." },
      ],
    },
    trial: {
      state: "unverified",
      text: "The study reported similar anxiety relief with both medicines. The comparison cannot establish a benefit over placebo.",
      support: [
        { from: "claim", sourceId: "ref-9b8ba803f337468ba656", excerpt: "A study of 62 patients reported similar anxiety relief with Selank and medazepam." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "The abstract gives no follow-up after stopping to check for withdrawal or dependence.",
      support: [
        { from: "safety", sourceId: "ref-9b8ba803f337468ba656", excerpt: "The abstract does not describe a dedicated sedation assessment or follow-up after stopping" },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Russian nasal drop instructions list pregnancy and breastfeeding as contraindications because studies are lacking.",
      support: [
        { from: "safety", sourceId: "ref-1b3e5673566769b1ce1f", excerpt: "They contraindicate use during pregnancy and breastfeeding because safety and efficacy" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Researchers tested Selank with diazepam in rats. The study cannot predict the risk of combining them in people.",
      support: [
        { from: "safety", sourceId: "ref-4f4bfb300f0996b8499e", excerpt: "Researchers tested Selank with diazepam in rats under stress." },
      ],
    },
  },
  {
    slug: "semax",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "A rehabilitation study followed 110 people after ischemic stroke. Researchers measured blood BDNF levels and daily function.",
      support: [
        { from: "claim", sourceId: "ref-3d5fadc1aa8440b6562d", excerpt: "In a study of 110 people after ischemic stroke, higher plasma BDNF correlated with better" },
        { from: "safety", sourceId: "ref-3d5fadc1aa8440b6562d", excerpt: "Researchers measured BDNF, motor performance and daily function on the Barthel Index." },
      ],
    },
    trial: {
      state: "unverified",
      text: "Higher BDNF levels correlated with better daily function. Rehabilitation timing influenced the link, so causation remains uncertain.",
      support: [
        { from: "claim", sourceId: "ref-3d5fadc1aa8440b6562d", excerpt: "In a study of 110 people after ischemic stroke, higher plasma BDNF correlated with better" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "The abstract reports when rehabilitation began. It gives no follow-up duration after treatment to assess delayed harm.",
      support: [
        { from: "safety", sourceId: "ref-3d5fadc1aa8440b6562d", excerpt: "The abstract gives no follow-up duration after treatment." },
      ],
    },
    reproduction: {
      basis: "label",
      text: "Russian instructions for Semax 1% list pregnancy and breastfeeding as contraindications. Clinical studies in these groups are lacking.",
      support: [
        { from: "safety", sourceId: "ref-2f523201c7914a9eb8c3", excerpt: "The instructions list pregnancy, breastfeeding, age under 18, hypersensitivity, acute" },
      ],
    },
    interactions: {
      basis: "label",
      text: "Russian instructions discourage combining Semax with nasal medicines that constrict blood vessels.",
      support: [
        { from: "safety", sourceId: "ref-2f523201c7914a9eb8c3", excerpt: "The instructions discourage combining Semax with nasal medicines that constrict local blood vessels." },
      ],
    },
  },
  {
    slug: "thymosin-alpha-1",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "The phase 3 TESTS trial studied adults with sepsis. Separate studies examined chronic viral hepatitis.",
      support: [
        { from: "claim", sourceId: "ref-10aab6dc879ef4f8c37a", excerpt: "In the phase 3 TESTS trial, 127 of 542 adults with sepsis (23.4%) died within 28 days" },
        { from: "claim", sourceId: "ref-84c575bbb278f537d623", excerpt: "Researchers studied thymosin alpha-1 alone and with interferon in chronic viral hepatitis." },
      ],
    },
    trial: {
      state: "reported",
      text: "In TESTS, 28-day mortality was 23.4% with thymosin alpha-1 and 24.1% with placebo. The corrected analysis found no clear survival benefit.",
      support: [
        { from: "claim", sourceId: "ref-10aab6dc879ef4f8c37a", excerpt: "The corrected hazard ratio was 0.97 (95% CI 0.76 to 1.24)." },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "Serious adverse event rates did not differ significantly in TESTS. Short treatment in intensive care leaves later risks uncertain.",
      support: [
        { from: "safety", sourceId: "ref-10aab6dc879ef4f8c37a", excerpt: "These data concern short treatment in intensive care and cannot establish long-term safety." },
      ],
    },
    reproduction: {
      basis: "protocol",
      text: "TESTS excluded pregnant and breastfeeding patients. It cannot establish safety during pregnancy or breastfeeding.",
      support: [
        { from: "safety", sourceId: "ref-10aab6dc879ef4f8c37a", excerpt: "TESTS excluded pregnant or breastfeeding patients, transplant recipients and people taking" },
      ],
    },
    interactions: {
      basis: "protocol",
      text: "TESTS excluded transplant recipients and people taking certain immunosuppressants. Interactions with those drugs remain unclear.",
      support: [
        { from: "safety", sourceId: "ref-10aab6dc879ef4f8c37a", excerpt: "transplant recipients and people taking certain immunosuppressive treatments." },
      ],
    },
    context: {
      scope: "US",
      text: "Thymosin alpha-1 has no FDA-approved indication.",
      support: [
        { from: "regulatory", sourceId: "ref-84c575bbb278f537d623", excerpt: "It has no FDA-approved indication in the US." },
      ],
    },
    notices: [
      {
        kind: "correction",
        affected: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/",
        text: "The BMJ corrected the TESTS survival analysis after updating follow-up for nine participants.",
        support: [
          { from: "safety", sourceId: "ref-598c2f5ef88bd81b7836", excerpt: "The BMJ corrected the survival analyses to include updated follow-up for nine participants." },
        ],
      },
    ],
  },
  {
    slug: "melanotan-ii",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Two crossover studies measured erections in ten men each with erectile dysfunction. One also asked about sexual desire.",
      support: [
        { from: "claim", sourceId: "ref-31f140a2af2ac400beea", excerpt: "In ten men with erectile dysfunction, participants reported erections after 12 of 19" },
        { from: "safety", sourceId: "ref-31f140a2af2ac400beea", excerpt: "four of 19 active injections in the crossover study." },
        { from: "claim", sourceId: "ref-b5042cd334ec848cc737", excerpt: "eight had erections after melanotan II." },
      ],
    },
    trial: {
      state: "reported",
      text: "Men reported erections after 12 of 19 active injections and 1 of 21 placebo injections. In a separate study, eight of ten men had them.",
      support: [
        { from: "claim", sourceId: "ref-31f140a2af2ac400beea", excerpt: "In ten men with erectile dysfunction, participants reported erections after 12 of 19" },
        { from: "claim", sourceId: "ref-b5042cd334ec848cc737", excerpt: "eight had erections after melanotan II." },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "A melanoma case involved both melanotan II and sunbed use. It cannot establish the cause or estimate skin cancer risk.",
      support: [
        { from: "safety", sourceId: "ref-ca27a2917769b7c2fc7f", excerpt: "Doctors diagnosed melanoma in a woman who used melanotan II and sunbeds." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "A case report describes priapism after an overdose. A prolonged, painful erection is a medical emergency. Fertility effects remain unclear.",
      support: [
        { from: "safety", sourceId: "ref-d1179101dbef973c91b7", excerpt: "A case report describes priapism after a melanotan II overdose." },
        { from: "safety", sourceId: "ref-31f140a2af2ac400beea", excerpt: "Short-term responses cannot establish safety with erectile dysfunction medicines" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "The short crossover study cannot establish the safety of combining melanotan II with erectile dysfunction medicines.",
      support: [
        { from: "safety", sourceId: "ref-31f140a2af2ac400beea", excerpt: "Short-term responses cannot establish safety with erectile dysfunction medicines" },
      ],
    },
  },
  {
    slug: "ll-37",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Researchers studied topical LL-37 alongside compression for venous leg ulcers. A separate study tested cream on diabetic foot ulcers.",
      support: [
        { from: "claim", sourceId: "ref-ec141401c6d6a852341c", excerpt: "Did not improve healing of hard-to-heal venous leg ulcers versus placebo in the full" },
        { from: "safety", sourceId: "ref-ec141401c6d6a852341c", excerpt: "Investigators reported that patients tolerated topical LL-37 at both strengths studied" },
        { from: "claim", sourceId: "ref-150873addd7fc2a8a4ce", excerpt: "Increased granulation tissue in mildly infected diabetic foot ulcers versus placebo cream" },
      ],
    },
    trial: {
      state: "reported",
      text: "The venous ulcer trial found no overall healing advantage over placebo. A later subgroup analysis suggested benefit in large wounds.",
      support: [
        { from: "claim", sourceId: "ref-ec141401c6d6a852341c", excerpt: "Did not improve healing of hard-to-heal venous leg ulcers versus placebo in the full" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Patients tolerated topical treatment in the venous ulcer trial. That finding leaves long-term and systemic risks uncertain.",
      support: [
        { from: "safety", sourceId: "ref-ec141401c6d6a852341c", excerpt: "This finding cannot establish long-term safety or predict effects after systemic exposure." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "Laboratory effects on sperm cannot establish infertility or contraceptive efficacy in people.",
      support: [
        { from: "safety", sourceId: "ref-305c7f6328e43c03a51c", excerpt: "These experiments cannot establish infertility, contraceptive efficacy or clinical drug" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Researchers tested LL-37 with nonoxynol-9 in the laboratory. The experiment cannot establish a clinical drug interaction.",
      support: [
        { from: "safety", sourceId: "ref-305c7f6328e43c03a51c", excerpt: "Researchers observed effects on sperm in laboratory tests of LL-37 alone and with nonoxynol-9." },
      ],
    },
  },
  {
    slug: "thymosin-beta-4",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Researchers studied eye drops in people with dry eye and IV exposure in volunteers. TB-500 is a fragment of the full peptide.",
      support: [
        { from: "claim", sourceId: "ref-4833464ad0413efcbdec", excerpt: "Missed both primary endpoints (discomfort, inferior corneal staining) but improved several" },
        { from: "safety", sourceId: "ref-0d94e4f4e090a30b166a", excerpt: "A placebo-controlled study in 40 healthy volunteers examined single IV exposure followed" },
        { from: "safety", sourceId: "ref-467801a98e18399b0aec", excerpt: "The registered cardiovascular study of TB-500 concerns a seven-residue fragment and has" },
      ],
    },
    trial: {
      state: "reported",
      text: "The 72-person dry-eye trial missed both primary endpoints. Some secondary measures improved.",
      support: [
        { from: "claim", sourceId: "ref-4833464ad0413efcbdec", excerpt: "Missed both primary endpoints (discomfort, inferior corneal staining) but improved several" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "In 40 volunteers, researchers reported no serious events during short-term IV research. The study cannot rule out rare or delayed harm.",
      support: [
        { from: "safety", sourceId: "ref-0d94e4f4e090a30b166a", excerpt: "Researchers reported mild or moderate events and no serious adverse events." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The IV study leaves sexual function, fertility, pregnancy and breastfeeding outcomes unresolved.",
      support: [
        { from: "safety", sourceId: "ref-0d94e4f4e090a30b166a", excerpt: "or establish effects on sexual function, fertility, pregnancy or breastfeeding." },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "The 28-day eye drop study cannot establish how thymosin β4 interacts with other medicines.",
      support: [
        { from: "safety", sourceId: "ref-4833464ad0413efcbdec", excerpt: "Researchers reported no adverse events in a 28-day study of eye drops in 72 participants." },
      ],
    },
  },
  {
    slug: "ss-31",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Trials enrolled people with Barth syndrome, mitochondrial myopathy, dry macular degeneration and heart failure.",
      support: [
        { from: "claim", sourceId: "ref-f371199eb3d7e58f041f", excerpt: "In a randomized crossover trial of 12 people with Barth syndrome" },
        { from: "claim", sourceId: "ref-0d5f95aab6c3d5369134", excerpt: "The phase 3 MMPOWER-3 trial in 218 people" },
        { from: "claim", sourceId: "ref-8c08b55cf10d8376343d", excerpt: "In 176 people with dry macular degeneration" },
        { from: "claim", sourceId: "ref-9ac690a6455f2fcdd324", excerpt: "In 71 people with heart failure" },
      ],
    },
    trial: {
      state: "reported",
      text: "In 218 people with mitochondrial myopathy, walking distance and fatigue did not improve significantly over placebo at 24 weeks.",
      support: [
        { from: "claim", sourceId: "ref-0d5f95aab6c3d5369134", excerpt: "walking distance and fatigue did not differ significantly from placebo" },
      ],
    },
    longTerm: {
      basis: "label",
      text: "Ten people entered the Barth syndrome extension. Eight reached week 168. Uncommon harms remain uncertain.",
      support: [
        { from: "safety", sourceId: "ref-8c4d7360f96b375d4d1d", excerpt: "Ten people entered the open-label extension in Barth syndrome" },
      ],
    },
    reproduction: {
      basis: "label",
      text: "The label has no pregnancy or breastfeeding data. Animal studies found no adverse developmental effects.",
      support: [
        { from: "safety", sourceId: "ref-8c4d7360f96b375d4d1d", excerpt: "The label has no data on use in pregnancy or breastfeeding" },
      ],
    },
    interactions: {
      basis: "label",
      text: "Short studies found no meaningful effect on aspirin or clopidogrel. Drug exposure rises as kidney function falls.",
      support: [
        { from: "safety", sourceId: "ref-8c4d7360f96b375d4d1d", excerpt: "Short interaction studies found no meaningful effect on aspirin or clopidogrel." },
      ],
    },
    context: {
      scope: "US",
      text: "The accelerated approval covers Barth syndrome only. Continued approval may depend on a confirmatory trial.",
      support: [
        { from: "regulatory", sourceId: "ref-8c4d7360f96b375d4d1d", excerpt: "The label says continued approval may depend on a confirmatory trial." },
      ],
    },
  },
  {
    slug: "humanin",
    reviewedWith: "2026-12-26",
    human: {
      basis: "observational",
      text: "Researchers measured natural humanin in people. No study cited here gave them the peptide.",
      support: [
        { from: "claim", sourceId: "ref-cf667e7ff981259c0346", excerpt: "Participants did not receive humanin." },
        { from: "claim", sourceId: "ref-aa2bc98965c6c320eb59", excerpt: "The study was observational." },
      ],
    },
    trial: {
      state: "unverified",
      text: "Our review found no registered trial of humanin as a treatment. Results in animals cannot establish a benefit in people.",
      support: [
        { from: "regulatory", sourceId: "ref-2532bd519972fc067de2", excerpt: "found no trial testing humanin as a treatment" },
        { from: "claim", sourceId: "ref-eddf5af7fb2cb9a0c3eb", excerpt: "improved insulin sensitivity in rodents" },
      ],
    },
    longTerm: {
      basis: "unresolved",
      text: "Humanin sped up tumor growth in mice with breast cancer. Long-term risks in people are unknown.",
      support: [
        { from: "safety", sourceId: "ref-bb82fbe98b302f62be6a", excerpt: "Cancer risk in people is unknown." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The cited experiments did not test pregnancy, breastfeeding or human fertility.",
      support: [
        { from: "safety", sourceId: "ref-cd329eb68ceea9ca2c30", excerpt: "did not test pregnancy, breastfeeding or human fertility" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "An analog lowered blood glucose in rats. Combined use with glucose-lowering medicines is untested.",
      support: [
        { from: "safety", sourceId: "ref-eddf5af7fb2cb9a0c3eb", excerpt: "A humanin analog lowered blood glucose in diabetic rats." },
      ],
    },
  },
  {
    slug: "dsip",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Small placebo-controlled studies gave DSIP to people with chronic insomnia. All date from 1987 to 1992.",
      support: [
        { from: "claim", sourceId: "ref-425361efbf838585b35b", excerpt: "In a double-blind trial of 16 people with chronic insomnia" },
        { from: "claim", sourceId: "ref-497ff6b5b6422c4797d1", excerpt: "In a crossover study of people with insomnia" },
        { from: "claim", sourceId: "ref-8fe2982b95c6ab464c59", excerpt: "In a placebo-controlled study of 14 people" },
      ],
    },
    trial: {
      state: "reported",
      text: "In 16 people with insomnia, some sleep measures improved slightly. Subjective sleep quality did not change.",
      support: [
        { from: "claim", sourceId: "ref-425361efbf838585b35b", excerpt: "Subjective sleep quality did not change." },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "The 16-person trial gave DSIP on three days. Long-term safety is unknown.",
      support: [
        { from: "safety", sourceId: "ref-425361efbf838585b35b", excerpt: "It cannot establish long-term safety." },
      ],
    },
    reproduction: {
      basis: "unresolved",
      text: "The cited insomnia study does not address pregnancy, breastfeeding or fertility.",
      support: [
        { from: "safety", sourceId: "ref-8fe2982b95c6ab464c59", excerpt: "does not address pregnancy, breastfeeding or fertility" },
      ],
    },
    interactions: {
      basis: "unresolved",
      text: "Investigators proposed an effect on opiate receptors. Interactions with opioids, alcohol or sedatives are unresolved.",
      support: [
        { from: "safety", sourceId: "ref-382abc3ed3c1594a6ddd", excerpt: "Investigators proposed that DSIP acts on opiate receptors" },
      ],
    },
  },
  {
    slug: "kisspeptin",
    reviewedWith: "2026-12-26",
    human: {
      basis: "intervention",
      text: "Small trials enrolled women having IVF, women with absent periods and adults with low sexual desire.",
      support: [
        { from: "claim", sourceId: "ref-eec55c86efa6ea227a83", excerpt: "In a phase 2 trial of 62 women having IVF" },
        { from: "claim", sourceId: "ref-f1b25eaa6616be93d035", excerpt: "In women with absent periods, LH rose" },
        { from: "claim", sourceId: "ref-02850090a0e8624fc025", excerpt: "32 women with low sexual desire" },
        { from: "claim", sourceId: "ref-e9834057e6660da3b740", excerpt: "32 men with low sexual desire" },
      ],
    },
    trial: {
      state: "reported",
      text: "In IVF, 71% reached the target egg yield with a second injection and 45% without it. No established trigger was compared.",
      support: [
        { from: "claim", sourceId: "ref-eec55c86efa6ea227a83", excerpt: "71% reached the target egg yield" },
      ],
    },
    longTerm: {
      basis: "observed",
      text: "The longest treatment study cited here lasted eight weeks. Longer-term risks remain unknown.",
      support: [
        { from: "safety", sourceId: "ref-f61b09e4d49c3b128c72", excerpt: "The longest treatment study cited here lasted eight weeks" },
      ],
    },
    reproduction: {
      basis: "protocol",
      text: "A current trial excludes pregnancy, breastfeeding and trying to conceive.",
      support: [
        { from: "safety", sourceId: "ref-c0f1413bfb65d7d29270", excerpt: "A current trial excludes women who are pregnant" },
      ],
    },
    interactions: {
      basis: "protocol",
      text: "The trial requires a pause in medicines that affect reproductive hormones. Interactions remain unresolved.",
      support: [
        { from: "safety", sourceId: "ref-c0f1413bfb65d7d29270", excerpt: "The same trial requires participants to stop medicines" },
      ],
    },
  },
];
