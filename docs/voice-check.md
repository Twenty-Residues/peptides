# Voice check — catalog copy vs VOICE.md

Generated 2026-12-19 by `node scripts/check-voice.mjs --write`. Re-run after editing `src/lib/peptides.ts`.

| Severity | Meaning | Count |
|---|---|---|
| **fix** | Breaks a VOICE.md rule outright | 0 |
| **review** | Judgment calls: dosing-adjacent language, or a figure in a hook | 9 |
| **nit** | Typography and polish | 0 |

## Rules checked

- Hook ≤ 12 words, one sentence (VOICE.md: ~10 words).
- Summary 2–3 sentences.
- At most one em dash (—) per entry; asides use a spaced en dash ( – ).
- No “miracle”, “guaranteed”, “cutting-edge”, “breakthrough”, “unlock”, “game-changing”, “cures”, “buyer beware”, or “consult your doctor”.
- No dosing amounts or protocol language outside a cited regulatory or trial fact.
- A figure in a hook must be carried by a Tier 1–2 claim in the same entry.

## Hooks at a glance

| Entry | Words | Hook |
|---|---|---|
| semaglutide | 11 | FDA-approved for four indications; ~14.9% mean weight loss in STEP 1. |
| tirzepatide | 11 | Dual GIP/GLP-1 agonist: ~20.9% mean weight loss on the top dose. |
| retatrutide | 11 | Phase 3 top dose: 25.0% mean weight loss; approved nowhere yet. |
| aod-9604 | 10 | Lipolysis in animals; company-run human trials failed to beat placebo. |
| tesamorelin | 11 | FDA-approved for visceral fat in HIV lipodystrophy; benefit reverses on stopping. |
| cjc-1295 | 12 | GH and IGF-1 raised for days in humans; no long-term safety data. |
| ipamorelin | 9 | Selective in animals; its only placebo-controlled efficacy trial missed. |
| bpc-157 | 11 | Rodent studies, mostly from one lab; no completed human efficacy trial. |
| tb-500 | 11 | A seven-residue fragment; most cited healing data used the full protein. |
| ghk-cu | 11 | Small ~12-week topical trials: denser skin, fewer fine lines than vehicle. |
| kpv | 10 | A three-residue α-MSH fragment; mouse colitis data, no human trials. |
| mots-c | 10 | Exercise-like effects in mice; human data so far are correlational. |
| epithalon | 12 | Telomerase in a dish; lifespan claims come mostly from one Russian group. |
| selank | 12 | Registered in Russia for anxiety; the trial data are small and unreplicated. |
| semax | 12 | Used in Russian stroke care; the efficacy data are Russian and unreplicated. |
| thymosin-alpha-1 | 12 | Approved in dozens of countries, not the US; no pivotal trial cited. |
| bremelanotide | 12 | FDA-approved for a desire disorder in premenopausal women; acts centrally, not vascularly. |
| melanotan-ii | 12 | Never approved; early Phase I data and case reports of serious harm. |
| liraglutide | 11 | 8.0% mean weight loss in SCALE; fewer cardiovascular events in LEADER. |
| cagrilintide | 11 | Unapproved amylin analog; 20.4% mean loss with semaglutide in Phase 3. |
| sermorelin | 11 | Approved for children, discontinued in 2008; adult anti-aging use is unstudied. |
| ghrp-2 | 12 | A diagnostic GH test in Japan; never approved as a treatment anywhere. |
| ghrp-6 | 11 | Raises GH and cortisol in people; never developed as a drug. |
| hexarelin | 12 | Potent GH release in people; heart claims rest on isolated rat hearts. |
| afamelanotide | 12 | FDA-approved for a rare porphyria; online ‘melanotan I’ lacks that safety record. |
| ll-37 | 12 | Human antimicrobial peptide; its Phase 2b leg-ulcer trial missed the primary endpoint. |
| thymosin-beta-4 | 11 | The protein behind ‘TB-500’; its Phase 3 dry-eye trials matched placebo. |
| dihexa | 11 | Rodent data only; its key mechanism paper was retracted in 2025. |

## Worklist by entry

### cagrilintide

- [ ] **review** · numeric claim in hook — “Unapproved amylin analog; 20.4% mean loss with semaglutide in Phase 3.” — confirm a human-tier claim below carries the figure, or soften.

### dihexa

- [ ] **review** · numeric claim in hook — “Rodent data only; its key mechanism paper was retracted in 2025.” — confirm a human-tier claim below carries the figure, or soften.

### ghk-cu

- [ ] **review** · numeric claim in hook — “Small ~12-week topical trials: denser skin, fewer fine lines than vehicle.” — confirm a human-tier claim below carries the figure, or soften.

### liraglutide

- [ ] **review** · numeric claim in hook — “8.0% mean weight loss in SCALE; fewer cardiovascular events in LEADER.” — confirm a human-tier claim below carries the figure, or soften.

### retatrutide

- [ ] **review** · numeric claim in hook — “Phase 3 top dose: 25.0% mean weight loss; approved nowhere yet.” — confirm a human-tier claim below carries the figure, or soften.

### semaglutide

- [ ] **review** · numeric claim in hook — “FDA-approved for four indications; ~14.9% mean weight loss in STEP 1.” — confirm a human-tier claim below carries the figure, or soften.

### sermorelin

- [ ] **review** · numeric claim in hook — “Approved for children, discontinued in 2008; adult anti-aging use is unstudied.” — confirm a human-tier claim below carries the figure, or soften.

### thymosin-beta-4

- [ ] **review** · numeric claim in hook — “The protein behind ‘TB-500’; its Phase 3 dry-eye trials matched placebo.” — confirm a human-tier claim below carries the figure, or soften.

### tirzepatide

- [ ] **review** · numeric claim in hook — “Dual GIP/GLP-1 agonist: ~20.9% mean weight loss on the top dose.” — confirm a human-tier claim below carries the figure, or soften.

