# Voice contract

Peptides.info states where the evidence stands. It does not sell how anyone feels about it.

1. **Decks:** one sentence, 12 words or fewer, stating the evidence position. A figure appears only if a Tier 1–2 claim on the page carries it, worded as that claim words it ("mean", "top dose").
2. **Lead with the strongest fact or the biggest gap.** Popularity is context, never the subject.
3. **Short declarative sentences.** Concrete nouns. Numbers where they exist.
4. **Aim the edge at claims, directories and vague providers.** Never at readers.
5. **Second person** only for the reader's own decisions.
6. **Open questions ask.** They do not argue or hint at an answer.
7. **Never:** buzz, hype, game-changer, revolutionary, unlock, harness, journey, space, wellness, actually, literally; intensifiers as evidence; hedging stacks; exclamation marks; rhetorical questions in decks; product or clinic CTAs.
8. **Final test:** if a competitor's marketer could have written it, rewrite it.

## Enforcement (relaxed 2026-12-21)

`scripts/check-voice.mjs` now blocks the build only on claim-safety rules: "miracle", "guaranteed", "cures", and dosing language (flagged for review). Everything else (deck length up to 16 words, one-sentence decks, 2–4 sentence summaries, em dashes, marketing filler and intensifiers) is advisory and reported as a nit. The commerce check is unchanged.
