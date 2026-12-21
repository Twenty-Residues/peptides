# peptides.info

A plain-language, research-grade reference for peptides — "Examine for peptides."
Every claim is graded by how well it's proven (the Standard) and cited to a fixed
record. We sell nothing.

Next.js 16 (App Router and Pages Router) · TypeScript · Tailwind CSS v4 · Node ≥ 22.6.

## What's here

- **Catalog** of peptides, each an Examine-style monograph: verdict → research
  snapshot → how it works → tiered evidence matrix → safety → regulatory status →
  FAQ → references, with a written-by / reviewed-by / last-updated footer.
- **Compare** (`/compare`) links to head-to-head pages at `/compare/a-vs-b`.
  [Pair narratives](data/reviews.ts) and [comparison rows and FAQs](src/lib/comparisons.ts)
  cite monograph records or explicit comparison studies. [Source lookup](data/sources.ts)
  uses fixed identifiers so editing a display label cannot redirect a citation.
- **The Standard** (`/methodology`) — claim-level evidence tiering:
  - **Tier 1** — regulatory approval or a pivotal / Phase 3 RCT
  - **Tier 2** — human clinical short of pivotal (Phase 2 RCT, cohort, open-label)
  - **Tier 3** — preclinical (animal / in-vitro)
  - **Tier 4** — emerging (early signals, theory, community)
- **Trust layer** — `/about`, sourcing & review policy, corrections path, and a
  no-conflict-of-interest statement.
- **SEO** — dynamic sitemap, robots, canonicals, JSON-LD (MedicalWebPage,
  FAQPage, BreadcrumbList, Dataset, Organization), and a branded OG image.

## Editing the catalog

All content lives in [`src/lib/peptides.ts`](src/lib/peptides.ts). Every `href`
must point to a **fixed record** (PMID / PMCID / DOI / label) — never a search
query. The build enforces this:

```bash
npm run check:sources
```

The catalog check loads the real data and verifies its structure: unique
slugs, every claim tiered and cited to a known record host (PubMed, PMC, DOI,
FDA label, ClinicalTrials.gov, UniProt), regulatory claims and status tags in
agreement, every entry in a browse category, real dates, valid sequences.
Missing sections (safety, FAQs, sequence) and uncited Tier 4 absence claims
are warnings, written as an editor's worklist to
[`docs/catalog-check.md`](docs/catalog-check.md). Commit the regenerated file;
CI fails if it is stale:

```bash
npm run check:catalog       # regenerate docs/catalog-check.md
npm run check:catalog:ci    # errors only, no write
```

Copy is held to [`VOICE.md`](VOICE.md). The voice check audits hooks,
summaries, dashes, banned words, and dosing language across the catalog and
the site's own page copy, and writes a worklist to
[`docs/voice-check.md`](docs/voice-check.md). Commit the regenerated worklist;
CI fails if it is stale or if any rule is broken outright:

```bash
npm run check:voice       # regenerate docs/voice-check.md
npm run check:voice:ci    # strict: exit 1 on any "fix" finding
npm run check             # sources + catalog + voice, what `build` runs first
```

Citations are re-fetched weekly by the `Citation links` workflow (and on
demand with `npm run check:links`); a 404, a DNS failure, or a redirect to a
search page fails the run.

## Develop

Use Node 22 with the npm version pinned in `package.json` to match CI.
Python 3 runs the production crawl.

```bash
npm ci --strict-allow-scripts
npm run dev
```

## Test

Unit tests for the catalog helpers (evidence floor, snapshot, card projection,
categories, related entries) run on Node's test runner via `tsx`:

```bash
npm test
```

## Build

```bash
npm run build && npm start
```

The build runs structured data, commerce, source, catalog, review, supersession and voice checks before Next.js. CI also checks worklist drift, tests, types, lint and the production crawl. Run `npm run check:graph` after building to reproduce the crawl.

## Dependency and release checks

- Review Dependabot PRs for GitHub Actions and npm weekly. Verify action commit pins against their upstream releases. Review lockfile changes and any new install scripts before changing `allowScripts`. Keep the npm pin in CI in sync with `packageManager`.
- Before merging, check the PR’s **Catalog, voice, types, build** result and review the preview for affected routes, citations and canonical URLs. Run `npm run check:links` for citation changes. The scheduled link check reports external availability separately.
- For a Vercel release, verify the deployment matches the reviewed commit. Check the affected pages and sitemap after release. If a regression reaches production, restore the previous known-good deployment and revert the faulty change through a PR.
