# Open questions for the editor

Things this pass could not settle without a source or a decision. Ordered by risk.

## Blocking or near-blocking

1. **The `/prices` route contradicts the new cost paragraph and the home page.** The therapy map now says "We don't quote costs." The home page already says "No products, no affiliate links, no commissions." But `src/pages/prices/[[...compound]].tsx` renders a per-milligram vendor table with outbound links, a `rel="sponsored"` path and a "Sponsored link" label. Monographs link to it ("Compare {name} prices per mg →"), and so does the home page ("Compare vial costs per mg →"), whenever `records.offers` is non-empty. It is empty today, so none of this renders and the new paragraph is true. The first offer record makes all three statements false at once. Decide: remove the route and its links, or remove the cost paragraph and the "no affiliate links" line. The copy cannot be right both ways.

2. **The dosage link now sits above the disclaimer.** Moving the disclaimer below "How it works" (brief item 3) left "{name} dosage in research →" as the first link under the summary on every monograph. For the reader this brief describes, it is now the most prominent action on the page. I left it where it was because the brief says to preserve internal links. Consider moving it into or below the evidence section.

3. **Update history has not been logged yet.** Every monograph promises "Every change is logged below." This pass changed the deck and summary on all 28 entries, but it did not add changelog lines or move `updated`. That is deliberate: `scripts/check-catalog.mjs` rejects a changelog entry newer than `updated`, and `scripts/check-review.mjs` rejects an `updated` newer than `reviewed`, because a content change must be reviewed by an editor. Setting `reviewed` myself would claim a review that didn't happen. At merge, an editor should re-read the changed entries, set `updated` and `reviewed` to the merge date, and add one line to each changelog. Suggested wording: "Copy edit: deck and summary rewritten to lead with the evidence position; no claim, tier or source changed."

4. **Cost paragraph, one factual sentence.** "For an approved drug the figure depends on the product, the pharmacy and the insurer." **[NEW CLAIM — VERIFY]** It is general and shipped as written. Strike it if it needs a citation under the house rules.

## Claims in existing copy with no citation behind them

These were already on the site. I did not remove them, because removal is an editorial call, but each one fails the fixed-record rule:

5. KPV, open question 1: "An FDA panel voted narrowly for compounding anyway."
6. GHK-Cu, open question 2: "GHK-Cu is on FDA's compounding review list."
7. Tirzepatide, open question 1: "[bariatric surgery] has 30 years of follow-up."
8. Melanotan II, FAQ: "Dermatologists caution against it."
9. BPC-157, open question 1: "Fifteen years of rodent studies." This is why the deck says "Rodent studies, mostly from one lab" and not "Fifteen years of rodent work": I couldn't trace the number to a cited record.
10. Removed, not kept: BPC-157's "best-selling repair peptide in the space" and "the protocol would be cheap"; AOD-9604's "a pattern that applies to most Tier 3 entries here". All three were unsupported. The rewrites are in the before/after table.

## Decks that now lead with something the changelog says was not re-verified

11. **Thymosin alpha-1:** "Approved in dozens of countries." The December changelog says approvals outside the US "were not individually re-verified."
12. **Selank:** "Registered in Russia for anxiety." The changelog says the Russian register "was unreachable from our checks." Semax ("Used in Russian stroke care") rests on the same record.

The old decks made the same claims. The new ones put them first, so the verification gap matters more.

## Internal inconsistencies left alone (numbers and tiers are frozen)

13. **Tirzepatide:** the open question says "~21% mean loss"; the claim says "~20.9%". The deck now uses ~20.9%. I didn't edit the question, because the brief forbids changing numbers.
14. **Cagrilintide:** the summary and open question say alone it is "comparable to" or "matches" liraglutide. The Tier 2 claim says it "beat liraglutide at the top dose." One of them is wrong.
15. **Cagrilintide:** REDEFINE 1 is Phase 3 but tiered 2. See the tier memo.
16. **Thymosin β4:** the regulatory text says "Phase 3 trials in dry eye" (plural), but only ARISE-3 is cited. The deck follows the plural.

## Reconciliations made. Please confirm

17. **Thymosin β4 summary and FAQ.** The old summary said it "is in Phase 3 for dry eye," and the FAQ said "until those read out, the honest status is promising and unproven." Both contradicted the page's own ARISE-3 claim and regulatory text. I rewrote both to match the cited record. No new fact, but the FAQ answer changed from "Partly" to "No."
18. **Semaglutide deck, "four indications."** The count comes from the summary's list: type 2 diabetes, weight management, cardiovascular risk reduction, MASH. MASH is an accelerated approval. Confirm it should count.
19. **Sexual health tile.** "One approved and one not" was stale once afamelanotide was added. It now reads "two FDA-approved, one never approved." Tile blurbs that name counts (this one, and Immune's "Two entries") will drift when entries are added, and no check catches it.

## Proposed, not shipped

20. **Skin and Immune "why the count is low" clauses.** The brief asks for an editorial verdict. Every verdict I could write is a claim about the wider field, so the shipped blurbs stay inside what the catalog shows. Proposed versions:
    - Skin: "One entry. Most cosmetic peptides are sold on label claims that no controlled trial has tested." **[NEW CLAIM — VERIFY]**
    - Immune: "Two entries. Few immune peptides have reached controlled human trials; these two have." **[NEW CLAIM — VERIFY]**

## Where I was tempted to invent

- BPC-157: putting its popularity into the deck ("among the most-searched peptides"). There is no source for that, so it stays out. The brief wanted popularity as context, not subject, and the open questions already carry that context.
- Cost paragraph: a price range for approved GLP-1s. Left out.
- Skin and Immune verdicts: see the proposed-clauses item above.
