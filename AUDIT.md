# Audit: peptides.info

> **Status (Phase 2):** the decisions below were made on 2026-12-15. The site stays live (no placeholder). Seller names were removed from news, and the company register was deleted. Vendor names were also redacted from this file, and `npm run check:commerce` now enforces this. The findings below are otherwise as originally reported.

Phase 1, read-only. Run on 2026-12-15 against `Twenty-Residues/peptides` at `origin/main` (1a520eb, after #39 merged).

## 0. Before anything else

**The live domain is not parked.** The brief says peptides.info stays on the "We'll be back" placeholder with `noindex`. PR #39 (merged today) removed that gate. Right now `https://peptides.info/` serves the full site:

- It returns 200, with the title "Peptides.info — every peptide, graded…" and no `noindex`.
- The sitemap lists 63 URLs. Robots allow everything.
- The live news pages name vendors (§1.2).

The fix is to revert #39, which restores `src/proxy.ts` exactly as it was. My attempt to push that revert was blocked by this session's permission check, so it is waiting on your go-ahead. Nothing in the rest of this audit depends on it.

### How the brief maps onto this repo

The brief describes repos that don't exist in this org:

| Brief says | What exists |
|---|---|
| `twentyresidues.github.io` (site) | `Twenty-Residues/peptides`: Next.js 16 on Vercel, not GitHub Pages |
| `peptide-data` (YAML/JSON + JSON Schema) | Data lives in TypeScript in this repo: `src/lib/peptides.ts` (28 compounds), `src/lib/companies.ts`, `src/lib/news.ts`. The TS types act as the schema, enforced by `scripts/check-*.mjs` at build time. There is no JSON Schema. |
| `.github` (org profile) | Not visible to this session |
| Brand: slate `#0F1A24`, mint `#6FD3B4` | Neither colour appears anywhere. The live brand is plum `#2f1e4e` with gold `#ffc107` (§4.4). |

I audited what exists. Please confirm whether the brief's repos and palette are planned or belong to a different project.

---

## 1. Commercial and supplier material

### 1.1 Things that came back clean (HEAD and full git history)

| Search | HEAD | History |
|---|---|---|
| `americanpeptide` | 0 | 0 |
| `melanotanii` | 0 | 0 |
| `peptidehormone` | 0 | 0 |
| The fourth commercial domain (melanocortin) | 0 | 0. The word "melanocortin" appears only as receptor biology. |
| Coupon or promo codes, `utm_`, `?ref=`, "where to buy", "add to cart", "buy now" | 0 | 0 |
| Affiliate links | 0 | 0. The only matches are the site's "no affiliate links" statements: `VOICE.md:55`, `about/page.tsx:39`, `methodology/page.tsx:83`, `page.tsx:108`, `privacy/page.tsx:58`. |
| Prices or price tables, purity-by-vendor tables | 0 | 0 |
| Storefront links | 0 | 0. Company domains are stored as plain text and never linked, by design (`companies.ts:9-11`). |

Deleted files in history: only `src/proxy.ts` (#39) and `src/app/apple-icon.tsx`. Neither holds commercial content.

### 1.2 Named vendors on the live site: news (`src/lib/news.ts`)

These are public right now. Each one names sellers by name, sourced to FDA, DOJ or court records.

| Line | Slug | Named |
|---|---|---|
| 119-160 | `fda-warning-letters-five-peptide-sellers-august-2026` | Five online sellers (dek at l.121, body at l.127, source labels at l.145-151) |
| 163-198 | `lilly-sues-six-retatrutide-sellers-august-2026` | Six defendants: a med spa, a compounding pharmacy, four online sellers (l.170) |
| 201-236 | The 70-month sentencing story | The seller and its owner, by name (the slug did too) |
| 322-364 | `doj-charges-two-counterfeit-ozempic-scheme-september-2026` | Individual defendants |
| 686-735 | `fda-warning-letters-nine-telehealth-glp1-december-2026` | Nine telehealth companies |
| 78-116 | `fda-import-alert-66-80-september-2026` | No firms named: only "manufacturers in China / Ireland / Portugal". Fine. |

The rest of `news.ts` is drug-developer news (Novo, Lilly trial results). That's normal pharma reporting, not supplier content.

**Decision needed.** "No supplier mentions" could mean either:

- (a) remove these posts entirely, or
- (b) keep the regulatory facts but strip the company names, e.g. "FDA sent warning letters to five online sellers".

I recommend (b). It keeps the reference value and names no one.

### 1.3 Named vendors behind a veil: company register (`src/lib/companies.ts`, 2,761 lines)

- **What's in it:** 96 entries — 27 `ruo-vendor`, 36 `compounder`, 17 `telehealth`, 8 `developer`, 5 `manufacturer` (plus entries without a kind). It stores each vendor's domain as text. Telehealth domains run l.1598-1969 and RUO vendors l.2000-2547.
- **Live status: veiled.** `/companies` and `/companies/<slug>` return 200 but show "Coming soon". `/data/companies.json` returns 404, and the sitemap includes no company URLs (`REGISTER_LIVE` is not set).
- **Still exposed in the public repo:** the source, `docs/companies-check.md`, and the README section at l.19-28 all name every vendor.
- One recall summary quotes a product list that includes "Peptide Reconstitution So[lution]" (`companies.ts:643`).

**Decision needed.** Under "no supplier mentions," the register (an RUO-vendor directory by domain) conflicts with the brief even while veiled. The options:

- delete it from the repo and history,
- move it to a private repo, or
- cut it down to drug developers only.

Given the Lilly suits, I'd also consider purging it from git history, but that rewrites `main` and needs your explicit call.

### 1.4 Third-party commercial or law-firm sources

- `news.ts`: `mcdermottlaw.com` (law-firm insight, l.~162), `cnbc.com` ×2, `cbsnews.com`, `ajmc.com`, `ncpa.org`.

These are citations, not commerce. Listed for completeness only.

## 2. Dosing, reconstitution and protocol language

There is no calculator, no reconstitution or BAC-water instructions, and no cycle, stack or protocol guidance. The data model deliberately has no dosing field (`peptides.ts:18`; `data/page.tsx:193`; `therapy-map.ts:45`). Every dose mention reports what a trial did.

| File:line | Text | Assessment |
|---|---|---|
| `news.ts:128` | FDA cited "bacteriostatic water", "peptide guide", "peptide calculator" | Quoting FDA's reasoning. Keep. |
| `companies.ts:643` | "Low Solubility Peptide Reconstitution So…" | Quoted from a recall record. It goes away with §1.3. |
| `comparisons.ts:159` | CJC-1295 + ipamorelin "stack": "the combination has none [human data]… Anyone describing the stack's effects…" | Debunks the stack, but uses community vocabulary. Suggest rewording to "the combination". |
| `news.ts:291-304, 368-502` | Trial arms: "4 mg / 9 mg / 12 mg", "semaglutide 2.4 mg / 7.2 mg" | Trial reporting. Already framed as what researchers did. |
| `comparisons.ts:69,121-122,260`; `peptides.ts:263,284,334,348,355,558,580,586,687,1705,1736,1874-1894,2033,2055,2210,2229` | "top dose", "single dose", "dose-related", "intranasal doses" | Trial reporting with citations. Fine. |
| `peptides.ts:2108` | "subcutaneous implant" (Scenesse approval) | Regulatory fact. Fine. |
| `inject*` (35 hits across `peptides.ts`, `news.ts`, `comparisons.ts`, `companies.ts`) | "injection-site reactions", product names in recalls | Adverse-event or record language. No instructions. |
| `peptides.ts:763` | "The protocol would be cheap" (meaning a trial protocol) | Fine. |

**Net: nothing in this section needs removing.** There's one optional wording change (`comparisons.ts:159`).

## 3. Data completeness (`src/lib/peptides.ts`)

The repo's own check (`docs/catalog-check.md`) reports 28/28 entries with mechanism, sequence, safety, FAQs and open questions, and 0 errors. I scored each entry on 12 points:

- 8 fields: mechanism, sequence, regulatory, safety, faqs, openQuestions, reviewedBy, updated
- has efficacy claims
- has Tier 1-2 human evidence
- every claim and safety item cited
- regulatory status cited

| Compound | Completeness | Gaps |
|---|---|---|
| Semaglutide | 92% | no `reviewedBy` |
| Tirzepatide | 92% | no `reviewedBy`; only 1 efficacy claim |
| Retatrutide | 92% | no `reviewedBy`; claims are Tier 2/3 but Phase 3 TRIUMPH-1 topline is in news (`news.ts:283`), so the tier may be stale |
| AOD-9604 | 92% | no `reviewedBy` |
| Tesamorelin | 92% | no `reviewedBy` |
| CJC-1295 | 92% | no `reviewedBy`; 1 claim |
| Ipamorelin | 92% | no `reviewedBy` |
| BPC-157 | 83% | no `reviewedBy`; no Tier 1-2 human evidence (accurately so) |
| TB-500 | 92% | no `reviewedBy` |
| GHK-Cu | 92% | no `reviewedBy` |
| KPV | 83% | no `reviewedBy`; no human evidence |
| MOTS-c | 92% | no `reviewedBy` |
| Epithalon | 83% | no `reviewedBy`; no human evidence |
| Selank | 83% | no `reviewedBy`; no human evidence; 1 claim (Tier 4 only) |
| Semax | 83% | no `reviewedBy`; no human evidence |
| Thymosin alpha-1 | 92% | no `reviewedBy` |
| Bremelanotide | 92% | no `reviewedBy` |
| Melanotan II | 92% | no `reviewedBy` |
| Liraglutide | 92% | no `reviewedBy` |
| Cagrilintide | 92% | no `reviewedBy`; CagriSema REDEFINE results in news not reflected |
| Sermorelin | 92% | no `reviewedBy` |
| GHRP-2 | 92% | no `reviewedBy` |
| GHRP-6 | 92% | no `reviewedBy` |
| Hexarelin | 92% | no `reviewedBy` |
| Afamelanotide | 92% | no `reviewedBy`; 1 claim |
| LL-37 | 92% | no `reviewedBy` |
| Thymosin β4 | 92% | no `reviewedBy` |
| Dihexa | 83% | no `reviewedBy`; no human evidence |

**Results:**

- **Uncited claims:** 0. Every claim, safety item and regulatory status has a source.
- **Empty evidence tiers:** none. "No Tier 1-2" in the table means no human evidence exists, not a data gap.
- **PMIDs:** all 62 resolve on NCBI E-utilities. The `/1/` hits are test fixtures in `peptides.test.ts:43,50`.
- **DOIs (3):** `10.1111/dom.71573` resolves on Crossref. `10.1210/clinem/dgag201` and `10.1007/s00210-026-06170-3` were rate-limited (HTTP 429), so they're unverified rather than dead.
- **Links overall:** the repo's `check:links` found 169 ok, 0 dead and 1 bot-walled (investor.lilly.com) out of 170. Other 403s came from SEC and CNBC bot-blocking, not dead links.
- **Regulatory and review dates:** all 28 share `REVIEWED = "2026-09-19"` (`peptides.ts:149`). That's 87 days old today, so **every entry crosses the 90-day line on 2026-12-18**.
- **Catalog breadth:** 28 compounds, 72 unique cited records. Most have only 1-3 efficacy claims.

## 4. Site quality

I built the site (`npm run build`, which includes all checks) and served it locally with the gate off, as production currently is.

### 4.1 Broken links
- **Internal:** crawled 72 URLs from `/`, 0 broken.
- **External:** 0 dead (§3).

### 4.2 Alt text
- No `<img>` or `<Image>` is missing `alt`.
- Lighthouse's image-alt audit passes on every page tested.

### 4.3 Lighthouse (desktop default, local build)

| Page | Perf | A11y | Best practices | SEO |
|---|---|---|---|---|
| `/` | 95 | 100 | 96 | 100 |
| `/peptides/bpc-157` | 94 | 100 | 96 | 100 |
| `/news` | 94 | 98 | 96 | 100 |
| `/compare` | 92 | 100 | 96 | 100 |
| `/map` | 90 | 100 | 96 | 100 |

- **Best practices 96:** a console 404, almost certainly `/_vercel/insights/script.js`, which only exists on Vercel. It's an artifact of testing locally.
- **`/news` a11y 98:** the `heading-order` audit fails, meaning headings skip a level.
- **SEO 100** reflects the site as it serves now. Under the brief, the parked domain should be `noindex`.

### 4.4 Palette and type
- **Palette:** tokens in `globals.css:12-44`: plum `#2f1e4e`, ink `#241539`/`#33303a`, gold `#ffc107`, muted `#6b6577`, line `#e7e3ee`, background `#f6f8fa`.
  - Hard-coded off-token colours: `#fbbf24`, `#e6ac00`, `#d19900` (gold variants); `#38bdf8`, `#34d399`, `#2e86c1`, `#d64533`, `#8a5bb8` (chart palette in `RecordChart.tsx`); `#5e3a72`, `#4a2c5a`, `#c1afd9`, `#a3a3a3`.
  - The brief's slate `#0F1A24` and mint `#6FD3B4` are absent. Adopting them would be a full re-skin. Please confirm.
- **Type scale:** mostly Tailwind steps (`text-sm` ×120, `text-xs` ×62, `text-2xl` ×44, `text-lg` ×29, `text-4xl` ×19). Off-scale arbitrary sizes: `text-[11px]` ×12, `text-[15px]` ×2, `text-[10px]` ×2. 10-11px is below a comfortable reading floor.
- **Spacing:** no arbitrary spacing values (`p-[…]`, `gap-[…]`). The Tailwind scale is used consistently.

### 4.5 Disclaimer
- There's no site-wide disclaimer component.
- "Not medical advice" wording exists only on `/about` (l.102), `/methodology` (l.105) and `/data` (l.193).

---

## Decisions I need before Phase 2

1. **Restore the placeholder now (revert #39)?** I recommend yes.
2. **News posts naming sellers (§1.2):** (a) delete them, or (b) keep the regulatory facts with names removed? I recommend (b).
3. **Company register (§1.3):** delete it, move it to a private repo, or cut it to developers only? Also, purge it from git history? That rewrites `main`.
4. **Brief vs repo:** is the multi-repo, JSON-Schema and slate/mint setup a plan for later, or does it belong to another project? This decides whether "improve the aesthetic" means refining plum/gold or switching to slate/mint.
5. The brief was cut off after the CI denylist (`… phrases like "buy",`). Please send the rest of Phase 2.
