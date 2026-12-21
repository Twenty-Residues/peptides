import type { GetServerSideProps } from "next";
import Link from "next/link";
import Head from "next/head";
import { track } from "@vercel/analytics";
import { site } from "@/lib/site";
import { loadData } from "../../../data/catalog";
import { outbound, priceGroups } from "../../../data/prices";

type Entry = { name: string; slug: string; vendors: number; offers: number };
type Props = {
  entries: Entry[];
  entry: Entry | null;
  groups: ReturnType<typeof priceGroups>;
  descending: boolean;
};

// Evaluate staleness at request time, including on days without a deployment.
// No request to a vendor and no distributor metadata in the browser bundle.
export const getServerSideProps: GetServerSideProps<Props> = async ({ params, query }) => {
  const path = params?.compound ?? [];
  if (!Array.isArray(path) || path.length > 1) return { notFound: true };
  const data = loadData();
  if (!data.offers.length) return { notFound: true };
  const entries = data.compounds.flatMap(({ id, name, slug }) => {
    const offers = data.offers.filter(o => o.compound_id === id);
    if (!offers.length) return [];
    return [{ name, slug, vendors: new Set(offers.map(o => o.vendor_id)).size, offers: offers.length }];
  }).sort((a, b) => a.name.localeCompare(b.name, "en"));
  const match = path.length ? data.compounds.find(c => c.slug === path[0]) : undefined;
  const entry = entries.find(e => e.slug === match?.slug) ?? null;
  if (path.length && !entry) return { notFound: true };
  const descending = query.order === "desc";
  const groups = match ? priceGroups(data, match.id, descending, Date.now()) : [];
  return { props: { entries: entry ? [] : entries, entry, groups, descending } };
};

const link = "font-medium text-plum-500 underline decoration-plum-500/40 underline-offset-4 hover:decoration-current";
const headings = ["Vendor", "Vial", "Price / mg", "COA", "Ships from", "Stock", "Last checked"];
const notice = "Research use only (RUO) · Not medical advice. Listings are not endorsements.";

function Cell({ name, children }: { name: string; children: React.ReactNode }) {
  return <td className="px-4 py-3 max-lg:grid max-lg:grid-cols-[38%_1fr] max-lg:gap-3 max-lg:border-t max-lg:border-line">
    <span aria-hidden="true" className="text-muted lg:hidden">{name}</span>
    <div>{children}</div>
  </td>;
}

export default function Matrix({ entry, entries, descending, groups }: Props) {
  const title = entry ? entry.name + " prices per mg" : "Research peptide prices";
  const path = entry ? "/prices/" + entry.slug : "/prices";
  const crumbs = [["Home", "/"], ["Prices", "/prices"], ...(entry ? [[entry.name, path]] : [])];
  const graph = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, href], i) =>
      ({ "@type": "ListItem", position: i + 1, name, item: site.url + href })),
  };
  return (
    <main id="main" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <Head>
        <title>{title + " · Peptides.info"}</title>
        <link rel="canonical" href={site.url + path} />
        <meta name="description" content={title + " by vial size, currency, availability, certificate and observation date."} />
        <link rel="icon" href="/icon.svg" />
      </Head>
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }} />
      <nav className="flex gap-2 text-sm text-muted" aria-label="Breadcrumb">
        {crumbs.slice(0, -1).map(([name, href]) => <span key={href}><Link href={href}>{name}</Link> /</span>)}
        <span aria-current="page">{crumbs.at(-1)![0]}</span>
      </nav>
      <h1 className="mt-7 break-words font-serif text-4xl text-plum sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-prose leading-relaxed">
        We divide the reported single-vial amount in local currency by its labeled mass.
        Currencies stay separate. Shipping and tax are not added. A certificate of analysis (COA)
        is a vendor document and does not establish independent verification.
      </p>
      <p className="mt-4 max-w-prose border-l-4 border-gold pl-3 text-sm">{notice}</p>
      {!entry && <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-surface">
        {entries.map(item => <li key={item.slug}>
          <Link href={"/prices/" + item.slug} prefetch={false} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-plum-050">
            <span className={link}>{item.name}</span>
            <span className="text-sm text-muted">{item.vendors} {item.vendors === 1 ? "vendor" : "vendors"} · {item.offers} {item.offers === 1 ? "listing" : "listings"} →</span>
          </Link>
        </li>)}
      </ul>}
      {entry && <>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Link className={link} href={"/peptides/" + entry.slug}>{entry.name} evidence and safety →</Link>
          <Link className="rounded-full bg-plum px-4 py-2 text-sm font-medium text-white" prefetch={false}
            href={descending ? path : path + "?order=desc"}>
            Sort per mg · {descending ? "Lowest first ↑" : "Highest first ↓"}
          </Link>
        </div>
        {groups.map(({ currency, rows }) => (
          <section key={currency} className="mt-8">
            <h2 className="font-serif text-2xl text-plum">{currency} · {rows.length} {rows.length === 1 ? "listing" : "listings"}</h2>
            <p className="mt-1 text-sm text-muted">{descending ? "Highest" : "Lowest"} cost per mg first. Unavailable vials appear last.</p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="w-full text-left text-sm leading-relaxed max-lg:block max-lg:[&_caption]:block max-lg:[&_thead]:sr-only max-lg:[&_tbody]:block max-lg:[&_tr]:block">
                <caption className="caption-bottom p-4 text-left text-xs text-muted">{entry.name} · {currency} · {notice}</caption>
                <thead className="bg-plum-050 text-plum"><tr>{headings.map((h, i) =>
                  <th scope="col" className="p-4" key={h} aria-sort={i === 2 ? (descending ? "descending" : "ascending") : undefined}>{h}</th>)}</tr></thead>
                <tbody>{rows.map(row => {
                  const recordClick = () => track("outbound_click", outbound(row));
                  return <tr key={row.id} className={"border-t border-line align-top " + (row.stale ? "bg-background text-muted" : "text-ink")}>
                    <th scope="row" className="p-4 max-lg:block max-lg:bg-plum-050">
                      <a href={row.url} className={link} target="_blank" onClick={recordClick}
                        rel={row.affiliate ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}>{row.vendor} ↗</a>
                      {row.affiliate && <span className="block text-xs">Affiliate link</span>}
                    </th>
                    <Cell name="Vial">{row.vial_mg} mg<div className="text-xs tabular-nums">{currency} {(row.price_cents / 100).toFixed(2)}</div></Cell>
                    <Cell name="Price / mg"><strong className="tabular-nums">{currency === "USD" ? "$" : currency + " "}{row.unit}</strong></Cell>
                    <Cell name="COA">{row.coa_url ?
                      <a href={row.coa_url} className={link} target="_blank" rel="noopener noreferrer">Certificate ↗</a> :
                      "No COA provided"}</Cell>
                    <Cell name="Ships from">{row.shipsFrom}</Cell>
                    <Cell name="Stock">{row.in_stock ? "Available" : "Out of stock"}</Cell>
                    <Cell name="Last checked">
                      <time dateTime={row.last_checked_at}>{row.last_checked_at.slice(0, 10)} <span className="block text-xs">{row.last_checked_at.slice(11, 16)} UTC</span></time>
                      {row.stale && <span className="mt-1 inline-block rounded-md bg-caution-bg px-2 py-1 text-xs font-medium text-caution">Price may have changed</span>}
                    </Cell>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          </section>
        ))}
      </>}
    </main>
  );
}
