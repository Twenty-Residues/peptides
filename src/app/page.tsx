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

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FEATURED = [
  "semaglutide",
  "tirzepatide",
  "bpc-157",
  "tesamorelin",
  "ghk-cu",
  "retatrutide",
];

export default function Home() {
  const featured = FEATURED.map((s) => peptides.find((p) => p.slug === s)!);
  const claims = claimCounts();
  const evidence = evidenceSpread();

  return (
    <main>
      {/* Hero */}
      <section className="px-6 pt-16 pb-12 text-center sm:pt-24">
        <p className="text-xs font-semibold tracking-widest text-plum-500 uppercase">
          {site.tagline}
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl leading-[1.1] font-medium text-plum sm:text-6xl">
          Every claim, graded by how well it&apos;s proven.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
          We cover {peptides.length} research peptides and link the record
          behind every claim. Only {evidence.pivotal} have a claim that reaches
          Tier 1, an approval or pivotal trial. For {evidence.early}, the best
          evidence is animal work, lab work or an early signal.
        </p>

        {/* Real search — submits to the catalog */}
        <form
          action="/peptides"
          method="get"
          role="search"
          className="mx-auto mt-9 flex max-w-xl items-center gap-2 rounded-xl border border-line bg-surface py-2 pr-2 pl-5 shadow-sm focus-within:border-plum-500 focus-within:shadow-md"
        >
          <label htmlFor="home-q" className="sr-only">
            Search the catalog
          </label>
          <input
            id="home-q"
            name="q"
            type="search"
            placeholder="Search a peptide, brand, or goal"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-ink outline-none placeholder:text-ink/45"
          />
          <button
            type="submit"
            aria-label="Search"
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-plum-500 text-surface transition-colors hover:bg-plum-600"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </form>

        <p className="mt-4 text-sm text-muted">
          Start with:{" "}
          {["semaglutide", "bpc-157", "tirzepatide", "ghk-cu"].map((s, i) => {
            const p = peptides.find((x) => x.slug === s)!;
            return (
              <span key={s}>
                {i > 0 && ", "}
                <Link
                  href={`/peptides/${s}`}
                  className="font-medium text-plum-500 underline-offset-4 hover:underline"
                >
                  {p.name}
                </Link>
              </span>
            );
          })}
        </p>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-5xl px-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {[
            {
              k: "No ads, no placements",
              v: "We take no referral fees and sell no peptides.",
              more: { href: "/about#funding", label: "Who pays for this" },
            },
            {
              k: `${claims.evidence} evidence claims, each tiered`,
              v: `Tier 1 is an approval or pivotal trial. Tier 4 is an early signal. The open data adds ${claims.regulatory} regulatory claims, ${claims.all} in all.`,
            },
            {
              k: `${citedRecords()} records cited`,
              v: "Papers, drug labels, trial registrations and official records. Never a search query.",
            },
          ].map((s) => (
            <div key={s.k} className="bg-surface px-5 py-5">
              <p className="font-serif text-lg font-semibold text-plum">
                {s.k}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">
                {s.v}
                {s.more && <>{" "}<Link href={s.more.href} className="font-medium text-plum-500 underline underline-offset-4">{s.more.label}</Link></>}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by goal */}
      <section className="mx-auto max-w-5xl px-6 pt-16">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-medium text-plum">Browse by goal</h2>
          <Link
            href="/map"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            Therapy map →
          </Link>
        </div>
        <p className="mt-2 max-w-prose text-ink/70">
          Start with the question, not the chemical name. The therapy map lays
          out every goal with its evidence and what getting each peptide
          legally involves.
        </p>
        <Link
          href="/map"
          className="mt-4 inline-block rounded-full bg-plum px-5 py-2 text-sm font-semibold text-surface transition-colors hover:bg-plum-600"
        >
          Open the therapy map
        </Link>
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
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-medium text-plum">Latest</h2>
          <Link
            href="/news"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            All news →
          </Link>
        </div>
        <p className="mt-2 max-w-prose text-sm text-ink/70">
          What&apos;s documented, what isn&apos;t, and what would change it. No
          verdicts, no ads.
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
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-medium text-plum">Start with these six</h2>
          <Link
            href="/peptides"
            className="text-sm font-semibold text-plum-500 underline-offset-4 hover:underline"
          >
            All {peptides.length} peptides →
          </Link>
        </div>
        <p className="mt-2 text-ink/70">
          They span the range, from FDA-approved to no completed human efficacy
          trial. Or see{" "}
          <Link
            href="/compare"
            className="font-medium text-plum-500 underline-offset-4 hover:underline"
          >
            all of them side by side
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

      {/* How to read a badge */}
      <section className="mx-auto max-w-5xl px-6 pt-16 pb-24">
        <div className="rounded-2xl bg-plum px-6 py-8 text-surface sm:px-10">
          <div className="sm:flex sm:items-start sm:justify-between sm:gap-10">
            <div className="max-w-md">
              <h2 className="font-serif text-2xl font-medium text-surface">
                How to read a badge
              </h2>
              <p className="mt-3 text-base leading-relaxed text-surface/85">
                Every claim on the site carries one of four tiers. The badge on
                an entry shows the strongest tier any of its claims reaches, so
                you know the ceiling before you read a word.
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
      </section>
    </main>
  );
}
