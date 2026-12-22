import type { InferGetStaticPropsType } from "next";
import Head from "next/head";
import Link from "next/link";
import { site } from "@/lib/site";
import { loadData } from "../../../data/catalog";
import { priceRanges } from "../../../data/prices";

// Rebuilt daily so a range crossing the one-year mark is flagged without a deploy.
export function getStaticProps() {
  const groups = priceRanges(loadData(), Date.now());
  return { props: { groups, total: groups.reduce((n, g) => n + g.rows.length, 0) }, revalidate: 86_400 };
}

const link = "font-medium text-plum-500 underline decoration-plum-500/40 underline-offset-4 hover:decoration-current";
const title = "What peptide synthesis costs";
const description = "General list-price ranges for catalog peptides and custom peptide synthesis, with what moves the price. Not offers, and not prices for any compound on this site.";

const DRIVERS = [
  ["Length", "Each added residue is another coupling step, so longer peptides cost more and fail more often."],
  ["Purity", "Higher purity grades need more purification and lose more of the product along the way."],
  ["Scale", "The amount made. Cost per milligram usually falls as scale rises."],
  ["Modifications", "Cyclization, unnatural amino acids, labels and conjugates each add steps."],
  ["Difficult sequences", "Hydrophobic or aggregation-prone sequences can fail and need to be made again."],
  ["Analysis", "Whether HPLC and mass spectrometry reports are included in the quote."],
] as const;

function Cell({ name, children }: { name: string; children: React.ReactNode }) {
  return <td className="px-4 py-3 max-lg:grid max-lg:grid-cols-[38%_1fr] max-lg:gap-3 max-lg:border-t max-lg:border-line">
    <span aria-hidden="true" className="text-muted lg:hidden">{name}</span>
    <div>{children}</div>
  </td>;
}

export default function Prices({ groups, total }: InferGetStaticPropsType<typeof getStaticProps>) {
  const crumbs = [["Home", "/"], ["Synthesis costs", "/prices"]];
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <Head>
        <title>{title + " · Peptides.info"}</title>
        <link rel="canonical" href={site.url + "/prices"} />
        <meta name="description" content={description} />
        {!total && <meta name="robots" content="noindex" />}
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <link rel="icon" href="/icon.svg" />
      </Head>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: crumbs.map(([name, href], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + href })),
        }).replace(/</g, "\\u003c"),
      }} />
      <nav className="flex gap-2 text-sm text-muted" aria-label="Breadcrumb">
        <span><Link href="/">Home</Link> /</span>
        <span aria-current="page">Synthesis costs</span>
      </nav>

      <header className="mt-7 max-w-3xl">
        <h1 className="break-words font-serif text-4xl text-plum sm:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed">
          General ranges for research peptides made by synthesis companies: stock catalog peptides and
          custom-made sequences. They show how wide the spread is and what drives it. They are not
          offers, and not prices for any compound reviewed on this site.
        </p>
        <p className="mt-4 border-l-4 border-gold pl-3 text-sm">
          Research-grade peptides are laboratory reagents, not medicines. What a peptide costs says
          nothing about its evidence tier.
        </p>
      </header>

      <section className="mt-12" aria-labelledby="drivers">
        <h2 id="drivers" className="font-serif text-3xl text-plum">What moves the price</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {DRIVERS.map(([term, text]) => <div key={term}>
            <dt className="font-semibold text-plum">{term}</dt>
            <dd className="mt-1 leading-relaxed text-ink/80">{text}</dd>
          </div>)}
        </dl>
      </section>

      {groups.map(g => (
        <section key={g.category} id={g.category} className="mt-12 scroll-mt-24">
          <h2 className="font-serif text-3xl text-plum">{g.title}</h2>
          <p className="mt-2 max-w-prose text-ink/80">{g.blurb}</p>
          {g.rows.length === 0 ? <p className="mt-4 text-muted">No sourced ranges have been added yet.</p> :
            <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-surface" tabIndex={0} role="region" aria-label={g.title + " price ranges"}>
              <table className="w-full text-left text-sm leading-relaxed max-lg:block max-lg:[&_caption]:block max-lg:[&_thead]:sr-only max-lg:[&_tbody]:block max-lg:[&_tr]:block">
                <caption className="caption-bottom p-4 text-left text-xs text-muted">
                  Published list prices on the date shown, before shipping and tax. A quote for a real project can differ.
                </caption>
                <thead className="bg-plum-050 text-plum"><tr>
                  {["What's quoted", "Range", "Purity", "Scale", "Length", "Source"].map(h =>
                    <th scope="col" key={h} className="px-4 py-3 font-semibold">{h}</th>)}
                </tr></thead>
                <tbody>{g.rows.map(r => (
                  <tr key={r.id} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-3 font-semibold text-plum max-lg:block max-lg:bg-plum-050">
                      {r.item}{r.note && <span className="mt-1 block text-xs font-normal text-muted">{r.note}</span>}
                    </th>
                    <Cell name="Range"><strong className="tabular-nums">{r.range}</strong></Cell>
                    <Cell name="Purity">{r.purity ?? "Not stated"}</Cell>
                    <Cell name="Scale">{r.scale ?? "Not stated"}</Cell>
                    <Cell name="Length">{r.length ?? "Not stated"}</Cell>
                    <Cell name="Source">
                      <a className={link} href={r.source.url} rel="noopener noreferrer">{r.source.title}</a>
                      <time dateTime={r.observed_at} className="mt-1 block text-xs text-muted">Observed {r.observed_at}</time>
                      {r.dated && <strong className="mt-1 block text-xs text-caution">Over a year old</strong>}
                    </Cell>
                  </tr>
                ))}</tbody>
              </table>
            </div>}
        </section>
      ))}

      <footer className="mt-12 border-t border-line pt-6 text-sm text-muted max-w-prose">
        No supplier pays to appear here, and we take no referral fees. Ranges come from published price
        lists, each linked with the date we read it. <Link className={link} href="/methodology">How we source records →</Link>
      </footer>
    </main>
  );
}
