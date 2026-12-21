import type { Metadata } from "next";
import Link from "next/link";
import { DATASET_CREATOR, DATASET_LICENSE, dataDownload } from "@/lib/dataset";
import { site } from "@/lib/site";
import { getCategory } from "@/lib/categories";
import { catalogCard } from "@/lib/discovery";
import { peptides } from "@/lib/peptides";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const metadata: Metadata = {
  title: "Catalog",
  description: `${peptides.length} research peptides, each graded by how well its claims are proven and cited to a fixed record.`,
  alternates: { canonical: "/peptides" },
};

type Param = string | string[];
type SearchParams = Promise<{ q?: Param; category?: Param }>;

// Next passes repeated keys as arrays. Match URLSearchParams.get on shared links.
function first(value?: Param) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const category = getCategory(first(params.category))?.slug ?? "";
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
    <main className="mx-auto max-w-5xl px-6 py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <h1 className="text-4xl font-medium text-plum">Catalog</h1>
      <p className="mt-4 max-w-prose leading-relaxed text-ink/75">
        Compare human research and trial findings for {peptides.length} peptides.
        Each badge grades the strongest current research claim. A high tier can
        describe a trial that found no benefit. Open a card for sources and safety.{" "}
        <Link
          href="/methodology"
          className="font-medium text-plum-500 underline-offset-4 hover:underline"
        >
          How the tiers work
        </Link>
        .
      </p>

      <div className="mt-8">
        <CatalogExplorer
          key={`${q}|${category}`}
          peptides={cards}
          initialQuery={q}
          initialCategory={category}
        />
      </div>
    </main>
  );
}
