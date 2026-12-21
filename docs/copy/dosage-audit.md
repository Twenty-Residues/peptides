# Dosage page audit (`/{slug}/dosage`)

Audited 2026-12-21 against `src/pages/[compound]/dosage.tsx`. Items 1–7, 9 and 10 are implemented; item 8 is open because it needs new per-row text from the editor.

## What works
- Human, animal and in-vitro records are separated; non-human tables are collapsed and say they cannot establish a human dose.
- Every row carries a tier, a fixed-record citation, a confidence label and a verified date.
- Label formulations appear only for approved products and link to the label.
- No preparation arithmetic, no vendor links, no price table on the page.

## Suggestions, highest value first
1. **Collapse the header caveats.** The header stacks six items before any data: status line, gap line, coverage note, reference link, the notice paragraph and the disclaimer. Keep the status line and gap line, fold the note and reference into one sentence, and keep one disclaimer. Readers skim past a wall of caveats.
2. **Say "cannot establish a human dose" once per section.** It appears in the collapsed hint and again as a caution line once opened. Keep the caution line.
3. **Fix the empty-section sentence.** "KPV · animal amounts are not verified for this table." reads like a template. Suggest: "No animal dose records have been verified for KPV yet."
4. **Approved drugs: link straight to the label's dosing section** (Section 2, Dosage and Administration) next to the human table, since the label is the authoritative source.
5. **Show a page-level "last verified" date** (the newest `verified_at` across rows) under the H1.
6. **Humanize the confidence enum.** Render `well_supported`, `contested` etc. with a short tooltip or legend explaining each value.
7. **Link each row's tier to the matching claim on the monograph** (anchor), not the generic methodology page.
8. **Add a row-level "what this shows" note** for human records drawn from trials in a specific population (e.g. diabetes vs. obesity), so the population limit is visible without reading the study.
9. **JSON-LD:** keep the Dataset, but consider dropping it for compounds whose coverage is `none`, so search engines don't surface animal amounts as a dataset.
10. **Keep `/prices` out of this page.** No cross-link from dosage to prices; putting dose amounts beside per-milligram costs reads as a buying guide.
