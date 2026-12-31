# peptides.info

[Peptides.info](https://peptides.info) is an independent reference for peptide research. Each monograph connects individual claims to evidence tiers and source records. A tier describes the evidence behind a claim. A well-designed trial can still have a negative result.

[Read the methodology](https://peptides.info/methodology) · [Report a correction](https://github.com/Twenty-Residues/peptides/issues/new?template=correction.yml) · [Contribute](CONTRIBUTING.md)

## Run locally

Use Node 24, the npm version pinned in [package.json](package.json), and Python 3 for the production crawl. From the repository root, run the following commands and open [localhost:3000](http://localhost:3000).

```bash
npm ci --strict-allow-scripts
npm run dev
```

## Where to make a change

The site uses Next.js 16, TypeScript and Tailwind CSS v4. The [App Router](src/app) serves the catalog, comparison index, news, methodology and dataset routes. The [Pages Router](src/pages) serves individual monographs and comparisons, study records and price pages.

| Task | Files |
| --- | --- |
| Edit monograph claims, references, regulatory summaries or changelogs | [Peptides](src/lib/peptides.ts) and [evidence tiers](src/lib/evidence.tsx) |
| Maintain molecular identity, sequence figures or experimental plates | [Molecular records](src/lib/molecular-records.ts) and [figure provenance](docs/molecular-architecture.md) |
| Check the evidence summary shown across pages | [Glances](src/lib/glances.ts) and [excerpt resolution](src/lib/resolve-glance.ts) |
| Record news and its effect on existing claims | [News](src/lib/news.ts) and [supersession checks](src/lib/supersession.ts) |
| Edit comparison narratives, difference rows or FAQs | [Pair narratives](data/reviews.ts), [comparisons](src/lib/comparisons.ts) and [source lookup](data/sources.ts) |
| Maintain study and regional records | [Structured records](data/records.json), [study coverage](data/studies.ts) and [regional validation](data/regions.ts) |
| Trace how records reach pages | [Catalog assembly](data/catalog.ts), [comparison projection](data/comparison.ts) and [data contract](DATA_CONTRACT.md) |
| Change discovery or search | [Index](src/lib/search.ts), [synonyms](src/lib/synonyms.ts), [scoring](src/lib/searchScoring.ts) and [sitemap](src/app/sitemap.ts) |

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm run check:graph
```

The production build runs `npm run check` before Next.js. This validates structured records, commerce rules, fixed citations, the catalog, review freshness, supersession and voice. The crawl needs a successful production build. Use `npm start` to inspect it locally.

[CI](.github/workflows/ci.yml) also checks generated worklists. See [contribution standards](CONTRIBUTING.md) for regeneration and review requirements. The [weekly citation workflow](.github/workflows/links.yml) runs separately because it contacts external publishers.

## Dataset and licensing

The [dataset page](https://peptides.info/data) offers claims in JSON and CSV, plus monographs and news in JSON. [Dataset helpers](src/lib/dataset.ts) derive these downloads from the editorial records. Use the JSON header’s `version` and `citation` fields when citing a release.

The published dataset carries [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Twenty Residues, link to the dataset and license, and indicate any changes. This grant covers the published dataset. The repository currently has no separate software license. Check the rights for third-party material with its publisher.

## Dependency and release checks

- Review Dependabot PRs for GitHub Actions and npm weekly. Verify action commit pins against their upstream releases. Review lockfile changes and any new install scripts before changing `allowScripts`. Keep the npm pin in CI in sync with `packageManager`.
- Before merging, check the PR’s **Catalog, voice, types, build** result and review the preview for affected routes, citations and canonical URLs. Run `npm run check:links` for citation changes. The scheduled link check reports external availability separately.
- For a Vercel release, verify the deployment matches the reviewed commit. Check the affected pages and sitemap after release. If a regression reaches production, restore the previous known-good deployment and revert the faulty change through a PR.
