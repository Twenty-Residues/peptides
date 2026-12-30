import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_CREATOR, DATASET_LICENSE, dataDownload } from "@/lib/dataset";
import { site } from "@/lib/site";
import { readFilters, type CatalogParams } from "@/lib/catalog-filters";
import { ResidueChain } from "@/components/ResidueChain";
import { validPicks } from "@/lib/selection";
import { catalogCard } from "@/lib/discovery";
import { peptides } from "@/lib/peptides";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const metadata: Metadata = {
  title: "Catalog",
  description: `${peptides.length} research peptides, each graded by how well its claims are proven and cited to a fixed record.`,
  alternates: { canonical: "/peptides" },
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogParams & { pick?: string | string[] }>;
}) {
  const params = await searchParams;
  const initial = readFilters(params);
  const picks = validPicks(params.pick, peptides);
  const cards = peptides.map(catalogCard);
  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${site.name} catalog`,
    description:
      "A catalog of research peptides with claim-level, tiered, cited evidence (the Standard).",
    url: `${site.url}/peptides`,
    creator: DATASET_CREATOR,
    license: DATASET_LICENSE.url,
    distribution: dataDownload("claims.json"),
    variableMeasured: "Evidence tier (1–4) per claim",
  };

  return (
    <main className="peptide-catalog">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <header className="catalog-intro">
        <p className="home-signature">
          {site.tagline}
          <ResidueChain className="home-chain" />
        </p>
        <h1>Peptide catalog</h1>
        <p>
          Explore {peptides.length} peptides by topic and strength of evidence.
          The badge shows the strongest current evidence for a claim. Even a
          pivotal trial can find no benefit.{" "}
          <Link href="/methodology">How the tiers work</Link>
        </p>
      </header>
      <CatalogExplorer key={JSON.stringify([initial, picks])} initialPicks={picks} peptides={cards} initial={initial} />
    </main>
  );
}
