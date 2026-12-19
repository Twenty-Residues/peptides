# Memo: tier naming and methodology

**To:** Editor, Peptides.info
**Re:** What the copy pass found in the tier labels and the methodology page
**Status:** Proposals only. This pass did not change `src/lib/evidence.tsx` or `src/app/methodology/page.tsx`. They are the rulebook, and any change needs a decision first.

## 1. "Established" is doing damage

The badge grades the strongest claim on a page. "Established" reads as a verdict on the compound. Retatrutide shows **T1 Established** beside **Research-only**. A scanning reader takes that to mean "settled, just not licensed yet", which is the laundering the site exists to prevent.

The card and monograph now carry a gloss wherever badge and status disagree ("Pivotal-trial evidence, but no approval."). That is a patch. The label is the actual problem.

**Proposal:** keep the four tiers and their numbers. Rename the short labels so each one names a kind of evidence, not a level of confidence.

| Tier | Now | Proposed | Why |
|---|---|---|---|
| 1 | Established | **Pivotal** | Names the evidence (approval or pivotal RCT). Says nothing about the compound's legal status. |
| 2 | Clinical | **Human trials** | "Clinical" also covers clinics and practice. The plain version is clearer to a first-time reader. |
| 3 | Preclinical | **Animal & cell** | Jargon out. The reader this site is for doesn't know what "preclinical" means. |
| 4 | Emerging | **Early signal** | "Emerging" implies it is on its way to Tier 1. Most Tier 4 claims are not. |

Alternatives considered: "Proven" for Tier 1 (rejected: an approval for one indication proves nothing about off-label claims); "Approved" for Tier 1 (rejected: a pivotal trial can predate approval, and the badge would then contradict the status line).

The change is one field per tier (`TIERS[t].short`) and touches every badge on the site, so it belongs in one reviewed commit.

## 2. Tier 4 "plain" line

`TIERS[4].plain` reads "Early signals and theory. The frontier." "The frontier" frames thin evidence as exciting. That was VOICE.md's old register, which this pass has replaced. **Proposal:** "Early signals and theory. Not shown in controlled studies."

## 3. Tier 4 holds two different things

Some Tier 4 claims are early signals (selank's small Russian study). Others are **absence statements**: "No completed placebo-controlled human efficacy trial" (BPC-157), "No human clinical trials have been conducted" (KPV), and the TB-500 and MOTS-c registrations with no results. An absence is not a weak signal. It is a fact about the record, and it is often the most important fact on the page.

**Proposal:** add a fifth claim *kind*, alongside `efficacy` and `regulatory`: `gap`. Gaps stay out of the badge (as regulatory claims already do) and render as a distinct "What has not been tested" block above the evidence cards. The tier structure stays at four.

## 4. Inconsistent tier application

These are left as they are. Each needs a rule on the methodology page, not a copy edit.

- **Cagrilintide, REDEFINE 1:** a Phase 3 RCT of 3,417 adults, tiered 2. The Tier 1 definition includes "Phase 3 / confirmatory" RCTs. If this is deliberate because it tests a combination, the methodology should state the rule for combination trials.
- **Melanotan II, rhabdomyolysis claim:** cited to a case report, tiered 2. Tier 2 lists "Phase 2 RCTs, cohorts, open-label studies, or well-powered pilots". Case reports are not on that list. Selank's small comparative human study sits at Tier 4. A reader comparing the two cannot reconstruct the rule.
- **MOTS-c, cross-sectional association:** tiered 2. Tier 2 includes cohorts, so this is defensible, but it is the only human data on the page and it does not test the peptide. Worth a line in the methodology: "Observational human data about an endogenous molecule are Tier 2 for the association only."

## 5. Error on the methodology page

The worked example says semaglutide's "Tier 4 claims, such as early signals in addiction, sit in the same entry with their own badge." Semaglutide has no Tier 4 claim and no addiction claim. The rulebook page cites an example that doesn't exist. **Proposal:** use retatrutide instead: a Tier 1 badge on a research-only compound. That case is the one readers actually misread.

## 6. Two sentences the methodology should add

- "The badge grades evidence. Regulatory status is reported separately, and the two can disagree. An entry can show a Tier 1 badge and no approval, or an approval and a Tier 4 badge."
- "Claim counts describe a page, not a compound. An entry with five claims is not better evidenced than one with two."
