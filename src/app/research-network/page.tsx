import type { Metadata } from "next";
import Link from "next/link";
import { evidenceNetwork } from "@/lib/evidence-network";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Research evidence network — sources and claims",
  description: "Trace Peptides.info catalog entries and evidence claims to the fixed external records cited by each page element.",
  alternates: { canonical: "/research-network" },
};

export default function ResearchNetworkPage() {
  const network = evidenceNetwork();
  const sources = network.nodes.filter(node => node.type === "source");
  const peptides = network.nodes.filter(node => node.type === "peptide");
  const claims = network.nodes.filter(node => node.type === "claim" || node.type === "statement");
  const byKind = [...new Set(sources.map(source => source.sourceKind))].sort();

  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Provenance index</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">Research evidence network</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          Follow a catalog entry to its registered claims and the fixed records cited beside them.
          This is a map of published source relationships—not an automated assessment of whether a paper
          proves a claim.
        </p>
        <p className="mt-3 text-sm text-muted">Generated from the same monograph and claim registry data used by the catalog.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/peptides" className="text-plum-500 underline underline-offset-4">Compound catalog</Link>
          <Link href="/methodology" className="text-plum-500 underline underline-offset-4">Evidence methodology</Link>
          <a href="/data/evidence-network.json" className="text-plum-500 underline underline-offset-4">Open JSON data</a>
        </div>
      </header>

      <section aria-label="Network totals" className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Catalog entries", network.counts.peptides],
          ["Claim and safety nodes", claims.length],
          ["Fixed source records", network.counts.sources],
          ["Source relationships", network.counts.citationEdges],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-surface p-4">
            <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
            <p className="mt-2 font-serif text-3xl text-plum">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-medium text-plum">Source collections</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/75">Collections are classified from the destination domain and stable record identifier where one is present. “Other fixed record” means the URL is retained without forcing it into a source category.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {byKind.map(kind => {
            const count = sources.filter(source => source.sourceKind === kind).length;
            return <li key={kind} className="rounded-xl border border-line p-4">
              <p className="font-semibold text-plum">{kind}</p>
              <p className="mt-1 text-sm text-muted">{count} distinct fixed {count === 1 ? "record" : "records"}</p>
            </li>;
          })}
        </ul>
      </section>

      <section className="mt-12 border-t border-line pt-8">
        <h2 className="font-serif text-2xl font-medium text-plum">Catalog-to-source paths</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/75">Each entry below lists its published claims and the source records attached to those claims or to separately identified sequence, safety and regulatory statements.</p>
        <div className="mt-6 space-y-5">
          {peptides.map(peptide => {
            const peptideClaims = claims.filter(claim => claim.peptide === peptide.slug);
            const claimIds = new Set(peptideClaims.map(claim => claim.id));
            const sourceIds = new Set(network.edges.filter(edge => claimIds.has(edge.from) || edge.from === peptide.id).map(edge => edge.to));
            const linkedSources = sources.filter(source => sourceIds.has(source.id));
            return <article key={peptide.id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-plum"><Link href={`/peptides/${peptide.slug}`} className="hover:underline">{peptide.label}</Link></h3>
                <span className="text-xs text-muted">{peptideClaims.length} registered claim / statement nodes · {linkedSources.length} linked records</span>
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {linkedSources.map(source => <li key={source.id} className="min-w-0 border-l-2 border-plum-500/30 pl-3">
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="break-words text-sm font-medium text-plum-500 underline underline-offset-4">{source.label}</a>
                  <p className="mt-1 text-xs text-muted">{source.sourceKind}{source.recordId ? ` · ${source.recordId}` : ""}</p>
                </li>)}
              </ul>
              {linkedSources.length === 0 && <p className="mt-3 text-sm text-muted">No fixed source links are currently attached to this entry in the graph.</p>}
            </article>;
          })}
        </div>
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-serif text-2xl font-medium text-plum">How to read the relationships</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/80">
          <li>A claim-to-source edge means the source URL is attached to that exact registered claim.</li>
          <li>A regulatory, sequence or safety edge identifies a source attached to that specific monograph field.</li>
          <li>A source appearing here does not mean the source independently validates the wording, tier or interpretation.</li>
          <li>Trial registration, publication, regulatory status and molecular identity are different kinds of records and should not be treated as interchangeable.</li>
        </ul>
        <p className="mt-4 text-xs text-muted">Site: {site.name}. Corrections: <a href="mailto:corrections@peptides.info" className="underline underline-offset-4">corrections@peptides.info</a>.</p>
      </section>
    </main>
  );
}
