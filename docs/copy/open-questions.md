# Open questions for the editor

Things this pass could not settle without a source or a decision. Ordered by risk.

## Blocking or near-blocking

1. **`/prices` and affiliate links: resolved (labeled affiliate links allowed).** The site now says "No ads or sponsored placements. Affiliate links, where they exist, are labeled and never affect ordering." (home trust strip, privacy page; site description shortened to match). Remaining for the editor: the `/prices` table now labels affiliate rows "Affiliate link" (was "Sponsored link"); its sort is by price and ignores the affiliate flag. The therapy map's "We don't quote costs" also conflicts with a per-mg price table once offers exist.

2. **Dosage link: resolved.** The link now sits after the evidence cards, says what human dose data are missing before it links, and drops the word "dosage" from its label. The dosage page leads with the gap, uses the standard disclaimer instead of "Research use only (RUO)", collapses animal and cell tables, and shows label formulations only for approved products, without preparation arithmetic.

3. **Update history: resolved (editor sign-off).** All 28 entries carry a 2026-12-21 changelog line ("Copy edited… No claim, tier, source or figure changed. Signed off by the site editor."), with `updated` and `reviewed` stamped by `npm run review:sign`. For future content edits, run `npm run review:sign -- --changed --note "…"` before committing.

4. **Cost paragraph: rewritten.** It no longer says "We don't quote costs." It points approved-drug readers to their pharmacy and insurer, and describes any listed research-vial costs as unverified seller figures, kept away from the evidence, with labeled affiliate links.

## Claims in existing copy with no citation behind them

These were already on the site. I did not remove them, because removal is an editorial call, but each one fails the fixed-record rule:

5. KPV, open question 1: "An FDA panel voted narrowly for compounding anyway." **Accepted by the editor** as spotlight context; few claims are expected for this compound.
6. GHK-Cu, open question 2: "GHK-Cu is on FDA's compounding review list." **Accepted by the editor** as spotlight context; few claims are expected for this compound.
7. Tirzepatide, open question 1: "[bariatric surgery] has 30 years of follow-up." **Accepted by the editor (2026-12-21)** as in range and appropriate.
8. Melanotan II, FAQ: "Dermatologists caution against it." **Accepted by the editor (2026-12-21)** as in range and appropriate.
9. BPC-157, open question 1: "Fifteen years of rodent studies." This is why the deck says "Rodent studies, mostly from one lab" and not "Fifteen years of rodent work": I couldn't trace the number to a cited record. **Accepted by the editor (2026-12-21)** as in range and appropriate.
10. Removed, not kept: BPC-157's "best-selling repair peptide in the space" and "the protocol would be cheap"; AOD-9604's "a pattern that applies to most Tier 3 entries here". All three were unsupported. The rewrites are in the before/after table.

## Decks that now lead with something the changelog says was not re-verified

11. **Thymosin alpha-1:** "Approved in dozens of countries." The December changelog says approvals outside the US "were not individually re-verified." **Accepted by the editor (2026-12-21)** as in range and appropriate.
12. **Selank:** "Registered in Russia for anxiety." The changelog says the Russian register "was unreachable from our checks." Semax ("Used in Russian stroke care") rests on the same record. **Accepted by the editor (2026-12-21)** as in range and appropriate.

The old decks made the same claims. The new ones put them first, so the verification gap matters more.

## Internal inconsistencies left alone (numbers and tiers are frozen)

13. **Tirzepatide: resolved.** No "~21%" remains; the deck, summary and claim all say ~20.9%.
14. **Cagrilintide: resolved.** The "comparable to" / "matches" wording is gone; the only liraglutide comparison is the Tier 2 claim (10.8% vs 9.0%).
15. **Cagrilintide:** REDEFINE 1 is Phase 3 but tiered 2. See the tier memo.
16. **Thymosin β4:** the regulatory text says "Phase 3 trials in dry eye" (plural), but only ARISE-3 is cited. The deck follows the plural. **Accepted by the editor (2026-12-21)** as in range and appropriate.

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
