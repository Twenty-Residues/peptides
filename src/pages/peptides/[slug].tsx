import { selectionUrl } from "@/lib/selection";
import { historySnapshot } from "@/components/EvidenceHistory";
import { Header } from "@/components/Header";
import { buildSearchIndex } from "@/lib/search";
import { packSearchIndex, unpackSearchIndex } from "@/lib/search-transport";
import { comparatorPairs } from "@/lib/editorial";
import { ReviewByline } from "@/components/ReviewByline";
import { PageHead } from "@/components/PageHead";
import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import { parseData } from "../../../data/schema";
import { authority, regions, selectRegion, type Entry } from "../../../data/regions";
import records from "../../../data/records.json";
import { coverage } from "../../../data/studies";
import Link from "next/link";
import { Disclaimer } from "@/components/Disclaimer";
import { monographPreview } from "@/lib/monograph-preview";
import { compactCard } from "@/lib/discovery";
import {
  efficacyTiers,
  getPeptide,
  type Source,
} from "@/lib/peptides";
import { evidenceFloor, TierBadge } from "@/lib/evidence";
import { MolecularIdentity } from "@/components/MolecularIdentity";
import { molecularPresentation } from "@/lib/molecular-presentation";
import { researchSnapshot } from "@/components/ResearchSnapshot";
import { monographReferences } from "@/lib/monograph-references";
import { complexLinksFor } from "@/lib/structural-pharmacology";
import { receptorLinksFor } from "@/lib/receptor-intelligence";
import { atlasFamilyFor, atlasSelections } from "@/lib/biological-atlas";
import { registeredClaims } from "@/lib/claim-registry";
import { editorial, site } from "@/lib/site";
import { categoriesFor } from "@/lib/categories";
import { published } from "@/lib/editorial";
import { relatedPeptides, sharedTopics } from "@/lib/related";
import { comparisonsFor, pairOf } from "@/lib/comparisons";
import { PeptideCard } from "@/components/PeptideCard";
import { newsForCompound } from "@/lib/news";
import { NewsCard } from "@/components/NewsCard";
import { compactNewsCard } from "@/lib/news-card";
import { ProposeQuestion } from "@/components/ProposeQuestion";
import { Contraindications, contraindicationsTitle } from "@/components/Contraindications";
import { ShareRow } from "@/components/ShareRow";
import { SupersededBanner } from "@/components/SupersededBanner";
import { reviewOverdue, todayIso } from "@/lib/review";
import { breadcrumbs, faqPage, medicalWebPage, substance } from "@/lib/structured-data";
import { JsonLd } from "@/components/JsonLd";
import {
  CORRECTION_LINES,
  DISCLAIMER_LEADS,
  OPEN_QUESTION_CODAS,
  doseLink,
  pick,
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

const searchIndex = packSearchIndex(buildSearchIndex());
const { jurisdictions } = parseData(records, "records");

export const getServerSideProps = (async ({ params, req, query, res }) => {
  const p = getPeptide(String(params?.slug));
  if (!p) return { notFound: true };
  res.setHeader("Cache-Control", "private, no-store");
  const region = selectRegion(query.region, req.headers["x-vercel-ip-country"]);
  const entry = jurisdictions.find(r => r.compound_id === p.slug && r.region === region);
  if (!entry) throw new Error(p.slug + ": missing " + region);
  const floor = evidenceFloor(efficacyTiers(p));
  const overdue = reviewOverdue(p.reviewed, todayIso());
  const headToHead = [
    ...comparisonsFor(p).map(c => ({
      slug: c.slug, hook: c.hook, other: pairOf(c).find(x => x.slug !== p.slug)!.name,
    })),
    ...comparatorPairs().filter(c => c.peptide.slug === p.slug).map(c => ({ slug: c.slug, hook: c.hook, other: c.name })),
  ];
  const selected = atlasSelections.find(row => row.slug === p.slug);
  const targets = receptorLinksFor(p.slug);
  const peers = atlasSelections.flatMap(row => {
    if (!selected || row.slug === p.slug || row.family !== selected.family) return [];
    const common = receptorLinksFor(row.slug).filter(t => targets.some(r => t.slug === r.slug));
    const sameFocus = row.relation === selected.relation && row.focus === selected.focus &&
      ["Hormone signal", "Receptor agonism", "Molecular interaction"].includes(row.relation);
    if (!common.length && !sameFocus) return [];
    const structures = common.flatMap(t => complexLinksFor(row.slug,t.slug)
      .filter(() => complexLinksFor(p.slug,t.slug).length > 0));
    return [{ slug: row.slug, name: getPeptide(row.slug)!.name,
      reason: common.length ? common.map(t => t.symbol).join(" · ") : row.focus, structures }];
  });
  const history = historySnapshot(p);
  const archive = history && p.changelog
    ? [...p.changelog].sort((a, b) => b.date.localeCompare(a.date))
    : p.changelog;
  return { props: {
    imageAlt: monographPreview(p).alt,
    history, p: {
      ...p,
      ...(archive ? { changelog: archive } : {}),
      claims: registeredClaims(p).map(({ claim, id, revisions }) => ({
        ...claim, id, revision: revisions.length,
      })),
    }, searchIndex, headToHead, entry, cats: categoriesFor(p), related: relatedPeptides(p).map(q => ({
      ...compactCard(q), topic: sharedTopics(p, q)[0].label,
    })),
    terms: published.glossary.filter(g => g.compounds.includes(p.slug)).map(g => ({ slug: g.slug, term: g.term })),
    inTheNews: newsForCompound(p.slug).slice(0, 3).map(compactNewsCard),
    research: researchSnapshot(p, entry, labels[entry.status], floor, overdue),
    molecular: molecularPresentation(p),
    atlasFamily: atlasFamilyFor(p.slug) ?? null,
    receptorLinks: targets, peers,
    complexLinks: complexLinksFor(p.slug),
    overdue,
    dose: doseLink(coverage(p.slug).status),
  } };
}) satisfies GetServerSideProps;

export default function PeptidePage({
  imageAlt, history, p, searchIndex, headToHead, entry, cats, related, terms, inTheNews, research, molecular, overdue, dose, atlasFamily, receptorLinks, complexLinks, peers,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const { region, status, detail, citation_url, checked_at } = entry;
  const correction = pick(p.slug, CORRECTION_LINES);
  const disclaimer = (
    <div className="mt-8 max-w-prose rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
      <p className="font-medium text-ink/75">{pick(p.slug, DISCLAIMER_LEADS)}</p>
      <Disclaimer className="mt-1" />
    </div>
  );

  const refs = monographReferences(p);
  const title = p.name + " — Evidence and regulatory status";
  const description = p.summary.length <= 165 ? p.summary :
    `Explore ${p.name} research by evidence tier, review regulatory status by region and trace the findings to ${refs.length} references.`;
  const refIndex = (href?: string) =>
    href ? refs.findIndex((r) => r.href === href) + 1 : 0;

  const claimCard = (c: typeof p.claims[number]) => (
    <li key={c.id} id={`claim-${c.id}`}
      className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 shadow-sm target:outline-2 target:outline-plum-500">
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <p className="leading-relaxed text-ink">{c.text}</p>
        <div className="shrink-0">
          {c.kind === "regulatory" ? (
            <span title="Regulatory provenance, not efficacy"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs font-medium text-muted">
              <span className="font-mono">T{c.tier}</span> Regulatory
            </span>
          ) : <TierBadge tier={c.tier} />}
        </div>
      </div>
      {c.source && <Cite s={c.source} index={refIndex(c.source.href)} className="mt-3" />}
      {c.supersededBy && <SupersededBanner s={c.supersededBy} scope="claim" className="mt-3" />}
      <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-muted">
        <a href={`#claim-${c.id}`} aria-label={`Permalink to claim ${c.id}`}
          className="font-mono underline underline-offset-4 hover:text-plum">{c.id}</a>
        <span>· Revision {c.revision}</span>
      </div>
    </li>
  );
  const regulatoryClaims = p.claims.filter(c => c.kind === "regulatory");

  const chemical = molecular?.record;
  const cid = chemical?.pubchem.href.match(/^https:\/\/pubchem\.ncbi\.nlm\.nih\.gov\/compound\/([1-9]\d*)$/)?.[1];
  const subject = {
    ...substance(p),
    ...(chemical && cid ? {
      identifier: { "@type": "PropertyValue", propertyID: "PubChem CID", value: cid,
        name: chemical.form, url: chemical.pubchem.href },
    } : {}),
  };
  const jsonLd = [
    { ...medicalWebPage({ name: title, path: "/peptides/" + p.slug, description: p.summary, dates: p, sources: refs, about: [subject] }),
      mentions: [
        ...receptorLinks.map(t => ({ "@id": site.url + "/receptors/" + t.slug + "#protein", name: t.symbol })),
        ...complexLinks.map(c => ({ "@id": site.url + "/structures#" + c.id, name: "PDB " + c.pdb })),
      ],
    },
    breadcrumbs([{ name: "Catalog", path: "/peptides" }, { name: p.name, path: "/peptides/" + p.slug }]),
    ...faqPage(p.faqs),
  ];

  const toc = [
    p.mechanism && { id: "how-it-works", label: "How it works" },
    molecular && p.sequence && { id: "molecular-identity", label: "Molecular identity" },
    { id: "evidence", label: "What it's studied for" },
    p.safety?.length && { id: "safety", label: "Safety" },
    p.safety?.length && p.contraindications && { id: "contraindications", label: contraindicationsTitle(p.contraindications) },
    { id: "regulatory", label: "Regulatory status" },
    inTheNews.length && { id: "news", label: "In the news" },
    p.faqs?.length && { id: "faq", label: "FAQ" },
    p.openQuestions?.length && {
      id: "open-questions",
      label: "Open questions",
    },
    refs.length && { id: "references", label: "References" },
    terms.length && { id: "terms", label: "Terms used here" },
    headToHead.length && { id: "head-to-head", label: "Head to head" },
    related.length && { id: "related", label: "Related entries" },
    history && { id: "evidence-history", label: "Evidence history" },
  ].filter(Boolean) as { id: string; label: string }[];

  return (
    <>
    <Header index={unpackSearchIndex(searchIndex)} />
    <main id="main" className="peptide-profile">
      <PageHead title={title} share={title + " · " + site.name} description={description}
        path={"/peptides/" + p.slug} image={"/peptides/" + p.slug} alt={imageAlt} />
      <JsonLd nodes={jsonLd} />
      <div className="profile-intro">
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
        <p className="profile-class">
          {p.class}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-medium text-plum">{p.name}</h1>
          {research.headerTier && <TierBadge tier={research.headerTier} />}
        </div>
        {p.aka && p.aka.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            Also known as {p.aka.join(", ")}
          </p>
        )}

        <div className="profile-actions">
          <a href={selectionUrl("/peptides", [p.slug])} aria-label={`Compare ${p.name} with other peptides`}>
            Compare peptides <span aria-hidden>→</span>
          </a>
          <a href="#evidence">Evidence</a>
          {refs.length > 0 && <a href="#references">References ({refs.length})</a>}
        </div>

        {/* Verdict */}
        <p className="mt-6 max-w-prose font-serif text-2xl leading-snug font-medium text-plum">
          {p.hook}
        </p>

        <div dangerouslySetInnerHTML={{ __html: research.html }} />

        {/* Summary: the lead evidence fact comes first */}
        <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink/85">
          {p.summary}
        </p>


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
      </div>

      <div className="profile-index">
        <nav aria-label="On this page">
          <p>On this page</p>
          <ol>
            {toc.map((t) => (
              <li key={t.id}><a href={`#${t.id}`}>{t.label}</a></li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="profile-body">
        {/* How it works */}
        {p.mechanism && (
          <Section id="how-it-works" title="How it works">
            <p className="max-w-prose leading-relaxed text-ink/85">
              {p.mechanism}
            </p>
            {["tesamorelin", "sermorelin", "ipamorelin", "ghrp-2", "ghrp-6", "cjc-1295", "hexarelin"].includes(p.slug) && <Link href="/guides/recombinant-human-growth-hormone#signal" className="mt-4 block text-sm text-plum-500 underline underline-offset-4">How does stimulating GH release differ from supplying the hormone?</Link>}
            {atlasFamily && <Link href={`/atlas#${p.slug}`} className="mt-3 inline-block text-sm text-plum-500 underline underline-offset-4">Biological atlas: {atlasFamily.name}</Link>}
            {receptorLinks.length > 0 && <div className="mt-3 flex flex-wrap gap-3 text-sm"><span className="text-muted">Receptor observations:</span>{receptorLinks.map(t => <Link key={t.slug} href={`/receptors/${t.slug}#${p.slug}`} className="font-mono text-plum-500 underline underline-offset-4">{t.symbol}</Link>)}</div>}
            {complexLinks.length > 0 && <div className="mt-3 flex flex-wrap gap-3 text-sm"><span className="text-muted">Experimental complexes:</span>{complexLinks.map(c => <Link key={c.pdb} href={`/structures#${c.id}`} className="font-mono text-plum-500 underline underline-offset-4">{c.symbol} · {c.pdb}</Link>)}</div>}
            {peers.length > 0 && <div className="mt-5 border-t border-line pt-4 text-sm">
              <h3 className="font-semibold text-plum">Shared targets and pathways</h3>
              <p className="mt-1 text-muted">A shared target does not establish equivalent effects.</p>
              <ul className="mt-3 space-y-2">
                {peers.map(q => <li key={q.slug} className="flex flex-wrap items-baseline gap-x-3">
                  <a href={`/peptides/${q.slug}#how-it-works`} className="text-plum-500 underline underline-offset-4">{q.name}</a>
                  <span>{q.reason}</span>
                  {q.structures.map(c => <a key={c.pdb} href={`/structures#${c.id}`} className="font-mono text-plum-500 underline underline-offset-4">{c.symbol} · {c.pdb}</a>)}
                </li>)}
              </ul>
            </div>}
          </Section>
        )}

        {/* Standard disclaimer, verbatim, below the first section */}
        {disclaimer}

        {molecular && p.sequence && (
          <Section id="molecular-identity" title="Molecular identity">
            <MolecularIdentity name={p.name} sequence={p.sequence} molecular={molecular} />
          </Section>
        )}

        {/* Evidence matrix */}
        {p.supersededBy && (
          <SupersededBanner s={p.supersededBy} scope="entry" className="mt-14" />
        )}
        <Section id="evidence" title="What it's studied for">
          <p className="mb-5 max-w-prose text-sm text-muted">
            One claim per card, each with its own tier and source. Tiers 1 and 2
            are human clinical data. Tier 3 is animal and cell work; Tier 4 is
            early signals and theory. Each finding has a permanent claim link and a revision number.
            See the <Link href="/data" className="underline underline-offset-4 hover:text-plum">open data</Link> for revision records.
          </p>
          <ul className="space-y-4">
            {p.claims.filter(c => c.kind !== "regulatory").map(claimCard)}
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
            {p.contraindications && (
              <Contraindications rows={p.contraindications}
                cite={s => <Cite s={s} index={refIndex(s.href)} className="mt-3" />} />
            )}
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
          {regulatoryClaims.length > 0 && (
            <div className="mt-6">
              <h3 className="font-serif text-lg text-plum">Regulatory claim records</h3>
              <p className="mt-2 max-w-prose text-sm text-muted">
                These cited regulatory facts retain their own identifiers and are not evidence of efficacy.
                They do not replace the region-specific status above.
              </p>
              <ul className="mt-4 space-y-4">{regulatoryClaims.map(claimCard)}</ul>
            </div>
          )}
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
            <a className="mb-4 inline-block text-sm text-plum-500 underline underline-offset-4" href="/sources">Find a publication and follow its citations →</a>
            <ol className="space-y-2">
              {refs.map((r, i) => (
                <li key={r.href} id={`ref-${i + 1}`} tabIndex={-1}
                  className="flex scroll-mt-24 gap-2 text-sm text-ink/75 target:bg-plum-050 target:outline-2 target:outline-plum-500">
                  <span className="shrink-0 font-mono text-muted">[{i + 1}]</span>
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-plum-500 underline underline-offset-4 hover:text-plum-600"
                  >
                    {r.label}
                    {r.href.match(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/)?.[1] && !/PMID/i.test(r.label) &&
                      <span className="ml-2 inline-block font-mono text-xs">PMID {r.href.split("/")[3]}</span>}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ol>
          </Section>
        )}

        {terms.length > 0 && (
          <Section id="terms" title="Terms used here">
            <ul className="flex flex-wrap gap-2">
              {terms.map((t) => (
                <li key={t.slug}>
                  <Link prefetch={false} href={`/glossary/${t.slug}`}
                    className="inline-block rounded-full bg-plum-050 px-3 py-1 text-sm font-medium text-plum-500 hover:underline">
                    {t.term}
                  </Link>
                </li>
              ))}
            </ul>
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
                  <PeptideCard p={r} />
                  <a className="profile-pair" href={selectionUrl("/compare", [p.slug, r.slug])}
                    aria-label={`Compare ${p.name} with ${r.name}`}>
                    Compare pair <span aria-hidden>→</span>
                  </a>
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

        {history && (
          <section id="evidence-history" aria-labelledby="history-title" className="mt-14 scroll-mt-24"
            dangerouslySetInnerHTML={{ __html: history.html }} />
        )}

        {/* Meta footer */}
        <div className={history ? "mt-6 text-sm text-muted" : "mt-14 border-t border-line pt-6 text-sm text-muted"}>
          <ReviewByline entry={p} overdue={overdue} />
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
                {history ? `All ${p.changelog.length} editorial notes` : "Update history"}
              </summary>
              <ul className="mt-2 space-y-1 pl-4">
                {p.changelog.map((c, i) => (
                  <li key={i}>
                    <span className="font-mono text-xs">{c.date}</span> — {c.note}
                    {history?.correction && c.id === history.correction.target && (
                      <a className="ml-1 text-plum-500 underline" href="#evidence-history">
                        See correction from {history.date}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </main>
    </>
  );
}
