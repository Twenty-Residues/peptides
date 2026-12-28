import type { Metadata } from "next";
import Link from "next/link";
import { atlasFamilies, atlasRows, relations } from "@/lib/biological-atlas";
import { receptorLinksFor } from "@/lib/receptor-intelligence";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Biological atlas — peptide targets and pathways",
  description: "Explore peptide receptor families, molecular interactions, experimental pathways and unresolved mechanisms. Trace each entry to its monograph and cited evidence record.",
  alternates: { canonical: "/atlas" },
};

const relationStyle: Record<string, string> = {
  "Receptor agonism": "border-plum-500/30 bg-plum-050 text-plum",
  "Hormone signal": "border-plum-500/30 bg-plum-050 text-plum",
  "Molecular interaction": "border-line bg-surface text-ink",
  "Model finding": "border-line bg-surface text-ink",
  "Unresolved": "border-line bg-surface text-muted",
  "Retracted hypothesis": "border-caution-ring/40 bg-caution-bg text-caution",
};

export default function BiologicalAtlas() {
  const rows = atlasRows();
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "CollectionPage",
        name: "Biological atlas", url: site.url + "/atlas",
        description: metadata.description,
        isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
      }) }} />
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Biological atlas</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">From molecule to mechanism.</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          Navigate {rows.length} monographs by biological family, not intended use. Receptor activity, molecular binding,
          effects in experimental models and unresolved hypotheses are different kinds of evidence.
        </p>
        <p className="mt-3 text-sm text-muted">A shared family does not establish comparable efficacy, safety or interchangeability.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/peptides" className="text-plum-500 underline underline-offset-4">Compound catalog</Link>
          <Link href="/receptors" className="text-plum-500 underline underline-offset-4">Receptor intelligence</Link>
          <Link href="/map" className="text-plum-500 underline underline-offset-4">Therapy map</Link>
          <a href="/data/biological-atlas.json" className="text-plum-500 underline underline-offset-4">Atlas data (JSON)</a>
        </div>
      </header>
      <nav aria-label="Biological families" className="mt-10 grid overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3 gap-px">
        {atlasFamilies.map(f => <a key={f.id} href={`#${f.id}`} className="group flex min-h-24 items-start justify-between gap-4 bg-surface p-4 hover:bg-plum-050">
          <span className="font-serif text-lg leading-snug text-plum group-hover:underline">{f.name}</span>
          <span className="shrink-0 font-mono text-sm text-muted">{rows.filter(r => r.family === f.id).length}</span>
        </a>)}
      </nav>
      <div className="mt-8 border-y border-line py-4">
        <h2 className="text-sm font-medium text-plum">How to read the relationships</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {relations.map(r => <li key={r} className={`rounded-full border px-3 py-1 text-xs ${relationStyle[r]}`}>{r}</li>)}
        </ul>
        <p className="mt-3 max-w-prose text-sm text-muted">These are descriptive categories, not evidence grades. A context record may measure an outcome without demonstrating the proposed mechanism. The retraction record documents a withdrawn hypothesis, not a working target.</p>
      </div>
      {atlasFamilies.map(f => (
        <section key={f.id} id={f.id} className="mt-14 scroll-mt-24">
          <h2 className="font-serif text-2xl font-medium text-plum sm:text-3xl">{f.name}</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-muted">{f.detail}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {rows.filter(r => r.family === f.id).map(row => (
              <article key={row.slug} id={row.slug} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5 target:outline-2 target:outline-plum-500">
                <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${relationStyle[row.relation]}`}>{row.relation}</span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-plum"><Link href={`/peptides/${row.slug}`} className="hover:underline">{row.name}</Link></h3>
                <p className="mt-1 text-sm font-medium text-ink">{row.focus}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{row.mechanism}</p>
                <Link href={`/peptides/${row.slug}#how-it-works`} className="mt-2 inline-block text-xs text-plum-500 underline underline-offset-4">Monograph mechanism</Link>
                {receptorLinksFor(row.slug).length > 0 && <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="text-muted">Receptor records:</span>{receptorLinksFor(row.slug).map(t => <Link key={t.slug} href={`/receptors/${t.slug}#${row.slug}`} className="font-mono text-plum-500 underline underline-offset-4">{t.symbol}</Link>)}</div>}
                <details className="mt-4 border-t border-line pt-3">
                  <summary className="cursor-pointer text-sm font-medium text-plum">
                    {row.relation === "Retracted hypothesis" ? "Retraction record" : row.source_role === "mechanism" ? "Mechanistic or experimental record" : "Related context record"}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{row.claim_text}</p>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-xs">
                    <a href={row.claim_url} className="font-mono text-plum-500 underline underline-offset-4">{row.claim_id} · r{row.claim_revision}</a>
                    <a href={row.source_url} target="_blank" rel="noopener noreferrer" className="text-plum-500 underline underline-offset-4">{row.source_label}</a>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-12 max-w-prose border-t border-line pt-5 text-sm text-muted">
        The atlas is a navigation taxonomy drawn from the existing monographs, not a complete molecular interaction database. Read the
        {" "}<Link href="/methodology" className="text-plum-500 underline underline-offset-4">evidence standard</Link>{" "}
        for clinical grades and the <Link href="/data" className="text-plum-500 underline underline-offset-4">open data</Link> for claim revision history.
      </p>
    </main>
  );
}
