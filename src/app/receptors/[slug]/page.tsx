import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbs } from "@/lib/structured-data";
import { complexLinksFor } from "@/lib/structural-pharmacology";
import { receptorEvidence, receptorFamilies, receptorRows, receptorTargets } from "@/lib/receptor-intelligence";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return receptorTargets.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = receptorTargets.find(t => t.slug === slug);
  if (!r) notFound();
  return { title: `${r.symbol} — ${r.name}`, description: `Human ${r.name} identity, source-linked peptide observations and evidence limits.`, alternates: { canonical: `/receptors/${r.slug}` } };
}

export default async function ReceptorDossier({ params }: Props) {
  const { slug } = await params;
  const rows = receptorRows();
  const r = rows.find(t => t.slug === slug);
  if (!r) notFound();
  const family = receptorFamilies.find(f => f.id === r.family)!;
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <JsonLd nodes={[breadcrumbs([{ name: "Receptor intelligence", path: "/receptors" }, { name: r.symbol, path: `/receptors/${r.slug}` }])]} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" className="hover:underline">Home</Link><span aria-hidden>/</span>
        <Link href="/receptors" className="hover:underline">Receptor intelligence</Link><span aria-hidden>/</span>
        <span aria-current="page" className="text-ink">{r.symbol}</span>
      </nav>
      <header className="mt-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">{family.name}</p>
        <h1 className="mt-3 font-serif text-5xl font-medium text-plum">{r.symbol}</h1>
        <p className="mt-2 text-xl text-ink">{r.name}</p>
      </header>
      <section className="mt-6 rounded-xl border border-line bg-surface p-5">
        <h2 className="font-serif text-2xl text-plum">Receptor identity</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">Organism</dt><dd className="mt-1 font-medium text-ink">{r.organism}</dd></div>
          <div><dt className="text-muted">UniProt accession</dt><dd className="mt-1 font-mono"><a className="text-plum-500 underline underline-offset-4" href={r.identity.href}>{r.accession}</a></dd></div>
          <div><dt className="text-muted">Native ligand(s)</dt><dd className="mt-1 text-ink">{r.native}</dd></div>
          <div><dt className="text-muted">Biological signaling</dt><dd className="mt-1 text-ink">{r.signaling}</dd></div>
        </dl>
        <p className="mt-5 border-t border-line pt-4 text-sm text-muted">{r.limitation}</p>
        <p className="mt-2 text-xs text-muted">Identity record: <a href={r.identity.href} className="text-plum-500 underline underline-offset-4">{r.identity.label}</a></p>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl text-plum">Ligand observations</h2>
        <p className="mt-2 text-sm text-muted">Selected records, not an exhaustive binding or selectivity panel. Model observations and curated annotations are not direct human receptor measurements.</p>
        <div className="mt-5 grid gap-5">
          {r.ligands.map(e => <article key={e.id} id={e.peptide} className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 target:outline-2 target:outline-plum-500">
            <p className="text-xs font-semibold uppercase tracking-wider text-plum-500">{receptorEvidence[e.evidence].title}</p>
            <h3 className="mt-2 font-serif text-xl font-semibold text-plum"><Link href={`/peptides/${e.peptide}`} className="hover:underline">{e.name}</Link></h3>
            <p className="mt-3 text-sm font-medium text-ink">{e.system}</p>
            <p className="mt-2 leading-relaxed text-ink/85">{e.finding}</p>
            <p className="mt-3 border-l-2 border-line pl-3 text-sm text-muted"><strong>Limit:</strong> {e.limit}</p>
            <a href={e.source_record.href} className="mt-3 inline-block text-sm text-plum-500 underline underline-offset-4">{e.source_record.label}</a>
            {complexLinksFor(e.peptide, r.slug).length > 0 && <div className="mt-4 border-t border-line pt-3 text-sm text-muted">Experimental structure: {complexLinksFor(e.peptide, r.slug).map(c => <Link key={c.pdb} href={`/structures#${c.id}`} className="font-mono text-plum-500 underline underline-offset-4">PDB {c.pdb}</Link>)}</div>}
            <details className="mt-4 border-t border-line pt-3">
              <summary className="cursor-pointer text-sm font-medium text-plum">Related monograph evidence (separate from the receptor record)</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{e.context_claim_text}</p>
              <a href={e.context_claim_url} className="mt-2 inline-block font-mono text-xs text-plum-500 underline underline-offset-4">{e.context_claim_id} · r{e.context_claim_revision}</a>
            </details>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-plum-500">
              <Link href={`/atlas#${e.peptide}`} className="underline underline-offset-4">Atlas record</Link>
              <Link href={`/peptides/${e.peptide}#how-it-works`} className="underline underline-offset-4">Monograph mechanism</Link>
              <a href={`#${e.peptide}`} className="underline underline-offset-4">Permalink</a>
            </div>
          </article>)}
        </div>
      </section>
      <footer className="mt-10 flex flex-wrap gap-4 border-t border-line pt-5 text-sm text-plum-500">
        <Link href={`/receptors#${r.family}`} className="underline underline-offset-4">Back to family matrix</Link>
        {rows.filter(t => t.family === r.family && t.slug !== r.slug).map(t => <Link key={t.slug} href={`/receptors/${t.slug}`} className="font-mono underline underline-offset-4">{t.symbol}</Link>)}
        <a href="/data/receptors.json" className="underline underline-offset-4">Receptor data (JSON)</a>
      </footer>
    </main>
  );
}
