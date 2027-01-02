import type { Metadata } from "next";
import Link from "next/link";
import { sequenceRegister } from "@/lib/sequence-register";

export const metadata: Metadata = {
  title: "Peptide sequence reference — representations and modifications",
  description: "A transparent register of peptide sequence representations published in Peptides.info monographs, including caveats and source links.",
  alternates: { canonical: "/sequences" },
};

export default function SequencesPage() {
  const register = sequenceRegister();
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Molecular reference</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">Peptide sequence reference</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          A register of the sequence representations currently published in the catalog.
          Modified residues, lipid attachments and other structural caveats remain visible
          as editorial notes rather than being flattened into a misleading plain sequence.
        </p>
        <p className="mt-3 text-sm text-muted">
          This is a projection of existing monograph records, not an independent sequence database
          or a claim that every entry has a fully specified canonical sequence.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/peptides" className="text-plum-500 underline underline-offset-4">Compound catalog</Link>
          <Link href="/identifiers" className="text-plum-500 underline underline-offset-4">Molecular identifiers</Link>
          <Link href="/methodology" className="text-plum-500 underline underline-offset-4">Evidence methodology</Link>
          <a href="/data/sequences.json" className="text-plum-500 underline underline-offset-4">Download JSON data</a>
        </div>
      </header>

      <dl className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Catalog entries", register.counts.catalog_entries],
          ["Represented here", register.counts.represented_in_monograph],
          ["Not represented", register.counts.not_represented_in_monograph],
          ["With fixed source", register.counts.with_fixed_source],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">{label}</dt>
            <dd className="mt-2 font-serif text-3xl text-plum">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-10 space-y-4" aria-label="Sequence records">
        {register.records.map(record => (
          <article key={record.slug} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-xl font-semibold text-plum">
                <Link href={`/peptides/${record.slug}`} className="hover:underline">{record.name}</Link>
              </h2>
              <span className="text-xs text-muted">
                {record.record_status === "represented-in-monograph" ? "Sequence field present" : "No sequence field published"}
              </span>
            </div>
            {record.representation ? (
              <p className="mt-4 break-words rounded-lg bg-plum/5 px-4 py-3 font-mono text-sm leading-relaxed text-ink">{record.representation}</p>
            ) : (
              <p className="mt-4 text-sm text-muted">No sequence representation is currently published in this monograph. This is a catalog coverage status, not a statement that the sequence is unknown.</p>
            )}
            {record.editorial_note && <p className="mt-3 text-sm leading-relaxed text-ink/80">{record.editorial_note}</p>}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              {record.source_url ? <a href={record.source_url} target="_blank" rel="noopener noreferrer" className="text-plum-500 underline underline-offset-4">{record.source_label ?? "Open cited source"} ↗</a> : <span>No fixed sequence source attached</span>}
              <Link href={record.monograph_url} className="text-plum-500 underline underline-offset-4">Open monograph</Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-serif text-2xl font-medium text-plum">Representation limits</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/80">
          <li>A one-letter amino-acid string may not encode stereochemistry, noncanonical residues, terminal chemistry, cyclization or conjugated groups.</li>
          <li>A descriptive backbone notation is retained as written; it is not silently converted into a canonical FASTA sequence.</li>
          <li>Absence from this register means the monograph has no sequence field. It does not establish that no sequence is known elsewhere.</li>
          <li>Sequence identity does not establish the identity, purity or composition of a physical sample.</li>
        </ul>
      </section>
    </main>
  );
}
