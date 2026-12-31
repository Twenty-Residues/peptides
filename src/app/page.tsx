import records from "../../data/records.json";
import type { Metadata } from "next";
import Link from "next/link";
import { compactCard } from "@/lib/discovery";
import { peptides } from "@/lib/peptides";
import { citedRecords, claimCounts, evidenceSpread } from "@/lib/dataset";
import { site } from "@/lib/site";
import { categories, inCategory } from "@/lib/categories";
import { TIERS, TierBadge, type Tier } from "@/lib/evidence";
import { PeptideCard } from "@/components/PeptideCard";
import { sortedNews } from "@/lib/news";
import { NewsCard } from "@/components/NewsCard";
import { ResidueChain } from "@/components/ResidueChain";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FEATURED = [
  "semaglutide",
  "tirzepatide",
  "bpc-157",
  "tesamorelin",
  "ghk-cu",
  "retatrutide",
];

const tools = [
  {
    href: "/atlas",
    title: "Biological atlas",
    description: "Trace a peptide from its family to its targets.",
  },
  {
    href: "/receptors",
    title: "Receptor intelligence",
    description: "See which experiments link a peptide to a receptor.",
  },
  {
    href: "/structures",
    title: "Structural pharmacology",
    description: "Find experimental structures and their PDB records.",
  },
];

