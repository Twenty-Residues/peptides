import Link from "next/link";
import { RegulatoryTable } from "@/components/RegulatoryTable";
import { pageMetadata } from "@/lib/editorial";
import { regulatoryRows } from "@/lib/regulatory";
import { STATUSES } from "@/lib/regulatory-status";
import { site } from "@/lib/site";

const title = "Peptide regulatory status";
const description =
  "Which peptides are FDA-approved, approved abroad, research-only or withdrawn. Every status links to its record.";

export const metadata = pageMetadata(title, description, "/regulatory");

const link = "font-medium text-plum-500 underline-offset-4 hover:underline";

export default function RegulatoryPage() {
  const rows = regulatoryRows();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `${site.url}/regulatory`,
    isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="max-w-3xl">
        <h1 className="text-4xl font-medium text-plum sm:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/85">
          Each status below describes a legal record. It does not grade the research, and an approval
          covers only the product and use named in it.
        </p>
      </header>

      <section aria-labelledby="meaning" className="mt-10">
        <h2 id="meaning" className="text-2xl font-medium text-plum">What each status means</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {STATUSES.map(s => (
            <div key={s.key} className="rounded-2xl border border-line bg-surface p-5">
              <dt className="font-semibold text-plum">{s.label}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink/75">{s.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="table" className="mt-12">
        <h2 id="table" className="text-2xl font-medium text-plum">Status by peptide</h2>
        <p className="mt-2 mb-6 max-w-prose text-ink/75">
          The research column shows the strongest study design cited in each entry. A Tier 1 trial can
          have a negative result.{" "}
          <Link href="/methodology" className={link}>How the tiers work</Link>.
        </p>
        <RegulatoryTable rows={rows} />
      </section>

      <section aria-labelledby="limits" className="mt-12 max-w-prose">
        <h2 id="limits" className="text-2xl font-medium text-plum">What this table cannot tell you</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-ink/80">
          <li>Statuses are written from the US position. Rules differ by country, and each entry lists the regional records we checked.</li>
          <li>FDA can grant accelerated approval on an intermediate measure. The entry says so where that applies.</li>
          <li>Approval of a medicine does not extend to a research chemical sold under the same name.</li>
          <li>Statuses change. Check the linked record and the review date.</li>
        </ul>
        <p className="mt-5 text-sm text-muted">This page is reference information. It is not legal or medical advice.</p>
      </section>
    </main>
  );
}
