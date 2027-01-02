import records from "../../data/records.json";
import type { MetadataRoute } from "next";
import { peptides } from "@/lib/peptides";
import { comparisons } from "@/lib/comparisons";
import { news } from "@/lib/news";
import { comparatorPairs, sections } from "@/lib/editorial";
import { receptorTargets } from "@/lib/receptor-intelligence";
import { site } from "@/lib/site";

// Listing dates use published records only. Never substitute a build or review date.
function latest(dates: (string | null | undefined)[]) {
  const times = dates.flatMap(d => d ? [Date.parse(d)] : []).filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)) : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base + "/guides/recombinant-human-growth-hormone", lastModified: new Date("2026-12-31") },
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/peptides`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/map`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/structures`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/receptors`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/atlas`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/compare`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/regulatory`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/news`, lastModified: latest(news.map(n => n.updated ?? n.published)), changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/sources` },
    { url: `${base}/identifiers`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/sequences`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/research-network`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/the-body-keeps-time`, lastModified: new Date("2026-12-31") },
    { url: `${base}/the-arithmetic-of-a-heart-attack`, lastModified: new Date("2026-12-31") },
    { url: `${base}/the-missing-denominator`, lastModified: new Date("2026-12-31") },
    { url: `${base}/before-you-know-the-ending`, lastModified: new Date("2026-12-31") },
    { url: `${base}/the-peptide-century`, lastModified: new Date("2026-12-31") },
    { url: `${base}/the-molecules-that-changed-their-minds`, lastModified: new Date("2026-12-31") },
    { url: `${base}/the-hormones-we-forgot`, lastModified: new Date("2026-12-31") },
    { url: `${base}/evolution-of-peptide-hormones`, lastModified: new Date("2026-12-31") },
    { url: `${base}/museum-of-failed-peptides`, lastModified: new Date("2026-12-31") },
    { url: `${base}/evidence-illusion`, lastModified: new Date("2026-12-31") },
    { url: `${base}/data`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/methodology`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // lastModified follows `updated` (the content changed), never `reviewed`:
  // a review that changes nothing must not make a page look newer than it is.
  const monographs: MetadataRoute.Sitemap = peptides.map((p) => ({
    url: `${base}/peptides/${p.slug}`,
    lastModified: p.updated ? new Date(p.updated) : undefined,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const headToHead: MetadataRoute.Sitemap = [...comparisons, ...comparatorPairs()].map((c) => ({
    url: `${base}/compare/${c.slug}`,
    lastModified: c.updated ? new Date(c.updated) : undefined,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const stories: MetadataRoute.Sitemap = news.map((n) => ({
    url: `${base}/news/${n.slug}`,
    lastModified: new Date(n.updated ?? n.published),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const reference: MetadataRoute.Sitemap = sections().filter(s => s.count).flatMap(s => [
    { url: base + s.path, lastModified: latest(s.entries.map(e => e.updated)), changeFrequency: "monthly" as const, priority: 0.6 },
    ...s.entries.map(e => ({
      url: `${base}${s.path}/${e.slug}`,
      lastModified: e.updated ? new Date(e.updated) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ]);

  return [
    ...staticRoutes,
    ...receptorTargets.map(t => ({ url: `${base}/receptors/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...reference,
    ...(records.price_ranges.length ? [{ url: base + "/prices" }] : []),
    ...monographs,
    ...peptides.map(p => ({ url: base + "/" + p.slug + "/dosage" })),
    ...headToHead,
    ...stories,
  ];
}
