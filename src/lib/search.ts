import { codeKey, plainNames } from "./synonyms";
import { peptides } from "./peptides";
import { compareRank } from "./compare";
import { glances, type Glance } from "./glances";
import { comparisons, pairOf } from "./comparisons";
import { comparatorPairs, published } from "./editorial";
import { regions } from "../../data/regions";
import { CATEGORY_LABEL, sortedNews } from "./news";
import { footerNav } from "./site";
import type { SearchEntry } from "./searchScoring";
export * from "./searchScoring";

// Prefer a notice or an observed finding over the existence of a registration.
// The original hook remains searchable and these labels never affect scoring.
export function peptideSubtitle(g: Glance): string {
  if (g.notices?.length) return "Publication history";
  if (g.human.basis === "observational") return "Observational study";
  if (g.trial.state === "registered") return "Trial registered";

  switch (g.human.basis) {
    case "intervention":
      return g.trial.state === "reported" ? "Human study" : g.searchCue ?? "Study limitations";
    case "preclinical":
      return "Preclinical research";
    case "mixed":
      return "Mixed evidence";
    case "unresolved":
      return "Evidence uncertain";
  }
}

export function buildSearchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];

  for (const p of peptides) {
    const g = glances.find(record => record.slug === p.slug);
    const current = g && !p.supersededBy && g.reviewedWith === p.reviewed;
    const aliasCodes = (p.aka ?? []).map(codeKey).filter(code => code !== undefined);
    const names = plainNames(p.aka);
    const floor = current ? compareRank(p, g.notices).floor : null;
    out.push({
      kind: "peptide",
      title: p.name,
      sub: current ? peptideSubtitle(g) : "Summary unavailable",
      href: `/peptides/${p.slug}`,
      slug: p.slug,
      ...(names.length ? { names } : {}),
      ...(aliasCodes.length ? { aliasCodes } : {}),
      meta: floor ? `T${floor}` : undefined,
      keywords: [p.name, ...(p.aka ?? []), p.class, p.hook, ...p.tags, p.slug]
        .join(" ")
        .toLowerCase(),
    });
  }

  for (const c of comparisons) {
    const pair = pairOf(c);
    const names = pair.map(p => p.name);
    // Only standalone names and codes. Descriptive aliases can name a
    // different compound or a combination, e.g. CagriSema (with semaglutide).
    const comparisonNames = pair.map(p => [
      p.name.toLowerCase(),
      ...plainNames(p.aka).map(alias => alias.toLowerCase()),
    ]);
    out.push({
      kind: "comparison",
      title: `${names[0]} vs ${names[1]}`,
      sub: c.hook,
      href: `/compare/${c.slug}`,
      comparisonNames,
      keywords: [...names, ...c.pair, c.hook, "compare", "vs", "versus"]
        .join(" ")
        .toLowerCase(),
    });
  }

  for (const c of comparatorPairs()) {
    out.push({
      kind: "comparison",
      title: c.title,
      sub: c.hook,
      href: `/compare/${c.slug}`,
      comparisonNames: [[c.peptide.name.toLowerCase()], [c.name.toLowerCase()]],
      keywords: [c.title, c.slug, c.hook, "compare", "versus"].join(" ").toLowerCase(),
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

  // Drafts are already gone: `published` holds only what has a page.
  const record = (path: string, meta: string, slug: string, title: string, sub: string, words: readonly string[] = []) =>
    out.push({ kind: "page", title, sub, meta, href: `${path}/${slug}`, keywords: [title, meta, ...words].join(" ").toLowerCase() });
  for (const s of published.stacks) record("/stacks", "Stack", s.slug, s.name, "What is not known about the combination.", [...s.aka, ...s.compounds]);
  for (const j of published.jurisdictions) record("/jurisdictions", j.region, j.slug, j.title, j.authority, [regions[j.region], j.slug]);
  for (const g of published.guides) record("/guides", "Guide", g.slug, g.title, g.deck);
  for (const g of published.glossary) record("/glossary", "Glossary", g.slug, g.term, g.definition, g.aka);

  const pages: [string, string, string, string][] = [
    [
      "Publication finder", "Find a paper and follow its citations.", "/sources",
      "publications sources papers literature references citations pubmed pmid doi trial registry",
    ],
    [
      "Peptide software registry",
      "Browse sequence-analysis tools, research software and databases with license notes.",
      "/software",
      "software tools registry github open source bioinformatics sequence analysis databases proteomics",
    ],
    [
      "Catalog",
      "Every claim, graded by how well it's proven.",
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
    ...footerNav.filter((f) => f.href !== "/compare" && f.href !== "/news").map(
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
