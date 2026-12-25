import type { GuideRecord } from "../../../data/kinds";

export const howToReadAMonograph: GuideRecord = {
  slug: "how-to-read-a-monograph",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  title: "How to read a monograph",
  deck: "Start with what the evidence cannot show.",
  sections: [
    {
      id: "start-with-the-limit",
      heading: "Start with the limit",
      paragraphs: [
        { text: "The line under the title states where the evidence stands. On the BPC-157 page it says that small uncontrolled studies cannot establish whether the peptide speeds injury recovery. That line is the finding. A systematic review found three small human studies and rated the evidence very low certainty.", source: { label: "Poolton et al., 2026 (systematic review)", href: "https://pubmed.ncbi.nlm.nih.gov/42885452/" } },
        { text: "Next comes Evidence at a glance. It keeps animal research, human research and registered trials apart, then says what stays uncertain. If you read one part of the page, read this one." },
        { text: "The same section covers long-term safety, reproductive health and drug interactions. Often it says a question is unanswered. Read that as a gap in the record. It is not an all-clear." },
      ],
    },
    {
      id: "read-the-tier-on-the-claim",
      heading: "Read the tier on the claim, not the page",
      paragraphs: [
        { text: "A monograph has no single grade. Each claim carries its own tier and its own source. The badge at the top shows the strongest tier any one claim reaches, leaving regulatory claims out. The claim you came for may sit two tiers lower." },
        { text: "The semaglutide page shows why this matters. Its main weight result comes from a large placebo-controlled trial and sits at Tier 1.", source: { label: "Wilding et al., 2021 (NEJM, STEP 1)", href: "https://pubmed.ncbi.nlm.nih.gov/33567185/" } },
        { text: "What happened after people stopped comes from an extension of that trial. On average they regained about two-thirds of the weight they had lost. That claim sits at Tier 2.", source: { label: "Wilding et al., 2022 (STEP 1 extension)", href: "https://pubmed.ncbi.nlm.nih.gov/35441470/" } },
        { text: "A tier grades the evidence, not the result. In the phase 3 TESTS trial, thymosin alpha-1 showed no clear survival benefit in sepsis. That claim is Tier 1. Read the sentence before the badge.", source: { label: "Wu et al., 2025 (BMJ, corrected TESTS trial)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/" } },
      ],
    },
    {
      id: "check-who-was-studied",
      heading: "Check who or what was studied",
      paragraphs: [
        { text: "Look for the noun. Rats, cultured cells, healthy volunteers and patients are four different subjects. A claim about one does not become a claim about the next." },
        { text: "The kind of patient matters too. A placebo-controlled trial of ipamorelin followed adults recovering from bowel surgery and measured how soon they could tolerate a meal. It found no significant difference. It says nothing about healthy people who want more muscle.", source: { label: "Beck et al., 2014 (Int J Colorectal Dis)", href: "https://pubmed.ncbi.nlm.nih.gov/25331030/" } },
        { text: "Then check the molecule. TB-500 is a seven-residue fragment of thymosin β4. In one laboratory test of wound closure, the intact fragment showed no significant activity, while one of its breakdown products did. Results do not pass between the fragment, its products and the full protein.", source: { label: "Rahaman et al., 2024 (TB-500 and metabolites)", href: "https://pubmed.ncbi.nlm.nih.gov/38382158/" } },
      ],
    },
    {
      id: "ask-what-was-measured",
      heading: "Ask what was measured",
      paragraphs: [
        { text: "Some results are things people feel or live through, such as pain, function or survival. Others are stand-ins, such as a hormone level or a scan. A stand-in is useful only when changing it reliably changes the outcome it stands for.", source: { label: "Fleming and Powers, 2012 (surrogate endpoints)", href: "https://pubmed.ncbi.nlm.nih.gov/22711298/" } },
        { text: "Growth hormone peptides are the common case. In healthy volunteers, ipamorelin produced a single pulse of growth hormone. That shows a signal was sent. It does not show more muscle, better sleep or a longer life.", source: { label: "Gobburu et al., 1999 (Pharm Res)", href: "https://pubmed.ncbi.nlm.nih.gov/10496658/" } },
        { text: "Percentages need a base. In SELECT, semaglutide cut major cardiovascular events by about 20%. That figure compares two groups. It is not the share of people who benefited. Look in the source for how many events each group had.", source: { label: "Lincoff et al., 2023 (NEJM, SELECT)", href: "https://pubmed.ncbi.nlm.nih.gov/37952131/" } },
        { text: "Check who did the judging. In a small trial after laser resurfacing, people who used GHK-Cu products were more satisfied with their skin. Blinded evaluators found no significant difference between the groups.", source: { label: "Miller et al., 2006 (randomized post-laser skin study)", href: "https://pubmed.ncbi.nlm.nih.gov/16847171/" } },
      ],
    },
    {
      id: "look-for-a-comparison",
      heading: "Look for a comparison group",
      paragraphs: [
        { text: "People get better and worse for reasons that have nothing to do with a peptide. A comparison group shows how much of the change would have happened anyway. Without one, a before-and-after difference has no clear cause." },
        { text: "One report on knee injections reached 16 people for follow-up. Twelve had received BPC-157 alone and four had also received thymosin β4. Nobody went untreated. The report cannot separate the peptides from time, the injection itself or expectation.", source: { label: "Lee and Padgett, 2021 (knee pain)", href: "https://pubmed.ncbi.nlm.nih.gov/34324435/" } },
        { text: "Size counts too. A small trial can miss a real difference. When a claim says no significant difference, read it as not shown. It does not mean the two groups were the same.", source: { label: "Greenland et al., 2016 (P values and intervals)", href: "https://pubmed.ncbi.nlm.nih.gov/27209009/" } },
        { text: "Look for the words randomized and placebo in the claim. If neither is there, open the source and check what the result was compared with." },
      ],
    },
    {
      id: "open-the-source",
      heading: "Open the source",
      paragraphs: [
        { text: "Every numbered citation leads to a fixed record: a paper, a label or a trial registration. We don’t link to search pages. You should land on the same record we read." },
        { text: "Papers can change after they are published. The 2014 paper behind Dihexa’s proposed mechanism was retracted in 2025. The monograph reports the retraction, and the retractions page lists it with the others.", source: { label: "Journal retraction, 2025 (Benoist et al., 2014)", href: "https://pubmed.ncbi.nlm.nih.gov/40312093/" } },
        { text: "A registered trial is not a result. The BPC-157 hamstring trial was still recruiting, with nothing posted, when we checked in December 2026. The registration shows that someone set out to ask the question.", source: { label: "ClinicalTrials.gov – hamstring injury (NCT07437547)", href: "https://clinicaltrials.gov/study/NCT07437547" } },
      ],
    },
    {
      id: "treat-approval-as-a-separate-question",
      heading: "Treat approval as a separate question",
      paragraphs: [
        { text: "The tier and the legal status answer different questions. Retatrutide has Tier 1 trial claims, and FDA says no approved drug contains it.", source: { label: "FDA – Unapproved GLP-1 drugs and weight loss", href: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss" } },
        { text: "Status also depends on where you are. Choose a region in the regulatory section. Unknown means we could not verify a classification there. It does not mean permitted." },
        { text: "An approval covers one product for stated uses. It does not extend to research material that carries the same name." },
      ],
    },
    {
      id: "know-what-is-missing",
      heading: "Know what a monograph leaves out",
      paragraphs: [
        { text: "It will not tell you what to use, or how much. The dosage pages record what studies used, with the people or animals studied and the source. An amount from a study is a fact about that study." },
        { text: "It will not settle the open questions. We publish them because the record does not answer them." },
        { text: "Check the dates at the foot of the page. The update date marks a change to the text. The editorial review date marks when an editor last checked the evidence. If something looks wrong, the link to report a correction is beside them." },
      ],
    },
  ],
  compounds: ["bpc-157", "semaglutide", "thymosin-alpha-1", "ipamorelin", "tb-500", "ghk-cu", "dihexa", "retatrutide"],
  glossary: ["evidence-tier", "randomized-controlled-trial", "placebo", "primary-endpoint", "surrogate-endpoint", "fragment", "retraction", "clinical-trial-registry"],
};
