import { efficacyTiers, peptides } from "./peptides";
import { evidenceFloor } from "./evidence";
import { comparisons } from "./comparisons";
import { CATEGORY_LABEL, sortedNews } from "./news";
import { footerNav } from "./site";
import type { SearchEntry } from "./searchScoring";
export * from "./searchScoring";

export function buildSearchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];

  for (const p of peptides) {
    const floor = evidenceFloor(efficacyTiers(p));
    out.push({
      kind: "peptide",
      title: p.name,
      sub: p.hook,
      href: `/peptides/${p.slug}`,
      slug: p.slug,
      meta: floor ? `T${floor}` : undefined,
      keywords: [p.name, ...(p.aka ?? []), p.class, p.hook, ...p.tags, p.slug]
        .join(" ")
        .toLowerCase(),
    });
  }

  for (const c of comparisons) {
    const names = c.pair.map(
      (s) => peptides.find((p) => p.slug === s)?.name ?? s,
    );
    out.push({
      kind: "comparison",
      title: `${names[0]} vs ${names[1]}`,
      sub: c.hook,
      href: `/compare/${c.slug}`,
      keywords: [...names, ...c.pair, c.hook, "compare", "vs", "versus"]
        .join(" ")
        .toLowerCase(),
    });
  }

  for (const n of sortedNews()) {
    out.push({
      kind: "news",
      title: n.title,
      sub: n.dek,
      href: `/news/${n.slug}`,
      meta: CATEGORY_LABEL[n.category],
      keywords: [n.title, n.dek, n.category, ...n.compounds, n.openQuestion]
        .join(" ")
        .toLowerCase(),
    });
  }

  const pages: [string, string, string, string][] = [
    [
      "Catalog",
      "Every peptide, graded by how well it's proven.",
      "/peptides",
      "catalog browse all peptides list",
    ],
    [
      "Compare",
      "Head-to-head pages on the same axes.",
      "/compare",
      "compare head to head versus",
    ],
    [
      "News",
      "What's documented, what isn't, and what would change it.",
      "/news",
      "news enforcement regulation fda doj trials",
    ],
    ...footerNav.map(
      (f) =>
        [f.label, "", f.href, f.label.toLowerCase()] as [
          string,
          string,
          string,
          string,
        ],
    ),
  ];
  for (const [title, sub, href, kw] of pages) {
    out.push({
      kind: "page",
      title,
      sub,
      href,
      keywords: `${title.toLowerCase()} ${kw}`,
    });
  }

  return out;
}