export default function Home() {
  const featured = FEATURED.map((s) => peptides.find((p) => p.slug === s)!);
  const claims = claimCounts();
  const evidence = evidenceSpread();

  return (
    <main>
      {/* The header's native form and lightweight reference pages link here. */}
      <form action="/peptides" method="get" role="search" className="home-catalog-search">
        <label htmlFor="home-q" className="sr-only">Search the catalog</label>
        <input id="home-q" name="q" type="search" placeholder="Search the catalog" />
        <button type="submit">Search</button>
      </form>

      <section className="home-opening" aria-labelledby="home-title">
        <div className="home-lead">
          <div>
            <p className="home-signature">
              {site.tagline}
              <ResidueChain className="home-chain" />
            </p>
            <h1 id="home-title">
              Peptide research, <em>claim by claim.</em>
            </h1>
            <p className="home-intro">
              See what researchers tested and how strong the evidence is.
              Follow each graded claim to the study, trial record or
              regulatory document behind it.
            </p>
            <div className="home-actions">
              <Link href="/peptides">Browse the catalog <span aria-hidden="true">→</span></Link>
              <Link href="/methodology">How we grade evidence</Link>
            </div>
          </div>

          <nav aria-label="Research tools" className="home-tools">
            <h2>Research tools</h2>
            {tools.map(({ href, title, description }) => (
              <Link key={href} href={href} prefetch={false}>
                <span>{title}</span>
                <span aria-hidden="true">↗</span>
                <small>{description}</small>
              </Link>
            ))}
          </nav>
        </div>

        <dl className="home-counts">
          <div><dt>Peptides</dt><dd>{peptides.length}</dd></div>
          <div><dt>Claims</dt><dd>{claims.all}</dd></div>
          <div><dt>Cited records</dt><dd>{citedRecords()}</dd></div>
        </dl>
      </section>
      <div className="mx-auto mt-10 max-w-5xl px-6"><Link href="/guides/recombinant-human-growth-hormone" className="group flex items-center gap-5 rounded-xl bg-plum px-5 py-5 text-surface sm:gap-8 sm:px-8">
          <span className="font-serif text-6xl text-gold sm:text-7xl">191</span>
          <span><span className="block text-xs uppercase tracking-widest text-gold">Molecular portrait</span>
          <span className="mt-1 block font-serif text-xl leading-tight group-hover:underline sm:text-2xl">Growth hormone, one amino acid at a time →</span></span>
        </Link></div>

      {/* Browse by goal */}
      <section className="mx-auto max-w-5xl px-6 pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 className="text-3xl font-medium tracking-tight text-plum">Browse by goal</h2>
          <Link
            href="/map"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            Therapy map →
          </Link>
        </div>
        <p className="mt-2 max-w-prose text-ink/80">
          Choose a topic to filter the catalog, or use the therapy map to
          compare evidence across goals.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const n = peptides.filter((p) => inCategory(p, c)).length;
            return (
              <li key={c.slug}>
                <Link
                  href={`/peptides?category=${c.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-4 transition hover:border-plum-500/30 hover:shadow-md"
                >
                  <span className="font-semibold text-plum group-hover:text-plum-500">
                    {c.label}
                  </span>
                  <span className="mt-1 text-sm leading-snug text-ink/70">
                    {c.blurb}
                  </span>
                  <span className="mt-3 text-xs font-medium text-muted">
                    {n} {n === 1 ? "entry" : "entries"} →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Latest news */}
      <section className="mx-auto max-w-5xl px-6 pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 className="text-3xl font-medium tracking-tight text-plum">Latest news</h2>
          <Link
            href="/news"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            All news →
          </Link>
        </div>
        <p className="mt-2 max-w-prose text-ink/80">
          Read the source behind each development and see which questions remain open.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {sortedNews()
            .slice(0, 3)
            .map((s) => (
              <NewsCard key={s.slug} story={s} />
            ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-5xl px-6 pt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h2 className="text-3xl font-medium tracking-tight text-plum">Six peptide profiles</h2>
          <Link
            href="/peptides"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            All {peptides.length} peptides →
          </Link>
        </div>
        <p className="mt-2 text-ink/70">
          These profiles span several evidence tiers.{" "}
          <Link href="/compare" className="font-medium text-plum-500 underline underline-offset-4">
            Compare all {peptides.length} peptides
          </Link>
          .
        </p>
        {records.price_ranges.length > 0 && (
          <Link href="/prices" className="mt-3 inline-block font-medium text-plum-500 underline underline-offset-4">
            What peptide synthesis costs →
          </Link>
        )}
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <li key={p.slug}>
              <PeptideCard p={compactCard(p)} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-6 pt-16">
        <Link href="/the-peptide-century" className="group block border-y border-line py-7">
          <span className="text-xs font-semibold uppercase tracking-widest text-plum-500">Interactive exhibition · 1902–2026</span>
          <h2 className="mt-2 font-serif text-3xl text-plum group-hover:underline">The Peptide Century →</h2>
          <p className="mt-2 text-ink">Trace a signal from the intestine to the pancreas, then follow a century of questions about what hormones can do.</p>
        </Link>
        <Link href="/the-body-keeps-time" className="block border-b border-line py-5 font-medium text-plum-500 hover:underline">The Body Keeps Time · What can a single blood sample miss? →</Link>
      </section>

      {/* How to read a badge */}
      <section className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        <div className="rounded-2xl bg-plum px-6 py-8 text-surface sm:px-10">
          <div className="sm:flex sm:items-start sm:justify-between sm:gap-10">
            <div className="max-w-md">
              <h2 className="font-serif text-2xl font-medium text-surface">
                How to read a badge
              </h2>
              <p className="mt-3 text-base leading-relaxed text-surface/85">
                A badge shows the strongest evidence for a claim about a peptide.
                A pivotal trial can find no benefit, so read the result alongside
                the grade.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-surface/85">
                {evidence.pivotal} peptides have a current Tier 1 claim. For {evidence.early},
                the strongest current evidence is Tier 3 or 4.
              </p>
              <Link
                href="/methodology"
                className="mt-5 inline-block rounded-full bg-gold px-5 py-2 text-sm font-semibold text-plum transition-colors hover:bg-gold-600"
              >
                Read the full Standard
              </Link>
            </div>
            <ul className="mt-8 grid gap-3 sm:mt-0 sm:w-80">
              {([1, 2, 3, 4] as Tier[]).map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <TierBadge tier={t} />
                  <span className="text-sm leading-snug text-surface/80">
                    {TIERS[t].plain}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="home-notes">
          <p>
            The <Link href="/data">open dataset</Link> includes {claims.evidence} evidence
            claims and {claims.regulatory} regulatory claims.
          </p>
          <p>
            We sell no peptides and accept no ads, paid placements or referral fees.{" "}
            <Link href="/about#funding">How we fund the site</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
