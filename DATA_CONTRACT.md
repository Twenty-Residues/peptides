# peptides.info data contract

Phase 1C draft • Repository snapshot [f9f3f8b](https://github.com/Twenty-Residues/peptides/tree/f9f3f8b9efa5015d7cdb4a6af4e0b40fbfa3ad9b) • Implementation review

**Scope.** Structured research and commerce data can be reviewed in the repository. Publication, affiliate disclosures and tracking remain separate decisions. Sections 1–6 record the pre-migration baseline.

## 1. Current model

Next.js App Router reads hand-maintained TypeScript arrays. There are no database tables, CMS collections, MDX monographs or inbound JSON content feeds in this checkout. Counts below come from loading the catalog and inspecting the comparison records. They describe coverage, not independent verification of the studies.

| Source under `src/lib/` | Stored shape and relationships |
|---|---|
| [peptides.ts](src/lib/peptides.ts) | 32 Peptides keyed by slug. Required fields are slug, name, class, hook, summary, tags[], claims[] and reviewed. Optional fields are aka[], mechanism, sequence, regulatory, safety[], faqs[], openQuestions[], reviewedBy, updated, supersededBy and changelog[]. The 52 aka strings are distinct by exact match. |
| Embedded records | Claim has text, tier (1–4), optional kind (efficacy by default or regulatory), source and supersededBy. Regulatory has status (approved, approved-abroad, research-only, withdrawn), detail and optional source. Sequence has residues, optional note and source. Safety has text and optional source. FAQ has q and a. |
| Provenance | Source has label and href. Across claims, safety, sequence and regulatory entries, 179 citation occurrences point to 83 distinct literal URLs. Supersession has href and note. Change log entries have date and note. Reviewer has name and credential. No named medical reviewers are populated. |
| [comparisons.ts](src/lib/comparisons.ts) | Seven records with slug, ordered pair of monograph slugs, hook, summary, verdict, differences[], optional faqs[] and updated. Each difference has aspect, a, b and optional source. Most references resolve by a label fragment via fromCatalog. A direct trial citation also exists. |
| [news.ts](src/lib/news.ts) | NewsStory has slug, title, optional shortTitle, dek, category, published, optional updated, status, documented[], notEstablished[], wouldChange, openQuestion, compounds[] (slugs), optional newsReflected by slug, sources[] and optional changelog[]. News sources add grade and free-text kind. |
| [categories.ts](src/lib/categories.ts), [synonyms.ts](src/lib/synonyms.ts) | Categories have slug, label, blurb and tags[]. Search terms map to multiple slugs. A goal such as weight loss cannot serve as a unique alias. |

[dataset.ts](src/lib/dataset.ts) derives CC BY 4.0 downloads. JSON wraps data[] with dataset, version, generated, license, citation, methodology and rows (count). The public interfaces are:

- `/data/claims.json` and `/data/claims.csv` expose 82 rows with peptide, peptide_name, claim, tier, kind, source_label, source_url, updated and page.
- `/data/peptides.json` exposes slug, name, aka, class, categories, regulatory_status, evidence_floor, human_claims, total_claims, references, sequence, open_questions, updated and page.
- `/data/news.json` exposes slug, title, category, published, updated, status, compounds, documented, not_established, would_change, open_question, sources (grade, kind, label, url) and page.

## 2. Authorship and rendering

Editors write the narrative, claim tiers, references and dates in the arrays. [Monographs](src/app/peptides/%5Bslug%5D/page.tsx) and [pairs](src/app/compare/%5Bslug%5D/page.tsx) enumerate slugs with generateStaticParams. The templates derive reference numbering and render the authored copy. Snapshot counts and evidence floors are computed. Editorial rechecking moves reviewed, substantive changes move updated, and only the latter affects sitemap modification dates. A medical review requires a named reviewer.

## 3. Numeric evidence

| Existing evidence | Migration constraint |
|---|---|
| Claim tiers and derived counts are numbers. Trial outcomes, percentages, participant counts and time spans are prose. Half-life appears in hours and days, sometimes as an approximate range (peptides.ts lines 677 and 780). | Preserve uncertainty and context. A scalar would lose the range. |
| News reports trial arms in mg alongside outcomes in percent and follow-up in weeks (news.ts lines 415–417 and 514). No structured regimen, formulation or preparation rows exist. | Recheck the fixed record before extracting anything. Follow-up need not equal treatment duration. |
| No offer amounts, currencies, vial inventory, assay percentages or COA records in the catalog. News includes legal monetary amounts and qualitative purity caveats. | No price or purity backfill is available. A COA link alone establishes no numeric result. |

Seven entries lack Tier 1–2 efficacy claims — bpc-157, tb-500, kpv, epithalon, selank, semax and dihexa. This does **not** establish absence of human studies. For example, the BPC-157 safety text mentions a human pilot. The other 21 entries still require row-level verification.

## 4. Outbound links and tracking

The two templates link directly to fixed references with `rel="noopener noreferrer"`. [Layout](src/app/layout.tsx) mounts Vercel Analytics for page visits. There is no vendor redirect, affiliate tagging, offer feed or outbound_click event. The [homepage](src/app/page.tsx) and [privacy page](src/app/privacy/page.tsx) expressly disavow affiliate links.

[check-commerce.mjs](scripts/check-commerce.mjs) checks tracked text for listed vendor names and domains and storefront patterns, including fixtures and docs. It also scans src/ and public/ for tracking parameters, sales and preparation language and dose instructions. Both npm run build (via check) and [CI](.github/workflows/ci.yml) enforce it. Moving files alone cannot reconcile the conflict.

## 5. Route ownership

| Requested surface | Current owner and consequence |
|---|---|
| /compare/{a}-vs-{b} | Direct collision with /compare/[slug] for every existing pair. Extend the current loader and template. Preserve the seven URLs, pair order, canonicals and inbound links. Reject duplicate reversed pairs. |
| /{compound}/dosage | No current match for the 32 slugs. Monographs live at /peptides/[slug]. Reserve existing root segments (peptides, compare, regulatory, news, data, map, about, methodology, privacy, terms, glossary, guides, stacks, jurisdictions, retractions) and prices. A future /compare/dosage, for example, falls under the existing pair route. |
| /prices | Synthesis cost page (general list-price ranges). /prices/{compound} is retired and returns 404. Keep the segment reserved. |
| Jurisdictions, categories and related links | Extend /peptides/[slug]. Current category links use /peptides?category={slug}. /compare is a grouped index. related.ts returns up to three entries. |

Keep /news/[slug], /news/feed.xml, downloads and metadata routes intact. [sitemap.ts](src/app/sitemap.ts) enumerates content explicitly. Add only published URLs, then check actual HTML links independently of sitemap membership.

## 6. Proposed migration

1. Capture the current URL set, ordered pairs, citation destinations, export rows and editorial dates as regression fixtures. Compare generated exports without the changing generated date.
2. Use typed JSON with build-time validation for the static catalog. Join by current slug during migration. Keep authored narrative, safety, FAQs, sequences, change history and supersession links in TypeScript. Derive shared fields from one owner and compare outputs before switching reads. No template changes in 1A.
3. Map name, slug, aka, class and mechanism to their compound counterparts. Carry regulatory detail separately. Preserve editor and medical review semantics. Group identical citation URLs for review while retaining display labels and claim links. Verify source kind, bibliographic fields and identifiers against records. Replace fragile fragment lookups only after confirming identical targets.
4. Inventory all seven pairs against the new criteria. Retain their prose and citations. Do not infer costs, eligibility, legal status, RUO flags or missing values from tags. Show “not verified” for gaps. Keep proposed vendor data outside the existing public export contract pending licensing review.
5. Run data:validate through both npm run check and the explicit CI sequence before next build. Keep existing checks. Gate the switch on parity and negative fixtures. Until then the current arrays remain the rollback source.

## 1A implementation contract

Run `npm run data:validate` from the repository root. The same command runs first in `npm run check` (and therefore `npm run build`) and explicitly in CI before Next.js builds. `npm test` exercises negative fixtures with an injected clock. No database, network requests or credentials are required by the validator.

[records.json](data/records.json) holds eight arrays of supplemental records. [schema.ts](data/schema.ts) validates unknown JSON and infers the corresponding TypeScript type. [catalog.ts](data/catalog.ts) joins the arrays with existing content in memory on each run. Empty arrays mean no additional verified records. The migration yields 28 compound identities and 84 distinct citation URLs, including one direct comparison citation. It leaves page reads and public downloads unchanged.

### Field dictionary

Every row requires a table-local unique string **id** (letters, digits, underscore, period, colon or hyphen). Foreign keys refer to those IDs. Slugs use lowercase ASCII letters and digits separated by single hyphens. Text must contain non-whitespace characters. A question mark below permits null or omission, both read as null and displayed as “not verified” where applicable. Other fields are required. Unknown keys fail. Dates use real YYYY-MM-DD calendar dates. Numeric fields must be finite.

| Collection | Fields beyond id |
|---|---|
| compounds | slug, name, aliases (text array), class, mechanism_summary? (text), half_life? (source wording including units and range), molecular_weight? (positive number in Da), cas? (text), pubchem_id? (positive integer CID), ruo_only? (boolean), regulatory_state? (catalog status), updated_at?, reviewed_at?, medically_reviewed_at?, reviewer?. |
| sources | kind? (label, rct, meta_analysis, animal, in_vitro, registry, monograph or price_list), title?, authors?, journal? (text), year? (positive integer), url (unique fixed HTTPS record), doi? (text), retrieved_at? (date). A missing kind preserves an unclassified reference. Original labels remain at citation sites. |
| dose_rows | compound_id, route (text), dose_low and dose_high (positive numbers in the recorded unit, low ≤ high), unit (literal text), basis (per_day, per_week, per_kg, single or cycle), frequency? (text, required for per_day), duration? (text), population (text), source_id, confidence (unverified, single_source, corroborated or contested), verified_at? (date). No automatic unit or basis conversion. |
| reconstitution | compound_id, vial_mg and diluent_ml (positive numbers), diluent (text), resulting_mg_per_ml (positive recorded concentration), notes? (text), source_id. Source review must establish the final volume before deriving a concentration. |
| price_ranges | category (catalog or custom), item (text), basis (per_mg, per_residue or per_peptide), low and high (positive, low ≤ high), currency (ISO 4217 code), purity?, scale?, length?, note? (text), source_id (a price_list source), observed_at (date, not in the future). No compound_id: a range never prices a compound reviewed on the site. |
| comparisons | slug, compound_a, compound_b, compound_c?, compound_d? (distinct compound IDs in URL order, D requires C), differentiators (object below), authored_by (text), updated_at?, reviewed_at?, medically_reviewed_at?, reviewer?. |
| jurisdictions | region (US, UK, EU, AU or CA), compound_id, status (unscheduled, prescription, ruo_only, banned or unknown), citation_url (fixed HTTPS record or regulator database for inconclusive reviews), checked_at (date), detail (product scope or historical context). One current row per compound and region. |

Every structured comparison requires all eight differentiators. **overlap_score** is numeric from 0 to 100 inclusive. **mechanism_divergence**, **dose_divergence**, **evidence_delta**, **half_life_delta**, **stacking_notes**, **choose_a_if** and **choose_b_if** require nonblank prose. Missing measurements use the explicit value “Not verified”. Zero is a measurement and cannot stand for an unknown.

### Validation and migration boundaries

- [Source lookup](data/sources.ts) resolves complete PubMed, PMC, registry and UniProt identifiers against the supplied records. Product documents use the existing URL-derived source ID. When replacing a document, verify the product, formulation and cited claims before updating its ID with `sourceId(exactUrl)`. Preserve separate keys for distinct formulations. The historical inventory above describes the former label lookup.

- For compounds and comparisons, `updated_at` records a substantive edit, `reviewed_at` an editorial check, and `medically_reviewed_at` a qualified medical review. Each is an ISO date or null. Comparison consumers must now accept null in `reviewed_at`. Never substitute a modification date or a member monograph’s review. A medical review requires a documented name, credential and date in `reviewedBy`. Only the name populates `reviewer`. Monographs still require editorial sign-off.
- The byline shows each documented event separately. JSON-LD pairs the most recent review with its reviewer, preferring the named medical reviewer on the same day. Only explicit edits populate modification metadata.
- Catalog IDs initially equal their slugs. Enrichment rows with that ID must exactly match the editorial name, slug, aliases, class, mechanism, status, review date and reviewer. Renames require an explicit ID and link migration. Existing citation IDs are ref- plus the first 20 hex characters of SHA-256 of the unchanged URL. Use sourceId(url) for enrichment. Search paths and term queries fail the fixed record check. Live availability and scientific accuracy require separate review.
- [validate.ts](data/validate.ts) checks every relationship, duplicate ID, repeated source URL and slug collision. Compound names, aliases and slug lookups use Unicode NFKC, lower case and collapsed whitespace. Name and slug may coincide on one row. Aliases cannot repeat. Root routes listed above remain reserved.
- A price range observed more than 365 days ago warns, and the page marks it. A future observation date fails.
- Comparison slugs join member slugs with -vs-. Reordering an existing set fails. All published pairs require structured records.
- [similarity.ts](data/similarity.ts) compares pages within each template. It uses normalized lowercase Unicode letter/digit tokens, overlapping trigrams and cosine of raw counts. Short bodies use the whole token sequence. Empty bodies fail. Scores above 0.6 fail with both slugs. Monographs include hook, summary, mechanism, sequence note, regulatory detail, claims, safety, FAQs and open questions. Pairs use hook, summary, differences, FAQs and the four authored differentiators (mechanism, combination, and the two focus lines); generated dose, half-life and tier lines are excluded because pairs sharing a compound repeat them. Shared navigation, bylines and citations are excluded. Add body extractors when new templates ship.

## 1B publication rules

The static Pages Router route at `/[compound]/dosage` keeps research tables in the initial HTML. The existing App Router serves the monographs. Only the selected page’s rows and references enter page props. Native anchors, visible table headers, mobile field labels and dates work without client scripts. The sitemap and monographs link all 32 URLs. A breadcrumb is always present. Dataset markup requires numeric rows. FAQ content and FAQPage markup are intentionally deferred until query data is available.

[studies.ts](data/studies.ts) holds reviewed, source-linked notes. **Established** requires a verified pivotal or label record. **Limited** includes small studies, indirect or incomplete human evidence and trials without sufficient details for a row. **No verified human evidence** concerns administered amounts in this review, including cases where only preclinical results or endogenous levels are available. None of these states establishes approval, safety or efficacy. A human pilot cannot substitute for an eligible randomized trial. The 1B release contains 41 numeric records across 16 entries and 12 evidence reviews without numeric rows. Do not pad these reviews with inferred amounts.

Additional fields and checks:

- Verified dose_rows require study (arm or formulation label), tier (1 or 2 for human, 3 for preclinical), verified_at (calendar date no later than validation) and a classified source. The date records extraction review, separate from medical signoff. Unverified rows stay hidden. Human rows require label, rct or meta_analysis. A preclinical paper covering two models can specify model (animal or in_vitro) on each row. A clinical source cannot override its group.
- A distinct second_source_id in the same group is mandatory for contested and corroborated results. Corroboration can mean a label and a publication documenting the same trial. It does not imply independent replication. Contested rows show the warning and both records. Unresolvable route conflicts, including the two descriptions in the Dihexa mouse paper, stay in the review text.
- The unit stays in source form. Micrograms (mcg, µg, μg, microg) normalize to mg for display. The per_kg basis retains its denominator and a separate frequency. The single basis denotes an individual event. Concentration is a separate basis for %, mass per mL, nM or μM. IU remains flagged without a verified substance-specific conversion. A target arm does not imply constant exposure during escalation.
- Each reconstitution row requires a formulation name and an official label. Different products remain separate. Different diluents for the same named product and vial strength trigger a warning on both records. The label supplies final concentration, since added diluent may differ from final volume.
- checkCoverage applies the same similarity threshold within dosage pages using review text and variable table contents. The scheduled link check includes structured sources. The research tables carry no vendor links or personalized recommendations.

## 1C synthesis cost page

Retired 2026-12-22: the per-compound vendor price matrix, the vendors and offers arrays, the import script, feeds and overrides, the outbound click event, and the comparison cost field. The site takes no referral fees and publishes no seller offers.

[/prices](src/pages/prices/index.tsx) now shows general list-price ranges for **catalog peptides** (stock reference peptides in fixed packs) and **custom synthesis** (made to order from a sequence), with a short qualitative guide to what moves the price.

- Each row in `price_ranges` cites a `price_list` source: a supplier's published price list, read on `observed_at`. Record the conditions the list states (purity, scale, length). Leave a condition null rather than guessing.
- Ranges never name or price a compound reviewed on the site, and never come from a seller on the commerce denylist (the commerce check scans records.json).
- With no ranges the page renders with `noindex` and nothing links to it. The home page, therapy map and sitemap link to it once a range exists.
- Rows over a year old stay visible and are marked. Replace them with a fresh reading rather than editing the date.

## Phase 1D comparison pages

[Reviews](data/reviews.ts) select ordered pairs, including the seven existing URLs. One side may be a comparator, under the rules in Editorial record kinds. Each has a distinct research question, a 40–80 word introduction and fixed source records. Shared uses include specific study endpoints and mechanistic questions. They do not imply approved indications, efficacy or identical study populations. The TB-500 tendon study uses ambiguous terminology and the page flags the unresolved molecular identity.

[Comparison data](data/comparison.ts) derives the rounded overlap percentage from the intersection divided by the union of the two topic sets. At least two topics must match. The four-tier scale uses each monograph’s strongest efficacy claim. The study rows preserve route, basis and frequency and exclude unverified and preclinical amounts. Half-lives link to a label or pharmacokinetic study. Missing values on either side suppress the corresponding paired difference.

## Phase 1E regional medicine status

[Monographs](src/pages/peptides/%5Bslug%5D.tsx) render on the server. A valid region query takes priority over the Vercel country header. GB selects the UK, the 27 member states select the EU, and unsupported or missing countries fall back to the US. A native GET form updates the current page without storing location. All variants share the original canonical and use private, non-cacheable HTML.

The December 16, 2026 review covers 28 compounds across five regions. A prescription entry identifies a specific authorized medicine or family of products. It makes no claim about research material, compounding, import rules or current supply. Unknown means the review could not confirm a current classification. A registry link identifies where the search was performed. A discontinued listing, cancellation or withdrawn application does not by itself establish a prohibition.

- US review used FDA Orange Book ingredient and product files, FDA labels and the DailyMed Egrifta WR record.
- UK review used the MHRA substance index and MHRA guidance on licensed GLP-1 medicines. The Scenesse index listing alone did not verify its UK supply category.
- EU review used EMA medicine data and product records for centralized authorizations. National decisions can differ.
- Australia review used TGA public ARTG searches and the poison schedule in each linked product summary.
- Canada review joined Health Canada Drug Product Database ingredients, products, status and schedules by drug code and checked individual product records.

For updates, search the compound and relevant aliases, verify the local product and classification, then update only the rows checked. Store a fixed official record for confirmed classifications and the relevant register or historical record for unresolved ones. The data check enforces all five regions per compound, local citation hosts, product scope and dates. Scheduled link checks include these citations.

## Phase 1F link graph

Run `npm run build` followed by `npm run check:graph` from the repository root with Python 3 available. CI runs the graph check after building. The check starts a local production server, compares sitemap locations with the route and catalog inventory, and parses HTML anchors without executing client code. Only the home page starts at depth zero. Breadth-first traversal counts the fewest clicks to each page. A group of pages linking only to one another still fails. The eight category filters count as separate navigation steps and are checked against catalog membership. Downloads, feeds and external links are outside the content graph.

Monographs show three connections ranked by matching class, selected biological tags, research questions, browse categories and structural families. Regulatory labels and evidence tiers confer no points. Every category link and its comparison anchor must resolve. Each existing pair must link in both directions with both members. Every covered compound must link to its matrix, and the first verified listing activates the matrix link on home. The crawl checks visible and structured breadcrumbs on all dynamic content templates. Missing routes, disconnected pages, paths beyond four clicks and incomplete required links fail CI.

See the [link audit and next ten candidates](docs/tier-1-link-audit.md) for measured coverage and editorial priorities.

## Editorial record kinds

[kinds.ts](data/kinds.ts) defines six record kinds and the check for monograph contraindications. Records are typed modules in `src/data/<kind>/`. `loadEditorial` in [catalog.ts](data/catalog.ts) validates and projects them. They stay outside [records.json](data/records.json), so the tables, the public exports and their counts do not change. `npm run data:validate` checks both.

Every record has a slug, a status (draft or published) and optional `updated` and `reviewed` dates. A draft is validated but never routed or listed. A published record needs an editorial review no older than its last update.

| Kind | Rule |
|---|---|
| glossary | A one-line definition of 30 words or fewer. No tier: a definition is not a claim. A term or alias can name only one entry. |
| guides | Sections with unique ids. A paragraph's source is null only when the text makes no claim about the evidence. |
| stacks | At least two catalog compounds and a nonempty evidence gap. The tier is derived, never authored: the weakest of the members' current best tiers. A member with no tier leaves the stack without one. |
| jurisdictions | A rule or register in one region, with a source for every fact and the date an editor last read it. The per-compound regional status stays in records.json. |
| register | Publication notices. Monograph notices in glances.ts feed it automatically. An authored entry covers only a notice no monograph carries. The affected paper is never its own notice. |
| comparators | A treatment outside the catalog that one comparison page needs. It has a name, a type (drug, supplement or procedure), a plain description, research topics and sourced findings. It has no page, tier or study amounts. |

**Comparators.** A comparator exists only as the second side of a comparison. The first side is always a catalog peptide. The pair must share at least two research topics.

Each finding cites a PMID, PMCID, DOI, NCT or label URL and names its study type in words. Comparators carry no tier because the Standard grades peptide claims. The page says so.

The page must state whether any cited study tested the two directly. A study of a drug class or group of procedures must be described as that, never as a result for one member.

The page never says which treatment to choose. It gives no amounts, schedules or prices for the comparator.

A comparator starts as a draft. Its comparison stays unrouted and unlisted until the comparator is published, which requires an editorial review no older than its last update. Comparators stay outside records.json, the compound count and the public exports.

**Contraindications.** An optional block on the monograph. Each row has a basis (label, trial-exclusion, reported-harm or unresolved) and a source. Leave the block unset until it is reviewed. An empty list fails. The monograph shows it at the top of the safety section.

**Citation markers.** Where a record is still to be found, the source is the string `[CITATION NEEDED: <what to find>]`. It must name the missing record. In contraindications, a marker requires the unresolved basis, and the unresolved basis requires a marker. `node scripts/ledger.mjs` turns each marker into a work unit.

## D1B monograph summaries

All 32 monographs have an [Evidence at a glance record](src/lib/glances.ts). The build checks for exactly one record per catalog slug. A missing record at request time still falls back to the four-cell snapshot. The Pages Router resolves the selected entry in getServerSideProps and uses React to escape and render static markup for either layout. No editor records enter the search index or card data. The summaries condense the existing record and retain its editorial date. A substantive finding still belongs in the monograph first, with its source, dates and change log.

Each line identifies a claim, safety passage or regulatory detail by origin, catalog sourceId and a unique excerpt. Use sourceId on the exact record URL. The [resolver](src/lib/resolve-glance.ts) requires the same editorial review day, excludes superseded support and derives numbers in first-citation order. A registered trial requires its matching NCT record. A reported trial requires human claim support. Publication notices must cite a record separate from the affected paper. The build runs these checks through data:validate. On a mismatch at request time the page logs the error and keeps the original snapshot.

Editors must check population, product, endpoint, follow-up and the meaning of each excerpt. A tier alone cannot distinguish endogenous measurements from treatment or a protocol from results. A human safety report can coexist with zero Tier 1–2 claims. Use the unverified trial state to name the specific question the cited evidence leaves unanswered. For example, the oral AOD-9604 safety study cannot establish a weight loss benefit over placebo. Keep label guidance, observed findings, eligibility exclusions and uncertainty distinct. Local medicine status always comes from the selected jurisdiction. Additional regulatory context appears only in its named region. An unknown classification does not imply a prohibition. Recheck registry results, labels and notices before advancing reviewedWith.

## D2A comparison index

The [comparison index](src/app/compare/page.tsx) resolves each [row](src/lib/compare.ts) once at build time and reuses it in all matching categories. The D1 record owns the wording, research basis, registry details and publication history. The strict resolver checks all dimensions. Compare renders the human research, trial findings and notices in full. Each source number links to the corresponding monograph reference in the same build. The name, editorial review date, review reminder and regulatory history come from that monograph. The status link opens its regional section.

Compute the strongest tier and the Tier 1–2 count used for sorting from nonregulatory claims after excluding superseded claims and sources identified as retracted. An empty set has no badge. Keep the full list for citation numbering. A concern or correction stays beside the affected evidence. A retracted paper cannot support a finding. Keep the correction to TESTS separate from the supersession of ETASS. This rule is local to Compare. Shared snapshots, exports and head-to-head pages retain their existing counts.

The build still rejects missing or invalid D1 records and superseded entries. Defensive rendering places unavailable entries last, showing identity and either a replacement link or an unavailable message. No second editorial dataset, client-side resolver or regional inference is involved.

## D3A discovery cards

[Discovery cards](src/lib/discovery.ts) project current Compare evidence on the server. Full catalog cards pair the human research line with the trial line. Compact cards show a complete trial line or the human line when the trial needs more context. Publication notices take precedence on both layouts. Review the compact selection whenever changing a D1 line. The catalog keeps the original hook, aliases and tags for matching. No support excerpts or source records are required by the card renderer.

Keep the relative monograph link and direct status footer for generated sequence previews. Check the preview palette against the current tier after any supersession. Exports use their existing projections.

## D3B live search

The server builds peptide subtitles from D1. Publication notices take priority, then observational research, then trial registration. A registration alone says nothing about results. For intervention reports with an unresolved question, editors can select a more specific searchCue when the cited record supports it. Recheck that choice with the monograph. The badge uses the current Compare tier. The search index keeps the original hook in keywords. Only the subtitle and tier strings reach the existing display slots. Search scoring, nonpeptide entries and sequence previews are independent of these subtitles.

## D4A1 and D4B selected evidence history

[History selections](src/lib/evidence-history.ts) promote one existing changelog note per monograph by stable, slug-local ID. The changelog owns the date and original text. IDs also identify earlier notes corrected by the selected change. Keep authored order within a day. A registry review records what editors checked at the time. It does not imply a recruitment change.

The optional `fields` list selects complete D1 passages in reading order. Choose the relevant population, trial, long-term uncertainty, reproductive health or interaction text for the change. A registry review must include the trial passage. The default is the trial passage, except for a publication notice entry which shows only the notices.

The server resolves the selected D1 passages and every notice, then maps exact source IDs to this build’s monograph references. The earlier ETASS claim links to its replacement. The excluded LL-37 study stays outside the reference list. Recheck labels and summaries whenever their source or passage changes. Never use a date or array index as identity.

Data validation rejects broken history. At request time a mismatch leaves the existing byline, correction link and original archive available. History does not set review dates or change claim tiers.

## Monograph export provenance

`/data/peptides.json` retains `regulatory_status` and adds `regulatory_detail`, `regulatory_source_label` and `regulatory_source_url`. All four fields come from the same monograph’s `regulatory` record. Missing values serialize as `null`. Read the detail for product and jurisdiction limits before interpreting a status. Regional classifications remain separate.

In each row, `updated` records the last substantive content change and `editorially_reviewed_at` records the editorial check. A separate `medical_review` object contains the named reviewer’s `name`, `credential` and `date` only when a medical review is recorded and passes the existing review checks. Missing dates and absent medical reviews are null. Review dates do not set the dataset version.

Each monograph also has a `publication_notices` array. Each entry gives the notice `kind` (concern, correction or retraction), editorial `text`, the original paper’s `affected_url` and the notice’s supporting `source_urls`. An empty array means the monograph has no recorded notices.

The top-level evidence fields preserve the full monograph history. `current_evidence` gives the comparison page’s `evidence_floor`, `human_claims` (tiers 1–2) and `total_claims`. These count efficacy claims, including negative findings, and exclude regulatory claims, superseded claims and claims citing retracted papers. A higher evidence grade does not imply benefit. An unavailable or superseded monograph has `current_evidence: null`.

## Claim export history

`/data/claims.json` and `/data/claims.csv` retain historical claims with their original tiers and sources. When a claim has a `supersededBy` record, `superseded_by_url` links to the newer record and `supersession_note` explains what changed. Otherwise these fields are null in JSON and empty in CSV. An empty field does not establish that a claim is current. Monograph claim counts include historical efficacy claims, while comparison rankings exclude superseded claims.

## F1 sequence anatomy

The [anatomy guide](src/lib/anatomy.tsx) uses the monograph’s existing server-rendered strip. Number linear residues from one within the displayed chain, excluding terminal groups. Preserve D prefixes, modified residues and grouped runs. The explanations describe residue chemistry, not clinical effects. For the eight reviewed schematics, use only documented sites with the diagram’s numbering. A changed source or unsupported description leaves the text and note in place without a guide. Keep the controls out of cards, search and catalog data.

## E2 selected evidence timelines

The [timeline records](src/lib/evidence-timeline.ts) add source dates to semaglutide, thymosin alpha-1, Dihexa, retatrutide, bremelanotide and BPC-157. E2C1 adds tirzepatide, liraglutide, cagrilintide, afamelanotide and tesamorelin. Keep same-month publications distinct by source. Resolve each product label by its pinned URL and use its revision month. Match safety passages against their exact references. For a trial registration, use the first public posting date and keep the dated editorial status check separate from recruitment and study start. Use the [date verification table](docs/evidence-timeline.md) for precision and provenance. Source keys identify events within a monograph. Resolve references on the server after D4 validation. Link a superseded claim to its replacement and a journal notice to the exact affected paper. Retain the notice on the original row. The retracted mechanism paper is historical only.

The page receives static history markup and archive metadata. All 32 monographs have timelines. Keep the original D4 card when timeline validation fails at request time. Preserve the archive, correction anchor and editorial dates. Recheck the entry’s date in [review-locks.ts](src/lib/review-locks.ts) when updating the monograph.

### E2C5 LL-37 correction

Render the exclusion link in both the timeline and fallback layouts, outside the list of evidence. The December 15 archive note links back to the December 20 correction. Keep the ILP100-Topical registry outside the LL-37 bibliography and timeline. Preserve the overall venous ulcer result before the later subgroup finding. Distinguish granulation tissue from complete closure in the diabetic foot ulcer study.

### E2C4 publication dates and evidence limits

Use the journal citation year for the six publication-only timelines. Pin both 2006 CJC-1295 papers separately and resolve the oral AOD-9604 safety report by its exact DOI URL. Preserve species, comparator and formulation in the headings where relevant. Distinguish synthetic Epitalon from Epithalamin and the Selank study in patients from the diazepam experiment in rats.

### E2C2 endocrine and regulatory timelines

Ipamorelin, sermorelin, GHRP-2, GHRP-6 and hexarelin use the same server-rendered history. Keep the Geref determination distinct from the withdrawal date. Only use the shared FDA listing date for verified substance rows, pinned to an exact safety passage for each compound. Keep diagnostic responses separate from clinical outcomes.

### E2C3 registry dates

Use ClinicalTrials.gov `studyFirstPostDateStruct` for a **Registry posting** and `resultsFirstPostDateStruct` for **Registry results**. Require an actual date and a matching active claim for the exact study. ARISE-3 uses the latter. Keep status at editorial review separate from the posting date. Preserve the distinction between full-length thymosin β4, TB-500 and its breakdown products.

## E1 study maps

The [study map](src/lib/study-map.ts) replaces the first two rows of the monograph overview for retatrutide, MOTS-c and Dihexa. It resolves current claim excerpts against fixed source records and reuses the cited D1 passages. Dihexa’s two journal notices appear as separate rows ahead of the independent study. Never present an affected paper as a new result. A registry entry cannot stand in for a treatment outcome.

E1B adds semaglutide, tirzepatide, bremelanotide, BPC-157 and cagrilintide. Keep SELECT’s relative risk separate from STEP weight outcomes. Treat continuation and withdrawal as groups within SURMOUNT-4. Keep RECONNECT’s desire and distress scales separate from the secondary event count. Distinguish BPC-157 animal findings from human reports and registered trials. Attribute the REDEFINE 1 combination result to both drugs together.

E1C pairs the remaining 20 [study contexts](src/lib/study-context.ts) with the two resolved D1 passages. The takeaway cites the union of their sources and any correction. Keep the BMJ correction ahead of TESTS. Preserve registry and preclinical labels even when the catalog includes human evidence for a different compound.

Recheck the populations, endpoints, study status and notice targets when reviewing a map. The map has an independent review lock. Data validation rejects missing, stale, superseded or ambiguous supporting records. A map mismatch at request time retains the standard D1 layout when D1 is valid. Only static markup enters the existing research HTML field.

## D3C1 monograph social images

[Monograph previews](src/lib/monograph-preview.ts) supply the App Router PNG and the Pages Router image alt text. Use the D3B cue and a complete compact passage. The human research line takes priority where the trial needs context or the observation concerns endogenous levels. All publication notices take priority over both. Review the selection and actual 1200 × 630 output after a change to D1. Recheck passages over 140 characters before changing the test limit. Never truncate a qualification.

Show the strongest current Compare claim tier separately from regulatory history. Suppress both and the cue for missing, stale or superseded records. Keep ordinary descriptions, social descriptions, structured data and canonical URLs independent of this image change.

## OPEN QUESTIONS

1. Before publishing 1C, obtain verified per-SKU feeds from the approved sources, confirm reuse rights, shipping and tax treatment, refresh ownership and any additional vendor approvals. Who can supply the third eligible vendor?
2. Field performance needs production traffic. Local checks use a cold Chromium page, a 390 × 844 viewport and the gzipped external scripts actually fetched.

## Ranked backlog

Execution follows 1A through 1F, one PR each, at most 15 files per PR. Rank measures priority within that constraint. Impact (I) runs from 1 for a narrow improvement to 5 for a release dependency. Confidence (C) estimates feasibility given current evidence. Effort (E) is relative work in points. Score = I × C ÷ E. These are planning estimates, with phase order breaking ties.

| Rank | Phase | Deliverable and check | I | C | E | Score |
|---:|:---:|---|---:|---:|---:|---:|
| 1 | 1A | Resolve policy and schema decisions, document every field and rule | 5 | 0.90 | 2 | 2.25 |
| 2 | 1A | Freeze URL, citation, date and export parity for 28 entries and seven pairs | 4 | 1.00 | 2 | 2.00 |
| 3 | 1F | Crawl HTML from home in CI, fail on orphans or depth over four | 5 | 0.95 | 3 | 1.58 |
| 4 | 1C | Test integer cents and two-decimal cost per mg across 2, 10 and 20 mg fixtures | 3 | 1.00 | 2 | 1.50 |
| 5 | 1A | Define eight typed collections, migrate verified fields and check keys, aliases and slugs | 5 | 0.90 | 4 | 1.13 |
| 6 | 1A | Wire validation into CI and build with failing fixtures for missing sources, daily frequency, COAs, cents, nine pair keys and age thresholds | 5 | 0.85 | 4 | 1.06 |
| 7 | 1F | Connect each entry to three relevant peers, category, offers and pairs, verify breadcrumbs | 4 | 0.75 | 3 | 1.00 |
| 8 | 1A | Test same-template shingle cosine at and above 0.6, report offending URLs | 4 | 0.70 | 3 | 0.93 |
| 9 | 1B | Render anchor-linked evidence tables with JS off, dates, confidence and contested citations | 5 | 0.70 | 4 | 0.88 |
| 10 | 1D | Screen existing and candidate pairs for two shared uses and a documented divergence | 5 | 0.65 | 4 | 0.81 |
| 11 | 1E | Render cited regional badge and detail with geo selection and US fallback | 3 | 0.80 | 3 | 0.80 |
| 12 | 1C | Sort available offers first, flag age over 10 days, reject over 21, test approved link attributes and events | 5 | 0.75 | 5 | 0.75 |
| 13 | 1D | Extend pair pages with sourced numeric differences and reciprocal links | 4 | 0.70 | 4 | 0.70 |
| 14 | 1F | Verify sitemap and performance budgets, rank next ten compounds by measured gaps | 3 | 0.65 | 3 | 0.65 |
| 15 | 1B | Verify human and nonhuman coverage, preserve original units and bases, test conversions and source liveness | 5 | 0.60 | 5 | 0.60 |
| 16 | 1E | Audit US and UK citations for all 28 entries, then EU, AU and CA with check dates | 5 | 0.55 | 5 | 0.55 |
| 17 | 1B | Review formulation records and conflicts, verify supporting arithmetic before publication | 4 | 0.50 | 4 | 0.50 |
| 18 | 1B | Validate table markup and five query-backed FAQs per eligible page | 3 | 0.45 | 3 | 0.45 |
| 19 | 1C | Verify three vendors where available with adapter fixtures, 24-hour cache, throttling, backoff and persistent overrides | 5 | 0.60 | 8 | 0.38 |
| 20 | 1D | Review 20 eligible pairs for nine fields, specific prose, unique 40–80 word intros and similarity | 5 | 0.55 | 8 | 0.34 |

All future tables require RUO framing and a medical-advice disclaimer. Keep HTML readable without JavaScript. Release budgets are LCP under 2.0 seconds, CLS under 0.05 and gzipped JS under 150 KB. Coverage targets never justify manufacturing evidence.

### Claim identity and revision provenance

Each authored claim has a permanent, opaque, slug-scoped ID in [the claim registry](data/claim-registry.json).
The initial numbering was allocated once; order in the monograph is not identity. The ID remains
attached to the same finding when its wording, grade, citation or supersession context changes.
Every registered claim, including regulatory facts, has exactly one server-rendered
`/peptides/{slug}#claim-{claim_id}` target. Regulatory claims stay outside efficacy counts.

The registry starts with a snapshot recorded on 2026-12-27. Its revision dates are registry
recording dates, not publication dates, editorial checks or medical reviews. No earlier
claim-level versions are inferred. The v1 fingerprint is SHA-256 of UTF-8 JSON encoding
the ordered array [text, tier, kind (default efficacy), [source label, source href] or null,
[supersession href, supersession note] or null]. It is a content-integrity check, not evidence
verification or identity. Do not hash normalized wording or resolve by approximate matches.

For a new finding, allocate the next unused ID for the compound and register its first
revision. For a change to an existing finding, retain the ID and append a revision containing
`recorded_on`, `content_sha256` (from `claimFingerprint`), and a specific editorial note.
Never overwrite a past revision or recycle an ID. Keep superseded claim records and their
replacement references; do not remove old registered claims silently. The data validator
rejects missing, unmatched, duplicate, malformed and orphaned registrations. Existing review
and supersession checks still apply. Git tracks historical wording; hashes and notes alone
are not full text archives.

The existing claims JSON and CSV retain all previous fields and add `claim_id`, `claim_url`,
`revision` (one-based registry revision), `revision_recorded_on` and `content_sha256`.
`/data/claim-revisions.json` provides one row per registered revision, including its note.
A claim permalink resolves to the current registered record, not to a frozen version of the
text. Registry dates do not change monograph review dates or the substantive dataset version.

Keep monograph `__NEXT_DATA__` under 128,000 emitted UTF-8 bytes in the production crawl.
News cards send only rendered metadata and counts, not full news articles or source lists.
The monograph search index uses lossless packed tuples on the wire and is decoded before ranking; search coverage, metadata and ordering are unchanged.


### Biological atlas

`/atlas` is a navigational taxonomy of the entire monograph catalog. Each compound has
one primary family, a descriptive relationship label, qualified biological focus, the
unchanged mechanism passage, and a registered claim link. Families are neither
exclusive biological ontologies nor therapeutic equivalence classes. Relationship
labels are not evidence tiers. A context record may report an outcome or regulatory
fact without establishing a molecular mechanism. Dihexa explicitly cites its
retraction; KPV is not classified as a melanocortin agonist; TB-500 is not assigned
the activity of intact thymosin β4. No new clinical claims or review dates are created.

`data/biological-atlas.json` pins the current mechanism SHA-256 (UTF-8 exact text)
and canonical claim fingerprint for each selection. Re-evaluate the family, relationship,
focus, source role and record before changing either fingerprint. The build rejects
missing/duplicate compounds, empty families, unmatched or superseded claim anchors,
stale fingerprints and unsupported historical entries. `/data/biological-atlas.json`
exports the same rows rendered on the atlas with claim revisions, source URLs and
reciprocal monograph/permalink paths. Production HTML checks enforce both-way links.

### Receptor intelligence pilot

`/receptors` and `/receptors/[slug]` present a selected ligand–target matrix, sourced from
`src/lib/receptor-sources.ts` and `src/lib/receptor-intelligence.ts`. Human identity records
use fixed UniProt accessions. Each nested relationship in `/data/receptors.json` has a
target, catalog slug, distinct evidence kind (functional assay, label pharmacology,
curated annotation, or model response), experimental system, observation, limitation,
fixed source, and a permalink. The related atlas claim ID, revision and text provide
context, not proof of receptor engagement. Human target identity does not imply human
experimental evidence. Missing matrix entries mean not assessed here, not inactivity.
The pilot covers three families, not all peptide receptors or selectivity results.

Changes to a target or relationship require rechecking its specific primary, regulatory
or curated source and its experimental context. Receptor evidence kinds are not efficacy
tiers, and downstream model observations are not direct receptor measurements.
No catalog claim or review date is upgraded by this layer; no clinical recommendation,
potency comparison, or named medical review is asserted.

### Receptor structures

`/structures` and `/data/receptor-structures.json` derive from the reviewed
deposit metadata in `src/lib/complex-records.ts`. Each selected complex records
a PDB accession and observed archive revision, EMDB map accession, reported
global resolution in Å, initial archive release, receptor UniProt accession,
ligand slug, associated G protein, primary paper, observation and limitation.
The record links to the existing receptor observation and monograph, not a new
clinical claim. The external archive links identify the latest deposited model;
the displayed metadata records the revision inspected at editorial selection.
Review the archive revision and map together before updating the record.
Coordinate versions may change (e.g. 7F9Z); the local site neither hosts nor
reconstructs atomic coordinates. Real 3D models are linked to the PDB viewer.
No in-silico model is presented as experimental evidence. The matrix is a
selected index, not an exhaustive structural search or an affinity ranking.

### Scientific search

The palette loads `/data/scientific-search.json` (schema 1) on first opening;
the original catalog/news/page index remains available immediately. The supplemental
static index contains receptor identities, ligand observations, deposited complexes,
and registered claims. It is derived from the same validated records as the public
pages. The query never leaves the browser; only the index is requested. Failure
keeps basic search available with an explicit retry. A 100,000-byte UTF-8 limit
applies to the supplemental index, separate from the 128,000-byte monograph budget.
Exact whole identifiers (PDB, UniProt, EMDB, PMID, PMCID, registered claim IDs,
supported fixed URLs) take precedence over ordinary words. Namespaced unknown
identifiers do not fall through to typo search. Literature lookup covers fixed
PubMed/PMC sources of registered claims, receptor observations and structure
records, not every reference elsewhere on the site. Claims are ID/source-only
results; no keyword ranking of clinical evidence or new clinical tiers.
