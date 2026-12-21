# Contributing to peptides.info

For an evidence correction, [open a correction report](https://github.com/Twenty-Residues/peptides/issues/new?template=correction.yml) with the page URL, disputed wording and a stable source. The [issue templates](.github/ISSUE_TEMPLATE) also cover news tips and open research questions.

Keep contributions independent and noncommercial. Preserve the commerce guardrail. Exclude supplier recommendations, purchasing links, dosing advice, preparation steps and treatment protocols.

## Evidence edits

1. Read the source and verify the study population, comparator, endpoint, follow-up and result. Preserve negative and inconclusive outcomes, uncertainty and publication notices. Distinguish a registered study from reported results.
2. Cite a fixed record and grade each claim using [the methodology](https://peptides.info/methodology). For regulatory statements, verify the product, formulation, indication and jurisdiction. A registry homepage cannot establish approval or prove its absence.
3. For comparisons, use `cite` in [pair narratives](data/reviews.ts) and [FAQ answers](src/lib/comparisons.ts). Split passages when the supporting records change. Identify indirect comparisons and cite each side. Preserve existing reference order and append new sources.
4. Check affected news, monographs and [evidence summaries](src/lib/glances.ts). Record why a clinical or enforcement story is already reflected, or link the superseded claim to the story. Preserve prior changelog entries.
5. Follow [the voice guide](VOICE.md). Verify the rendered wording and citation destinations, including any summary or comparison that reuses the claim.

## Review dates

| Field | When to change it |
| --- | --- |
| `updated` | The content changed substantively. |
| `reviewed` | An editor checked the entry against its sources. Monographs require this check after edits. |
| `reviewedBy` | A qualified medical reviewer checked the current text and their name, credentials and review date are documented. |
| `reviewedWith` | The evidence summary and its cited excerpts were checked against the corresponding monograph review. |

Leave undocumented optional fields unset. Never infer review from a publication date, commit or successful build. The monograph freshness check warns after 90 days and fails after 180 days.

## Before opening a PR

Add regression tests before moving data or changing citation resolution. Compare existing URLs, exports, reference anchors, editorial history and negative findings before and after. For search changes, exercise both the catalog and the search palette.

Regenerate the stable worklists, inspect their diffs and commit any resulting changes alongside the source edits.

```bash
npm run check:catalog
npm run check:voice
npm run check:supersession
```

Use `npm run check:review` to inspect current review ages. CI excludes this dated report from drift detection and runs the freshness check independently.

Run the [local checks](README.md#checks). For citation changes, run `npm run check:links` and inspect the records themselves. Document the affected pages, test results and any unresolved warnings in the PR.

For an optional keyboard check at desktop and mobile widths, start the production build with `npm start`. In another terminal with Python Playwright and Chromium installed, run `python3 scripts/test_search_palette.py http://localhost:3000`.
