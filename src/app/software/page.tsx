import type { Metadata } from "next";
import Link from "next/link";
import { softwareRecords, softwareReviewedOn, softwareLicenseCaution } from "@/lib/software-registry";

export const metadata: Metadata = {
  title: "Peptide software and database registry",
  description: "A curated directory of public peptide research software, sequence-analysis tools, proteomics projects and reference databases, with license and reuse cautions.",
  alternates: { canonical: "/software" },
};

const groups = [...new Set(softwareRecords.map(record => record.kind))];

export default function SoftwareRegistryPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Peptide software and database registry",
        url: "https://peptides.info/software",
        description: metadata.description,
        dateModified: softwareReviewedOn,
        isPartOf: { "@type": "WebSite", name: "Peptides.info", url: "https://peptides.info" },
      }) }} />
      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Research tools</p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-plum sm:text-5xl">Peptide software & databases</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          A curated starting point for computational peptide research, sequence analysis, proteomics and reference data.
          This is a directory, not an endorsement or a claim that different tools are interchangeable.
        </p>
        <p className="mt-3 text-sm text-muted">Registry review date: {softwareReviewedOn}. Always confirm current maintenance, documentation and license terms at the upstream project.</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/sources" className="text-plum-500 underline underline-offset-4">Scientific literature explorer</Link>
          <Link href="/data" className="text-plum-500 underline underline-offset-4">Open dataset</Link>
          <Link href="/methodology" className="text-plum-500 underline underline-offset-4">Evidence methodology</Link>
        </div>
      </header>

      <section aria-label="Registry entries" className="mt-10 space-y-10">
        {groups.map(group => (
          <div key={group}>
            <h2 className="border-b border-line pb-3 font-serif text-2xl font-medium text-plum">{group}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {softwareRecords.filter(record => record.kind === group).map(record => (
                <article key={record.id} id={record.id} className="rounded-2xl border border-line bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-plum-500">{record.kind}</span>
                    <span className={`rounded-full border px-2.5 py-1 text-xs ${softwareLicenseCaution(record) ? "border-caution-ring/40 bg-caution-bg text-caution" : "border-line bg-surface text-muted"}`}>{record.license}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-plum">{record.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{record.summary}</p>
                  <p className="mt-4 border-t border-line pt-3 text-sm leading-relaxed text-muted">{record.reuse}</p>
                  <p className="mt-3 text-xs text-muted">Basis: {record.evidence}</p>
                  <a href={record.repository} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm font-semibold text-plum-500 underline underline-offset-4">Visit upstream project ↗</a>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-serif text-2xl font-medium text-plum">How to read the license field</h2>
        <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-ink/80">
          <p>A repository being public does not automatically make its code reusable. Software licenses, dataset licenses, publication licenses and third-party source rights can differ within one project.</p>
          <p>“No license declared” and “Review upstream terms” are deliberate warnings, not missing editorial work. This registry does not provide legal advice and does not grant permission to reuse any listed material.</p>
          <p>Maintenance is not represented as a score. A recent commit, an active issue queue or a large star count is not proof of scientific validity, reproducibility or suitability for a particular workflow.</p>
        </div>
        <p className="mt-5 text-xs text-muted">Suggest a correction or addition through the <a href="https://github.com/Twenty-Residues/peptides/issues/new?template=correction.yml" className="text-plum-500 underline underline-offset-4">correction form</a>.</p>
      </section>
    </main>
  );
}
