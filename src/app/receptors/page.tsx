import type { Metadata } from "next";
import Link from "next/link";
import { receptorFamilies, receptorRows, receptorEvidence } from "@/lib/receptor-intelligence";

export const metadata: Metadata = {
  title: "Receptor intelligence — peptide ligand and target atlas",
  description: "Explore human peptide receptor identities and source-linked ligand pharmacology, distinguishing receptor assays, labels, curated annotations and model findings.",
  alternates: { canonical: "/receptors" },
};

export default function ReceptorIndex() {
  const rows = receptorRows();
  const count = rows.flatMap(r => r.ligands).length;
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Receptor intelligence</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">The receptor is not the outcome.</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">Explore {rows.length} human receptor identities and {count} source-linked ligand relationships across three biological families.</p>
        <p className="mt-3 text-sm text-muted">This pilot is not a comprehensive selectivity screen. It does not compare potency, effectiveness, safety or treatment suitability.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-plum-500">
          <Link href="/structures" className="underline underline-offset-4">Structural pharmacology</Link>
          <Link href="/atlas" className="underline underline-offset-4">Biological atlas</Link>
          <a href="/data/receptors.json" className="underline underline-offset-4">Receptor data (JSON)</a>
          <Link href="/methodology" className="underline underline-offset-4">Evidence standard</Link>
        </div>
      </header>
      <nav aria-label="Receptor families" className="mt-8 flex flex-wrap gap-3">
        {receptorFamilies.map(f => <a key={f.id} href={`#${f.id}`} className="rounded-full border border-line px-4 py-2 text-sm text-plum hover:bg-plum-050">{f.name}</a>)}
      </nav>
      <section className="mt-8 border-y border-line py-5">
        <h2 className="text-sm font-semibold text-plum">How to read the matrix</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {Object.values(receptorEvidence).map(e => <div key={e.short}><dt className="text-sm font-semibold text-ink">{e.short} · {e.title}</dt><dd className="text-sm text-muted">{e.description}</dd></div>)}
        </dl>
        <p className="mt-4 text-sm text-muted">An em dash means <strong>not assessed here</strong>, not inactive. Human receptor identity does not mean all observations were made in humans. Evidence types are not rankings.</p>
      </section>
      {receptorFamilies.map(f => {
        const targets = rows.filter(r => r.family === f.id);
        const ligands = [...new Map(targets.flatMap(r => r.ligands).map(e => [e.peptide, e.name])).entries()];
        return <section key={f.id} id={f.id} className="mt-12 scroll-mt-24">
          <h2 className="font-serif text-3xl text-plum">{f.name}</h2>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">{f.detail}</p>
          <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-surface" tabIndex={0} role="region" aria-label={f.name + " matrix"}>
            <table className="w-full min-w-max border-collapse text-left text-sm">
              <caption className="sr-only">{f.name}: recorded ligand relationships. Missing cells are not assessed here.</caption>
              <thead className="bg-plum-050 text-plum"><tr><th scope="col" className="px-4 py-3">Compound</th>{targets.map(t => <th key={t.slug} scope="col" className="px-4 py-3 font-mono"><Link href={`/receptors/${t.slug}`} className="underline underline-offset-4">{t.symbol}</Link></th>)}</tr></thead>
              <tbody>{ligands.map(([slug, name]) => <tr key={slug} className="border-t border-line">
                <th scope="row" className="px-4 py-4 font-medium text-ink"><Link href={`/peptides/${slug}`} className="hover:underline">{name}</Link></th>
                {targets.map(t => {
                  const e = t.ligands.find(l => l.peptide === slug);
                  return <td key={t.slug} className="px-4 py-3">{e ? <Link href={`/receptors/${t.slug}#${slug}`} aria-label={`${name}: ${t.symbol}, ${receptorEvidence[e.evidence].title}`} className={`inline-block rounded border px-2 py-1 text-xs font-medium underline underline-offset-2 ${e.evidence === "assay" || e.evidence === "label" ? "border-plum-500/30 bg-plum-050 text-plum" : "border-line text-muted"}`}>{receptorEvidence[e.evidence].short}</Link> : <span aria-label="Not assessed here" className="text-muted">—</span>}</td>;
                })}
              </tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Select a receptor symbol for its identity, or a cell for the underlying observation and its limitations.</p>
        </section>;
      })}
    </main>
  );
}
