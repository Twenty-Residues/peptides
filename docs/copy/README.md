# Copy pass, December 2026

A rewrite of the site's copy for clarity, hierarchy and a consistent voice. No new factual claims, no change to any number, tier, citation or sequence.

| File | What it is |
|---|---|
| [voice-contract.md](voice-contract.md) | The voice contract, 150 words or fewer. [VOICE.md](../../VOICE.md) now carries the long form. |
| [before-after.md](before-after.md) | One row per changed line, with a rationale of five words or fewer. Includes every US-spelling change. |
| [pages.md](pages.md) | Full copy for the home page and five monographs, ready to paste. |
| [tier-memo.md](tier-memo.md) | Tier-naming and methodology proposals. The rulebook itself is untouched. |
| [open-questions.md](open-questions.md) | What could not be settled without a source or an editorial decision. |

## Self-check

- Banned words: grep of `src/` for every word on the contract's banned list (case-insensitive) finds no matches in reader copy. The one hit left is a code comment in `src/lib/therapy-map.ts`. `scripts/check-voice.mjs` now enforces the list.
- Numbers, tiers, citations, sequences: a field-by-field diff of all 28 entries against `main` shows no tier, source URL or sequence changed. Every figure added to a deck appears in a Tier 1–2 claim in the same entry.
- Every deck states an evidence position: see the 28 deck rows in before-after.md.
- Product CTAs added: none. The only new button links to `/map`.
- Places I was tempted to invent a fact: listed at the end of open-questions.md.
