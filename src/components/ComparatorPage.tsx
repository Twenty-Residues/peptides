import { renderToStaticMarkup } from "react-dom/server";
import type { ComparatorView } from "../../data/catalog";
import { TierBadge } from "@/lib/evidence";
import { reviewMetadata } from "@/lib/review";
import { editorial, site } from "@/lib/site";
import { Cite, Heading, pageSources, RecordPage, SourceList, type Passage } from "./EditorialRecord";
import { ReviewByline } from "./ReviewByline";

const schemaType = { drug: "Drug", supplement: "DietarySupplement", procedure: "MedicalProcedure" } as const;

/** A peptide against a treatment outside the catalog. Server only. */
export function ComparatorPage({ record: c }: { record: ComparatorView }) {
  const refs = pageSources([
    c.hook, c.summary, c.direct, c.mechanism, c.differences.flatMap(d => [d.a, d.b]),
    c.focusA, c.focusB, c.combination, c.findings, c.faqs.flatMap(f => f.a),
  ].flat());
  const prose = (items: Passage[]) => items.map((p, i) => (
    <span key={i}>{i > 0 && " "}{p.text}<Cite source={p.source} refs={refs} /></span>
  ));
  const body = "mt-3 max-w-prose leading-relaxed text-ink/85";
  const link = "font-medium text-plum-500 underline underline-offset-4 hover:text-plum";
  const dates = { updated: c.updated ?? undefined, reviewed: c.reviewed ?? undefined };
  const monograph = "/peptides/" + c.peptide.slug;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalWebPage", name: c.title,
    url: `${site.url}/compare/${c.page}`, description: plain(c.summary),
    ...reviewMetadata(dates, editorial.writtenBy),
    author: { "@type": "Organization", name: editorial.writtenBy },
    about: [
      { "@type": "Drug", name: c.peptide.name, url: site.url + monograph },
      { "@type": schemaType[c.type], name: c.name },
    ],
    citation: refs.map(r => ({ "@type": "CreativeWork", name: r.label, url: r.href })),
  };
  return (
    <RecordPage title={c.title} eyebrow="Head to head"
      trail={[{ name: "Compare", path: "/compare" }, { name: c.title, path: "/compare/" + c.page }]}>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <p className="mt-6 max-w-prose font-serif text-2xl leading-snug font-medium text-plum">{prose(c.hook)}</p>
      <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink/85">{prose(c.summary)}</p>

      <aside className="mt-6 border-l-4 border-gold pl-4 text-sm leading-relaxed">
        <p>{c.description} It has no evidence tier here, because <a href="/methodology" className={link}>the
          Standard</a> grades peptide claims. We name each study type instead.</p>
        <p className="mt-3">Research questions in both records:</p>
        <ul className="mt-2 flex flex-wrap gap-2">{c.shared.map(use =>
          <li key={use} className="rounded-full bg-plum-050 px-3 py-1 text-plum">{use}</li>)}</ul>
      </aside>

      <Heading>Has a study compared them directly?</Heading>
      <p className={body}>{prose(c.direct)}</p>

      <Heading>How each one works</Heading>
      <p className={body}>{prose(c.mechanism)}</p>

      <Heading>Where they differ</Heading>
      <p className="mt-3 max-w-prose text-sm text-muted">
        These results come from different studies. The numbers cannot be compared directly unless a row says so.
      </p>
      <table className="mt-5 block w-full rounded-2xl border border-line bg-surface text-left text-sm leading-relaxed shadow-sm sm:table sm:table-fixed">
        <caption className="sr-only">Differences between {c.peptide.name} and {c.name}</caption>
        <thead className="max-sm:sr-only">
          <tr className="border-b border-line text-xs font-medium tracking-wide text-muted uppercase">
            {["Aspect", c.peptide.name, c.name].map(name => <th key={name} scope="col" className="px-5 py-3">{name}</th>)}
          </tr>
        </thead>
        <tbody className="block divide-y divide-line sm:table-row-group">
          {c.differences.map(d => (
            <tr key={d.aspect} className="block py-3 align-top sm:table-row">
              <th scope="row" className="block px-5 py-2 font-serif text-base font-semibold text-plum sm:table-cell sm:py-4">{d.aspect}</th>
              {[d.a, d.b].map((cell, i) => (
                <td key={i} className="block px-5 py-2 text-ink/85 sm:table-cell sm:py-4">
                  <span aria-hidden className="block font-semibold text-plum sm:hidden">{i ? c.name : c.peptide.name}</span>
                  {prose([cell])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <Heading>Which research fits your question?</Heading>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        {[[c.peptide.name, c.focusA] as const, [c.name, c.focusB] as const].map(([name, items]) => (
          <div key={name}>
            <h3 className="font-serif text-lg font-semibold text-plum">{name}</h3>
            <p className="mt-2 leading-relaxed text-ink/85">{prose(items)}</p>
          </div>
        ))}
      </div>
      <h3 className="mt-6 font-serif text-lg font-semibold text-plum">Combination evidence</h3>
      <p className={body}>{prose(c.combination)}</p>

      <Heading>{c.name}: what the studies found</Heading>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {c.findings.map(f => (
          <li key={f.text} className="py-4 text-sm leading-relaxed text-ink/85">
            <strong className="block text-xs font-medium tracking-wide text-muted uppercase">{f.study}</strong>
            {prose([f])}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-ink/85">
        <a href={monograph} className={link}>Read the {c.peptide.name} monograph</a> for its own claims
        {c.peptide.tier ? <>. Its strongest is <TierBadge tier={c.peptide.tier} />.</> : "."}
      </p>

      {c.faqs.length > 0 && <>
        <Heading>Frequently asked</Heading>
        {c.faqs.map(f => (
          <div key={f.q} className="mt-5">
            <h3 className="font-serif text-lg font-semibold text-plum">{f.q}</h3>
            <p className="mt-2 max-w-prose leading-relaxed text-ink/85">{prose(f.a)}</p>
          </div>
        ))}
      </>}

      <SourceList refs={refs} />
      <div className="mt-10 text-sm text-muted"><ReviewByline entry={dates} /></div>
    </RecordPage>
  );
}

const plain = (items: { text: string }[]) => items.map(p => p.text).join(" ");

export type ComparatorHtml = { title: string; description: string; url: string; html: string };

// Pages Router boundary. The record components load the catalog, so they stay on the server.
export function comparatorPage(c: ComparatorView): ComparatorHtml {
  return {
    title: c.title, description: plain(c.summary), url: `${site.url}/compare/${c.page}`,
    html: renderToStaticMarkup(<ComparatorPage record={c} />),
  };
}
