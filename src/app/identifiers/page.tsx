import type { Metadata } from "next";
import Link from "next/link";
import { peptides } from "@/lib/peptides";
import { identifiersReviewedOn, peptideIdentifiers } from "@/lib/identifiers";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Peptide identifiers — PubChem CID and molecular identity",
  description: "A source-linked crosswalk between selected Peptides.info catalog entries and PubChem compound records, with explicit distinctions for salts, complexes and modified peptides.",
  alternates: { canonical: "/identifiers" },
};

export default function IdentifiersPage() {
  const catalog = new Map(peptides.map(peptide => [peptide.slug, peptide]));
  const rows = peptideIdentifiers.map(record => ({ ...record, catalogName: catalog.get(record.slug)?.name ?? record.name }));
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Dataset",
        name: "Peptides.info molecular identifier crosswalk",
        description: metadata.description,
        url: site.url + "/identifiers",
        dateModified: identifiersReviewedOn,
        creator: { "@type": "Organization", name: site.org, url: site.url },
        license: "https://creativecommons.org/licenses/by/4.0/",
        variableMeasured: ["PubChem CID", "CAS Registry Number", "amino-acid sequence", "chemical entity scope"],
        distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: site.url + "/data/identifiers.json" },
      }) }} />
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Molecular reference</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">Peptide identifiers</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          A source-linked crosswalk between selected catalog entries and fixed PubChem compound records.
          Each identifier points to a specific chemical entity—not automatically to every salt, complex,
          formulation or material sold under a similar name.
        </p>
        <p className="mt-3 text-sm text-muted">Reviewed {identifiersReviewedOn}. Coverage is intentionally partial; an empty field means not catalogued here, not that no identifier exists.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/peptides" className="text-plum-500 underline underline-offset-4">Compound catalog</Link>
          <Link href="/software" className="text-plum-500 underline underline-offset-4">Research software registry</Link>
          <Link href="/methodology" className="text-plum-500 underline underline-offset-4">Evidence methodology</Link>
          <a href="/data/identifiers.json" className="text-plum-500 underline underline-offset-4">Download JSON data</a>
        </div>
      </header>

      <section aria-label="Curated identifier records" className="mt-10 space-y-4">
        {rows.map(row => (
          <article key={row.slug} id={row.slug} className="scroll-mt-24 rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-plum-500">Catalog entry</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-plum">
                  <Link href={`/peptides/${row.slug}`} className="hover:underline">{row.catalogName}</Link>
                </h2>
              </div>
              <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">{row.entity}</span>
            </div>
            <dl className="mt-5 grid gap-4 border-y border-line py-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">PubChem CID</dt>
                <dd className="mt-1 font-mono text-lg text-ink">{row.pubchemCid}</dd>
                <dd><a href={row.pubchemUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-plum-500 underline underline-offset-4">Open PubChem record ↗</a></dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">CAS Registry Number</dt>
                <dd className="mt-1 font-mono text-lg text-ink">{row.cas ?? "Not catalogued"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">Sequence</dt>
                <dd className="mt-1 font-mono text-sm text-ink">{row.sequence ?? "Not reproduced here"}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-ink/85">{row.note}</p>
            <p className="mt-3 text-xs text-muted">Source: {row.source}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-serif text-2xl font-medium text-plum">Identity is not formulation</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
          PubChem compound identifiers describe records in PubChem's standardized chemical database.
          They do not establish the identity, purity, salt form, concentration, quality or contents of a physical sample.
          A parent peptide, a metal complex and an acetate or trifluoroacetate salt may have distinct records.
          Where a record is ambiguous or unavailable, this crosswalk leaves the field unresolved rather than inferring a match.
        </p>
        <p className="mt-4 text-xs text-muted">PubChem records are maintained by the U.S. National Library of Medicine. Always inspect the linked record and its depositor/source annotations before relying on an identifier.</p>
      </section>
    </main>
  );
}
