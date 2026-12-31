import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { citation } from "@/lib/structured-data";
import { site } from "@/lib/site";
import Link from "next/link";
import { complexRows, structuralScope } from "@/lib/structural-pharmacology";

export const metadata: Metadata = {
  title: "Structural pharmacology — experimentally resolved receptor–ligand complexes",
  description: "Inspect selected human peptide receptor complexes through PDB coordinate models, EMDB maps, experimental resolution, and primary structural studies.",
  alternates: { canonical: "/structures" },
};

const linkStyle = "text-plum-500 underline underline-offset-4";

export default function StructuralPharmacology() {
  const rows = complexRows();
  const collection = {
    "@type": "CollectionPage", url: site.url + "/structures", name: metadata.title,
    hasPart: rows.map(r => ({
      "@type": "CreativeWork", "@id": r.url, url: r.url,
      name: `${r.compound_name} · ${r.receptor_symbol} (PDB ${r.pdb})`,
      identifier: { "@type": "PropertyValue", propertyID: "PDB", value: r.pdb, url: r.sources.pdb.href },
      citation: [citation(r.sources.paper)],
      about: [
        { "@id": site.url + "/peptides/" + r.peptide + "#substance", name: r.compound_name },
        { "@id": site.url + "/receptors/" + r.target + "#protein", name: r.receptor_symbol,
          identifier: { "@type": "PropertyValue", propertyID: "UniProt", value: r.accession } },
      ],
    })),
  };
  const compounds = [...new Map(rows.map(row => [row.peptide, row.compound_name]))];
  const receptors = [...new Map(rows.map(row => [row.target, row.receptor_symbol]))];
  return <main className="mx-auto max-w-5xl px-6 py-14">
    <JsonLd nodes={[collection]} />
    <header className="max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Structural pharmacology</p>
      <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">A molecular snapshot.</h1>
      <p className="mt-5 text-lg leading-relaxed text-ink/85">Explore {rows.length} deposited receptor–ligand complexes across {receptors.length} human receptors and {compounds.length} peptides.</p>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link href="/receptors" className={linkStyle}>Receptor intelligence</Link>
        <Link href="/atlas" className={linkStyle}>Biological atlas</Link>
        <a href="/data/receptor-structures.json" className={linkStyle}>Structural data (JSON)</a>
      </div>
      <Link href="/guides/recombinant-human-growth-hormone#fold" className="mt-5 inline-block text-sm text-plum-500 underline underline-offset-4">X-ray case study · Why only 184 of 191 growth hormone residues appear in a backbone trace</Link>
    </header>
    <section className="mt-10">
      <h2 className="font-serif text-2xl text-plum">Deposited complexes</h2>
      <p className="mt-2 text-sm text-muted">PDB identifiers link to the record below. Each cell represents a separate experimental specimen, not a multi-receptor assembly.</p>
      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-surface" tabIndex={0} role="region" aria-label="Deposited receptor complex matrix">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <caption className="sr-only">Selected peptide–receptor complexes by PDB identifier. Dash means not cataloged here.</caption>
          <thead className="bg-plum-050 text-plum"><tr><th scope="col" className="px-4 py-3">Peptide</th>{receptors.map(([slug, symbol]) => <th key={slug} scope="col" className="px-4 py-3 font-mono"><Link href={`/receptors/${slug}`} className="underline underline-offset-4">{symbol}</Link></th>)}</tr></thead>
          <tbody>{compounds.map(([slug, name]) => <tr key={slug} className="border-t border-line">
            <th scope="row" className="px-4 py-3 font-medium text-ink"><Link href={`/peptides/${slug}`} className="hover:underline">{name}</Link></th>
            {receptors.map(([target, symbol]) => {
              const record = rows.find(r => r.peptide === slug && r.target === target);
              return <td key={target} className="px-4 py-3">{record ? <a className={`font-mono ${linkStyle}`} aria-label={`${name}–${symbol}: PDB ${record.pdb}`} href={`#${record.pdb.toLowerCase()}`}>{record.pdb}</a> : <span aria-label="Not cataloged here" className="text-muted">—</span>}</td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-4 border-l-2 border-line pl-4 text-sm leading-relaxed text-muted">{structuralScope}</p>
    </section>
    <section className="mt-12">
      <h2 className="font-serif text-3xl text-plum">Structure records</h2>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {rows.map(r => <article id={r.pdb.toLowerCase()} key={r.pdb} className="scroll-mt-24 rounded-xl border border-line bg-surface p-5 target:outline-2 target:outline-plum-500">
          <header className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-mono text-2xl font-medium text-plum">{r.pdb}</h3>
            <span className="text-sm text-muted">PDB v{r.revision}</span>
          </header>
          <p className="mt-2 font-serif text-xl font-semibold text-plum">{r.compound_name} · {r.receptor_symbol}</p>
          <dl className="mt-4 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
            <div><dt className="text-muted">Global resolution</dt><dd className="mt-1 font-mono text-xl text-ink">{r.resolution.toFixed(2)} Å</dd></div>
            <div><dt className="text-muted">Captured complex</dt><dd className="mt-1 font-medium text-ink">{r.receptor_symbol}–{r.coupling}</dd></div>
            <div><dt className="text-muted">Method</dt><dd className="mt-1 text-ink">{r.method}</dd></div>
            <div><dt className="text-muted">Initial release</dt><dd className="mt-1 font-mono text-ink">{r.released}</dd></div>
          </dl>
          <p className="mt-4 leading-relaxed text-ink/85">{r.observation}</p>
          <p className="mt-3 text-sm text-muted"><strong>Limit:</strong> {r.limitation}</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <a href={r.sources.viewer.href} className="rounded border border-plum-500/30 bg-plum-050 px-3 py-2 font-medium text-plum hover:underline">{r.sources.viewer.label}</a>
            <a href={r.sources.pdb.href} className={`self-center ${linkStyle}`}>Archive &amp; validation</a>
            <a href={r.sources.map.href} className={`self-center ${linkStyle}`}>{r.map} density map</a>
          </div>
          <p className="mt-3 text-sm"><a href={r.sources.paper.href} className={linkStyle}>{r.sources.paper.label} · PMID {r.sources.paper.href.split("/")[3]}</a></p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-3 text-xs">
            <Link href={`/receptors/${r.target}#${r.peptide}`} className={linkStyle}>{r.receptor_symbol} observation</Link>
            <a href={`https://www.uniprot.org/uniprotkb/${r.accession}/entry`} className={linkStyle}>UniProt {r.accession}</a>
            <Link href={`/peptides/${r.peptide}`} className={linkStyle}>{r.compound_name} monograph</Link>
            <a href={`#${r.pdb.toLowerCase()}`} className={linkStyle}>Permalink</a>
          </div>
        </article>)}
      </div>
    </section>
  </main>;
}
