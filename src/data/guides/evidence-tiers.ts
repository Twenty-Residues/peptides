import type { GuideRecord } from "../../../data/kinds";

export const evidenceTiers: GuideRecord = {
  slug: "evidence-tiers",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  title: "What the evidence tiers mean",
  deck: "A tier grades the evidence behind one claim, never the compound.",
  sections: [
    {
      id: "four-tiers",
      heading: "Four tiers, one question",
      paragraphs: [
        { text: "Every factual claim in a monograph carries a tier from 1 to 4. The number answers one question: what kind of evidence is this claim standing on? Tier 1 is the strongest kind and Tier 4 is the weakest." },
        { text: "Tiers 1 and 2 rest on human clinical data. Tier 3 rests on animals and cells. Tier 4 covers early signals and theory. The step from Tier 3 to Tier 2 is the one to watch, because that is where a claim about a laboratory becomes a claim about people." },
      ],
    },
    {
      id: "tier-1",
      heading: "Tier 1: an approval or a pivotal trial",
      paragraphs: [
        { text: "A Tier 1 claim rests on a regulator’s approval or on a pivotal randomized trial in people. Pivotal trials are the ones built to give a regulator its main evidence. They are usually phase 3." },
        { text: "STEP 1 is an example. Adults with obesity who received semaglutide lost about 14.9% of their body weight on average over 68 weeks, against about 2.4% with placebo. Chance decided who got which.", source: { label: "Wilding et al., 2021 (NEJM, STEP 1)", href: "https://pubmed.ncbi.nlm.nih.gov/33567185/" } },
        { text: "A Tier 1 claim can also report a small effect. Across two 24-week trials, bremelanotide raised desire scores by 0.35 points more than placebo, on a scale from 1.2 to 6. The evidence is strong. The difference it measured is modest.", source: { label: "Kingsberg et al., 2019 (RECONNECT trials)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6819021/" } },
        { text: "It can report no clear effect at all. The phase 3 TESTS trial found no clear survival benefit from thymosin alpha-1 in sepsis, and that claim is Tier 1.", source: { label: "Wu et al., 2025 (BMJ, corrected TESTS trial)", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11780596/" } },
      ],
    },
    {
      id: "tier-2",
      heading: "Tier 2: tested in people, short of pivotal",
      paragraphs: [
        { text: "Tier 2 covers human clinical data below that bar: phase 2 trials, cohorts, open-label studies and well-powered pilots. It is a wide tier. A placebo-controlled trial and a study with no comparison group can both land here, so the wording of the claim matters more." },
        { text: "LL-37 shows how to read one. A phase 2b trial compared it with placebo on leg ulcers that were hard to heal. Healing did not improve in the full group. It did improve in people with large wounds, but the researchers looked at that subgroup only afterward.", source: { label: "Mahlapuu et al., 2021 (HEAL LL-37, phase 2b)", href: "https://pubmed.ncbi.nlm.nih.gov/34687253/" } },
        { text: "A subgroup picked afterward is a reason to run another trial. It is not an answer." },
      ],
    },
    {
      id: "tier-3",
      heading: "Tier 3: animals and cells",
      paragraphs: [
        { text: "Tier 3 covers animal studies and laboratory work. It can suggest how a molecule might act and whether a human trial is worth running. It cannot show what happens in people." },
        { text: "Treatments that look promising in animals have often failed in human trials. Flaws in the animal studies explain part of that. Differences between the animal model and the human trial explain some of the rest.", source: { label: "van der Worp et al., 2010 (animal models)", href: "https://pubmed.ncbi.nlm.nih.gov/20361020/" } },
        { text: "Human cells do not change the tier. Epithalon lengthened telomeres in cultured human cells, and that claim is Tier 3. A dish of human cells is not a person.", source: { label: "Khavinson et al., 2003 (Bull Exp Biol Med)", href: "https://pubmed.ncbi.nlm.nih.gov/12937682/" } },
      ],
    },
    {
      id: "tier-4",
      heading: "Tier 4: early signals and theory",
      paragraphs: [
        { text: "Tier 4 covers early signals, theory and observation without controlled evidence. We also use it for some facts about the record itself, such as a registered trial that has posted no results." },
        { text: "The TB-500 trial in cardiovascular disease is one of those. The registration is real, and the trial was recruiting when we checked in December 2026. It has posted no results, and its listed endpoints do not include tendon or muscle repair.", source: { label: "ClinicalTrials.gov – TB-500 Phase 1/2 (NCT07487363)", href: "https://clinicaltrials.gov/study/NCT07487363" } },
        { text: "Tier 4 is not a waiting room for Tier 1. Some early signals are never tested. Others are tested and do not hold up." },
      ],
    },
    {
      id: "the-badge",
      heading: "What the badge at the top shows",
      paragraphs: [
        { text: "The badge on a monograph shows the strongest tier among its claims, leaving regulatory claims out. Read it as a ceiling, not an average." },
        { text: "Ipamorelin shows the difference. Its badge is Tier 2 because it has been tested in people. One of those tests followed patients after bowel surgery and found no significant difference from placebo. The badge tells you a human trial exists. The claim tells you what it found.", source: { label: "Beck et al., 2014 (Int J Colorectal Dis)", href: "https://pubmed.ncbi.nlm.nih.gov/25331030/" } },
        { text: "One page can hold several tiers. Semaglutide’s main weight result is Tier 1. The finding that people regained about two-thirds of the lost weight after stopping comes from a trial extension and is Tier 2.", source: { label: "Wilding et al., 2022 (STEP 1 extension)", href: "https://pubmed.ncbi.nlm.nih.gov/35441470/" } },
        { text: "A page with five claims is not better evidenced than a page with two. The count describes the page." },
      ],
    },
    {
      id: "what-a-tier-leaves-out",
      heading: "What a tier does not tell you",
      paragraphs: [
        { text: "It does not tell you how large an effect is. A small difference in a large trial can be Tier 1." },
        { text: "It does not grade safety as a whole. The tier belongs to the claim beside it. A well-tested benefit can share a page with a harm nobody has measured properly." },
        { text: "It does not tell you whether a drug is approved. Retatrutide has Tier 1 trial claims, and FDA says no approved drug contains it.", source: { label: "FDA – Unapproved GLP-1 drugs and weight loss", href: "https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss" } },
        { text: "It does not tell you whether anyone has repeated the finding. When a claim rests on one research group, look for that in the sentence." },
        { text: "It does not carry over to people the study left out. A trial in adults with obesity is Tier 1 evidence about adults with obesity." },
      ],
    },
    {
      id: "when-a-tier-changes",
      heading: "When a tier changes",
      paragraphs: [
        { text: "A tier moves when the evidence does. A pivotal trial can raise a claim. A retraction can take the support away. The update history at the foot of a monograph records what changed and when." },
        { text: "The 2014 paper on how Dihexa might work was retracted in 2025. The monograph now reports the retraction, and the paper no longer supports a claim there.", source: { label: "Journal retraction, 2025 (Benoist et al., 2014)", href: "https://pubmed.ncbi.nlm.nih.gov/40312093/" } },
        { text: "Repetition does not move a tier. A claim repeated on a hundred websites still rests on the study it came from." },
      ],
    },
    {
      id: "how-to-use-it",
      heading: "How to use it",
      paragraphs: [
        { text: "Read the claim, then the tier, then the source. Ask who was studied, what was measured and what it was compared with." },
        { text: "If the claim you care about is Tier 3 or Tier 4, the honest answer about people is that nobody knows yet. The full rules are on the methodology page." },
      ],
    },
  ],
  compounds: ["semaglutide", "bremelanotide", "thymosin-alpha-1", "ll-37", "epithalon", "tb-500", "ipamorelin", "retatrutide", "dihexa"],
  glossary: ["evidence-tier", "pivotal-trial", "phase-2", "phase-3", "preclinical", "animal-model", "in-vitro", "open-label"],
};
