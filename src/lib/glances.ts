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
    reviewedWith: "2026-12-20",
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
    reviewedWith: "2026-12-20",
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
    reviewedWith: "2026-12-20",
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
    reviewedWith: "2026-12-21",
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
    reviewedWith: "2026-12-21",
    human: {
      basis: "preclinical",
      text: "FDA found no human exposure data for drug products containing Dihexa acetate.",
      support: [
        { from: "safety", sourceId: "ref-6b2b6b7f5b303448d763", excerpt: "FDA found no human exposure data for drug products containing" },
      ],
    },
    trial: {
      state: "unverified",
      text: "The cited rat and mouse studies cannot establish a treatment benefit in people.",
      support: [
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
];
