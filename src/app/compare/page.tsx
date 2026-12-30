import type { Metadata } from "next";
import Link from "next/link";
import { SelectedComparison } from "@/components/SelectedComparison";
import { validPicks } from "@/lib/selection";
import { peptides } from "@/lib/peptides";
import { ResidueChain } from "@/components/ResidueChain";
import { CompareTable } from "@/components/CompareTable";
import { compareGroups } from "@/lib/compare";
import { comparisons, pairOf } from "@/lib/comparisons";
import { comparatorPairs } from "@/lib/editorial";
import { DATASET_CREATOR } from "@/lib/dataset";
import { site } from "@/lib/site";

const description =
  "Compare peptide research by study population, trial findings and limits, strongest claim and regulatory history. Each finding links to the monograph’s sources.";

export const metadata: Metadata = {
  title: "Compare peptides",
  description,
  alternates: { canonical: "/compare" },
};

export default async function ComparePage({ searchParams }: {
  searchParams: Promise<{ pick?: string | string[] }>;
}) {
  const { pick } = await searchParams;
  const ids = validPicks(pick, peptides);
  if (ids.length >= 2) return <SelectedComparison ids={ids} />;
  const groups = compareGroups();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${site.name} comparison table`,
    description,
    url: `${site.url}/compare`,
    creator: DATASET_CREATOR,
    variableMeasured: [
      "Strongest current claim tier (1–4)",
      "Human research",
      "Trial findings and limits",
      "Regulatory history",
    ],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <p className="home-signature mb-4">{site.tagline}<ResidueChain className="home-chain" /></p>
      <h1 className="text-[clamp(1.75rem,9vw,2.25rem)] font-medium text-plum sm:text-[44px]">Compare peptides</h1>
      <p className="mt-3 max-w-prose">
        A study can measure a peptide without testing it as a treatment.
      </p>
      {pick !== undefined && <p role="status" className="mt-3 text-caution">
        This selection needs two to four different catalog entries. Showing all groups.
      </p>}
      <Link href="/peptides" className="mt-4 inline-flex rounded-full bg-gold px-5 py-3 text-sm font-semibold text-plum">
        Choose 2–4 peptides from the catalog →
      </Link>
      <details className="mt-4 max-w-prose text-sm leading-relaxed">
        <summary className="w-fit cursor-pointer font-semibold text-plum-500">
          How to read this table
        </summary>
        <p className="mt-2">
          Each badge grades the strongest current research claim. A high tier
          can describe a trial that found no benefit. Populations, outcomes
          and follow-up differ across studies.
        </p>
        <p className="mt-2">
          Regulatory history summarizes the catalog record. “Approved abroad”
          refers to approvals outside the US. Follow the status link for product
          details and local classifications.{" "}
          <Link href="/methodology" className="font-medium text-plum-500 underline underline-offset-4">
            How the tiers work
          </Link>
        </p>
      </details>

      <nav
        aria-label="Groups"
        className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-sm xl:gap-x-3"
      >
        <span className="text-xs font-semibold tracking-widest text-muted uppercase">
          Jump to
        </span>
        <a
          href="#head-to-head"
          className="font-medium text-plum-500 underline-offset-4 hover:underline"
        >
          Head to head
        </a>
        {groups.map((g) => (
          <a
            key={g.category.slug}
            href={`#${g.category.slug}`}
            className="font-medium text-plum-500 underline-offset-4 hover:underline"
          >
            {g.category.label}
          </a>
        ))}
      </nav>

      {groups.map((g) => (
        <section
          key={g.category.slug}
          id={g.category.slug}
          className="mt-9 scroll-mt-24"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-medium text-plum">
              {g.category.label}
            </h2>
            <Link
              href={`/peptides?category=${g.category.slug}`}
              className="text-sm font-medium text-plum-500 underline-offset-4 hover:underline"
            >
              Browse as cards
            </Link>
          </div>
          <CompareTable group={g} />
        </section>
      ))}

      <p className="mt-8 max-w-prose text-sm text-muted">
        Each source number opens the cited record in that peptide’s monograph.
        View evidence for safety, reproductive health and drug interactions.
        A peptide can appear in more than one group.
      </p>

      {/* Head to head */}
      <section id="head-to-head" className="mt-9 scroll-mt-24">
        <h2 className="text-2xl font-medium text-plum">Head to head</h2>
        <p className="mt-1 max-w-prose text-sm text-muted">
          The pairs people weigh against each other, with every point
          of difference cited.
        </p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ...comparisons.map((c) => {
              const [a, b] = pairOf(c);
              return { slug: c.slug, hook: c.hook, a: a.name, b: b.name };
            }),
            ...comparatorPairs().map((c) => ({ slug: c.slug, hook: c.hook, a: c.peptide.name, b: c.name })),
          ].map((c) => {
            return (
              <li key={c.slug}>
                <Link
                  href={`/compare/${c.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-px hover:border-plum-500/30 hover:shadow-md"
                >
                  <span className="font-serif text-lg font-semibold text-plum group-hover:text-plum-500">
                    {c.a}{" "}
                    <span className="font-sans text-sm text-muted">vs</span>{" "}
                    {c.b}
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-ink/75">
                    {c.hook}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
