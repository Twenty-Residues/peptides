import { Header } from "@/components/Header";
import { buildSearchIndex } from "@/lib/search";
import Head from "next/head";
import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import { parseData } from "../../../data/schema";
import { authority, regions, selectRegion, type Entry } from "../../../data/regions";
import records from "../../../data/records.json";
import { coverage } from "../../../data/studies";
import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import {
  cardData,
  efficacyTiers,
  getPeptide,
  snapshot,
  type Source,
} from "@/lib/peptides";
import { evidenceFloor, TIERS, TierBadge } from "@/lib/evidence";
import { structureSchematic } from "@/lib/structure-schematic";
import { sequenceStrip } from "@/lib/sequence-strip";
import { editorial, site } from "@/lib/site";
import { categoriesFor } from "@/lib/categories";
import { relatedPeptides, sharedTopics } from "@/lib/related";
import { comparisonsFor, pairOf } from "@/lib/comparisons";
import { PeptideCard } from "@/components/PeptideCard";
import { newsForCompound } from "@/lib/news";
import { NewsCard } from "@/components/NewsCard";
import { ProposeQuestion } from "@/components/ProposeQuestion";
import { ShareRow } from "@/components/ShareRow";
import { SupersededBanner } from "@/components/SupersededBanner";
import { reviewOverdue, todayIso } from "@/lib/review";
import {
  CORRECTION_LINES,
  DISCLAIMER_LEADS,
  OPEN_QUESTION_CODAS,
  doseLink,
  pick,
  statusGloss,
} from "@/lib/copy";

const labels: Record<Entry["status"], string> = {
  unknown: "Unknown", prescription: "Prescription", banned: "Banned",
  ruo_only: "Research use only", unscheduled: "Unscheduled",
};

function fmtDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const Section = ({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section id={id} className="mt-14 scroll-mt-24">
    <h2 className="border-b border-line pb-2 text-2xl font-medium text-plum">
      {title}
    </h2>
    <div className="mt-5">{children}</div>
  </section>
);

const Cite = ({ s, index, className = "" }: { s: Source; index: number; className?: string }) => (
  <a
    href={s.href}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-1 text-sm font-medium text-plum-500 underline underline-offset-4 hover:text-plum-600 ${className}`}
  >
    <span className="font-mono text-xs text-muted">[{index}]</span>
    {s.label}
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0 opacity-60"
    >
      <path d="M14 4h6v6M20 4l-9 9M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
    </svg>
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

const searchIndex = buildSearchIndex();
const { jurisdictions } = parseData(records, "records");

export const getServerSideProps = (async ({ params, req, query, res }) => {
  const p = getPeptide(String(params?.slug));
  if (!p) return { notFound: true };
  res.setHeader("Cache-Control", "private, no-store");
  const region = selectRegion(query.region, req.headers["x-vercel-ip-country"]);
  const entry = jurisdictions.find(r => r.compound_id === p.slug && r.region === region);
  if (!entry) throw new Error(p.slug + ": missing " + region);
  const floor = evidenceFloor(efficacyTiers(p));
  const headToHead = comparisonsFor(p).map(c => ({
    slug: c.slug, hook: c.hook, other: pairOf(c).find(x => x.slug !== p.slug)!.name,
  }));
  return { props: {
    p, searchIndex, headToHead, entry, cats: categoriesFor(p), related: relatedPeptides(p).map(q => ({
      ...cardData(q), topic: sharedTopics(p, q)[0].label,
    })),
    inTheNews: newsForCompound(p.slug).slice(0, 3),
    listed: records.offers.some((o: { compound_id: string }) => o.compound_id === p.slug),
    floor, snap: snapshot(p),
    strip: p.sequence
      ? sequenceStrip(p.sequence.residues, floor) ?? structureSchematic(p.slug, p.sequence)
      : null,
    overdue: reviewOverdue(p.reviewed, todayIso()),
    dose: doseLink(coverage(p.slug).status),
  } };
}) satisfies GetServerSideProps;

export default function PeptidePage({
  p, searchIndex, headToHead, entry, cats, related, inTheNews, listed, floor, strip, snap, overdue, dose,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const { region, status, detail, citation_url, checked_at } = entry;
  const gloss = statusGloss(floor, p.regulatory?.status ?? null);
  const correction = pick(p.slug, CORRECTION_LINES);
  const disclaimer = (
    <div className="mt-8 max-w-prose rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
      <p className="font-medium text-ink/75">{pick(p.slug, DISCLAIMER_LEADS)}</p>
      <Disclaimer className="mt-1" />
    </div>
  );

  // Collect a de-duplicated, numbered reference list across the whole entry.
  const refs: Source[] = [];
  const seen = new Set<string>();
  const addRef = (s?: Source) => {
    if (s && !seen.has(s.href)) {
      seen.add(s.href);
      refs.push(s);
    }
  };
  p.claims.forEach((c) => addRef(c.source));
  addRef(p.regulatory?.source);
  (p.safety ?? []).forEach((s) => addRef(s.source));
  addRef(p.sequence?.source);
  const refIndex = (href?: string) =>
    href ? refs.findIndex((r) => r.href === href) + 1 : 0;

  const url = `${site.url}/peptides/${p.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      name: p.name,
      alternateName: p.aka,
      url,
      description: p.summary,
      lastReviewed: p.reviewed,
      dateModified: p.updated,
      author: { "@type": "Organization", name: editorial.writtenBy },
      ...(p.reviewedBy && {
        reviewedBy: {
          "@type": "Person",
          name: p.reviewedBy.name,
          jobTitle: p.reviewedBy.credential,
        },
      }),
      citation: refs.map((r) => ({
        "@type": "CreativeWork",
        name: r.label,
        url: r.href,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        {
          "@type": "ListItem",
          position: 2,
          name: "Catalog",
          item: `${site.url}/peptides`,
        },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
    ...(p.faqs && p.faqs.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: p.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
  ];

  const toc = [
    p.mechanism && { id: "how-it-works", label: "How it works" },
    { id: "evidence", label: "What it's studied for" },
    p.safety?.length && { id: "safety", label: "Safety" },
    { id: "regulatory", label: "Regulatory status" },
    p.faqs?.length && { id: "faq", label: "FAQ" },
    p.openQuestions?.length && {
      id: "open-questions",
      label: "Open questions",
    },
    refs.length && { id: "references", label: "References" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <>
    <Header index={searchIndex} />
    <main id="main" className="mx-auto max-w-3xl px-6 py-12">
      <Head>
        <title>{p.name + " · " + site.name}</title>
        <meta name="description" content={p.summary} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={p.name + " · " + site.name} />
        <meta property="og:description" content={p.summary} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={url + "/opengraph-image"} />
      </Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link prefetch={false} href="/" className="hover:text-plum hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link prefetch={false} href="/peptides" className="hover:text-plum hover:underline">
              Catalog
            </Link>
          </li>
          {cats[0] && (
            <>
              <li aria-hidden>/</li>
              <li>
                <Link prefetch={false}
                  href={`/peptides?category=${cats[0].slug}`}
                  className="hover:text-plum hover:underline"
                >
                  {cats[0].label}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-ink">
            {p.name}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <p className="mt-8 text-xs font-medium tracking-wide text-plum-500 uppercase">
        {p.class}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-medium text-plum sm:text-5xl">{p.name}</h1>
        {floor && <TierBadge tier={floor} />}
      </div>
      {p.aka && p.aka.length > 0 && (
        <p className="mt-2 text-sm text-muted">
          Also known as {p.aka.join(", ")}
        </p>
      )}

      {/* Verdict */}
      <p className="mt-6 max-w-prose font-serif text-2xl leading-snug font-medium text-plum">
        {p.hook}
      </p>

      {/* Research snapshot */}
      <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {[
          { k: "Cited sources", v: String(snap.references) },
          {
            k: "Claims with human data",
            v: `${snap.humanClaims} of ${snap.totalClaims}`,
          },
          {
            k: "Best evidence",
            v: floor ? `Tier ${floor} · ${TIERS[floor].short}` : "—",
          },
          {
            k: "Regulatory status",
            v: <a href="#regulatory" className="inline-block rounded-full bg-plum-050 px-2.5 py-1 font-sans text-xs font-semibold text-plum hover:underline">
              {region} · {labels[status]}
            </a>,
          },
        ].map((s) => (
          <div key={s.k} className="bg-surface px-4 py-3">
            <dt className="text-xs font-medium tracking-wide text-muted uppercase">
              {s.k}
            </dt>
            <dd className="mt-0.5 font-serif text-lg text-plum">{s.v}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-2 max-w-prose text-xs leading-relaxed text-muted">
        Counts describe the claims on this page, not the size or quality of
        the research behind them. Compare entries by tier, not by count.
      </p>
      {gloss && (
        <p className="mt-1 max-w-prose text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink/75">Badge vs. status:</span>{" "}
          {gloss} The badge grades the evidence; the status is the legal record.
        </p>
      )}

      {/* Summary: the lead evidence fact comes first */}
      <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink/85">
        {p.summary}
      </p>

      {listed && (
        <Link prefetch={false} href={`/prices/${p.slug}`} className="mt-3 block font-medium text-plum-500 underline underline-offset-4">
          Compare {p.name} prices per mg →
        </Link>
      )}

      {p.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-plum-050 px-2.5 py-0.5 text-xs font-medium text-plum-500"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* On this page */}
      <nav
        aria-label="On this page"
        className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-line py-3 text-sm"
      >
        <span className="text-xs font-semibold tracking-widest text-muted uppercase">
          On this page
        </span>
        {toc.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className="font-medium text-plum-500 underline-offset-4 hover:underline"
          >
            {t.label}
          </a>
        ))}
      </nav>

      {/* How it works */}
      {p.mechanism && (
        <Section id="how-it-works" title="How it works">
          <p className="max-w-prose leading-relaxed text-ink/85">
            {p.mechanism}
          </p>
          {p.sequence && (
            <p className="mt-4 text-sm text-muted">
              {strip && (
                <span dangerouslySetInnerHTML={{ __html: strip }} />
              )}
              Sequence:{" "}
              <code className="rounded bg-plum-050 px-1.5 py-0.5 font-mono wrap-anywhere text-plum">
                {p.sequence.residues}
              </code>
              {p.sequence.note && (
                <span className="mt-1 block max-w-prose">
                  {p.sequence.note}
                </span>
              )}
            </p>
          )}
        </Section>
      )}

      {/* Standard disclaimer, verbatim, below the first section */}
      {disclaimer}

      {/* Evidence matrix */}
      {p.supersededBy && (
        <SupersededBanner s={p.supersededBy} scope="entry" className="mt-14" />
      )}
      <Section id="evidence" title="What it's studied for">
        <p className="mb-5 max-w-prose text-sm text-muted">
          One claim per card, each with its own tier and source. Tiers 1 and 2
          are human clinical data. Tier 3 is animal and cell work; Tier 4 is
          early signals and theory.
        </p>
        <ul className="space-y-4">
          {p.claims
            .filter((c) => c.kind !== "regulatory")
            .map((c, i) => (
              <li
                key={i}
                className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
              >
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <p className="leading-relaxed text-ink">{c.text}</p>
                  <div className="shrink-0">
                    <TierBadge tier={c.tier} />
                  </div>
                </div>
                {c.source && <Cite s={c.source} index={refIndex(c.source.href)} className="mt-3" />}
                {c.supersededBy && (
                  <SupersededBanner s={c.supersededBy} scope="claim" className="mt-3" />
                )}
              </li>
            ))}
        </ul>
        {/* Dose records: after the evidence, never in the lead */}
        <div className="mt-6 max-w-prose text-sm">
          {dose.line && <p className="leading-relaxed text-ink/80">{dose.line}</p>}
          <Link prefetch={false} href={`/${p.slug}/dosage`}
            className={dose.prominent
              ? "inline-block font-medium text-plum-500 underline underline-offset-4"
              : "mt-1 inline-block text-muted underline underline-offset-4 hover:text-plum"}>
            {dose.label}
          </Link>
        </div>
      </Section>

      {/* Safety */}
      {p.safety && p.safety.length > 0 && (
        <Section id="safety" title="Safety & limitations">
          <div className="space-y-4">
            {p.safety.map((s, i) => (
              <div key={i} className="max-w-prose">
                <p className="leading-relaxed text-ink/85">{s.text}</p>
                {s.source && <Cite s={s.source} index={refIndex(s.source.href)} className="mt-1" />}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Regulatory */}
      <Section id="regulatory" title="Regulatory status by region">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
          <form action={`/peptides/${p.slug}#regulatory`} method="get" className="flex flex-wrap items-center gap-2">
            <label htmlFor="region" className="mr-2 text-sm font-medium">Region</label>
            <select key={region} name="region" id="region" defaultValue={region}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-plum">
              {Object.entries(regions).map(([code, title]) =>
                <option key={code} value={code}>{title}</option>)}
            </select>
            <button className="rounded-full bg-plum px-4 py-2 text-sm font-medium text-white" type="submit">Apply</button>
          </form>
          <h3 className="mt-5 font-serif text-xl text-plum">{regions[region]} · {labels[status]}</h3>
          {detail && <p className="mt-2">{detail}</p>}
          {status === "unknown" && <p className="mt-2 leading-relaxed">
            We could not verify a current medicine classification for {p.name} in this region.
            An inconclusive search cannot establish whether a use is permitted or prohibited.
          </p>}
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <a className="text-plum-500 underline underline-offset-4" href={citation_url}>
              {authority[region]} {detail ? "source" : "database"}
            </a>
            <span>Checked <time dateTime={checked_at}>{fmtDate(checked_at)}</time></span>
          </p>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-muted">
            Medicine authorizations cover specific products and uses. They do not extend to research-grade material
            or establish local availability, possession or import rules.
            {region === "EU" && " The EMA covers central authorizations. National decisions can differ."}
          </p>
          {p.regulatory && <div className="mt-5 border-t border-line pt-4">
            <h3 className="font-serif text-lg text-plum">Regulatory history across markets</h3>
            <p className="mt-3 leading-relaxed text-ink/85">
              {p.regulatory.detail}
            </p>
            {p.regulatory.source && (
              <Cite s={p.regulatory.source} index={refIndex(p.regulatory.source.href)} className="mt-3" />
            )}
          </div>}
        </div>
      </Section>

      {/* In the news */}
      {inTheNews.length > 0 && (
        <Section id="news" title="In the news">
          <div className="grid gap-4">
            {inTheNews.map((n) => (
              <NewsCard key={n.slug} story={n} />
            ))}
          </div>
        </Section>
      )}

      {/* FAQ */}
      {p.faqs && p.faqs.length > 0 && (
        <Section id="faq" title="Frequently asked">
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
            {p.faqs.map((f, i) => (
              <details key={i} className="group px-5 py-4" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-medium text-plum">
                  {f.q}
                  <span
                    aria-hidden
                    className="shrink-0 text-muted transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-prose leading-relaxed text-ink/85">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </Section>
      )}

      {/* Open questions */}
      {p.openQuestions && p.openQuestions.length > 0 && (
        <Section id="open-questions" title="Open questions">
          <div className="rounded-2xl bg-plum px-6 py-6 text-surface">
            <ol className="space-y-4">
              {p.openQuestions.map((q, i) => (
                <li key={i} className="flex gap-4">
                  <span
                    aria-hidden
                    className="shrink-0 font-mono text-sm text-gold"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-2">
                    <p className="max-w-prose font-serif text-lg leading-snug">
                      {q}
                    </p>
                    <div>
                      <ShareRow
                        text={q}
                        path={`/peptides/${p.slug}#open-questions`}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-sm text-surface/70">
              We don&apos;t answer these. {pick(p.slug, OPEN_QUESTION_CODAS)}
            </p>
          </div>
          <ProposeQuestion subject={p.name} />
        </Section>
      )}

      {/* References */}
      {refs.length > 0 && (
        <Section id="references" title="References">
          <ol className="space-y-2">
            {refs.map((r, i) => (
              <li key={r.href} className="flex gap-2 text-sm text-ink/75">
                <span className="shrink-0 font-mono text-muted">[{i + 1}]</span>
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-plum-500 underline underline-offset-4 hover:text-plum-600"
                >
                  {r.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {headToHead.length > 0 && (
        <Section id="head-to-head" title="Head to head">
          <ul className="grid gap-4 sm:grid-cols-2">
            {headToHead.map((c) => {
              return (
                <li key={c.slug}>
                  <Link prefetch={false}
                    href={`/compare/${c.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-px hover:border-plum-500/30 hover:shadow-md"
                  >
                    <span className="font-serif text-lg font-semibold text-plum group-hover:text-plum-500">
                      {p.name}{" "}
                      <span className="font-sans text-sm text-muted">vs</span>{" "}
                      {c.other}
                    </span>
                    <span className="mt-2 text-sm leading-relaxed text-ink/75">
                      {c.hook}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {related.length > 0 && (
        <Section id="related" title="Related entries">
          <ul className="grid gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug} className="flex flex-col gap-2">
                <span className="text-xs font-medium text-plum-500">{r.topic}</span>
                <PeptideCard p={r} compact />
              </li>
            ))}
          </ul>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            {cats.map(c => (
              <li key={c.slug} className="flex flex-wrap items-baseline gap-x-4">
                <Link prefetch={false} href={`/peptides?category=${c.slug}`}
                  className="font-medium text-plum-500 underline underline-offset-4">
                  Browse {c.label.toLowerCase()}
                </Link>
                <Link prefetch={false} href={`/compare#${c.slug}`} className="hover:underline">
                  Compare {c.label.toLowerCase()} entries →
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Meta footer */}
      <div className="mt-14 border-t border-line pt-6 text-sm text-muted">
        <p>
          Written by {editorial.writtenBy}.{" "}
          {p.reviewedBy ? (
            <>
              Medically reviewed by {p.reviewedBy.name},{" "}
              {p.reviewedBy.credential}.
            </>
          ) : (
            <>Medical review: {editorial.reviewStatus}.</>
          )}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          {p.updated && <span>Last updated {fmtDate(p.updated)}.</span>}
          <span>Reviewed {fmtDate(p.reviewed)}.</span>
          {overdue && (
            <span className="inline-flex items-center rounded-full bg-caution-bg px-2 py-0.5 text-xs font-medium text-caution ring-1 ring-caution-ring/20 ring-inset">
              Review overdue
            </span>
          )}
        </p>
        <p className="mt-3">
          {correction.before}{" "}
          <a
            href={`mailto:${editorial.contact}?subject=${encodeURIComponent(`Correction: ${p.name}`)}`}
            className="font-medium text-plum-500 underline-offset-4 hover:underline"
          >
            Report a correction
          </a>
          {correction.after}
        </p>
        {p.changelog && p.changelog.length > 0 && (
          <details className="mt-2">
            <summary className="cursor-pointer text-plum-500">
              Update history
            </summary>
            <ul className="mt-2 space-y-1 pl-4">
              {p.changelog.map((c, i) => (
                <li key={i}>
                  <span className="font-mono text-xs">{c.date}</span> — {c.note}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </main>
    </>
  );
}
