/**
 * Published editorial records and the sections that list them. Server only:
 * it loads the whole catalog. A draft never leaves this file.
 */
import type { Metadata } from "next";
import { loadEditorial } from "../../data/catalog";
import { site } from "./site";

type View = ReturnType<typeof loadEditorial>;

/** Drop drafts, and any link from a published record to a draft one. */
export function publish(view: View): View {
  const live = <T extends { status: string }>(rows: T[]) => rows.filter(r => r.status === "published");
  const glossary = live(view.glossary);
  const terms = new Set(glossary.map(g => g.slug));
  return {
    glossary: glossary.map(g => ({ ...g, related: g.related.filter(t => terms.has(t)) })),
    guides: live(view.guides).map(g => ({ ...g, glossary: g.glossary.filter(t => terms.has(t)) })),
    stacks: live(view.stacks),
    jurisdictions: live(view.jurisdictions),
    register: live(view.register),
    comparators: live(view.comparators),
  };
}

export const published = publish(loadEditorial());

/** Published comparisons with a treatment outside the catalog, for every list that shows pairs. */
export function comparatorPairs(view: View = published) {
  return view.comparators.map(c => ({
    slug: c.page, title: c.title, hook: c.hook.map(h => h.text).join(" "), updated: c.updated,
    peptide: c.peptide, name: c.name,
  }));
}

export type SectionEntry = { slug: string; title: string; line: string; updated: string | null; compounds: string[] };
export type Section = {
  path: string;
  title: string;
  description: string;
  /** One page each. Empty for a section that is a single page. */
  entries: SectionEntry[];
  /** Records shown. A section with none is noindex, unlinked and out of the sitemap. */
  count: number;
  /** Every monograph the section page itself must link to. */
  compounds: string[];
};

function listed(path: string, title: string, description: string, rows: SectionEntry[]): Section {
  const entries = rows.map(({ slug, title, line, updated, compounds }) => ({ slug, title, line, updated, compounds }));
  return { path, title, description, entries, count: entries.length, compounds: [] };
}

export function sections(view: View = published): Section[] {
  return [
    listed("/glossary", "Glossary",
      "Plain definitions of the terms used across the monographs. Definitions, not claims, so no tiers.",
      view.glossary.map(g => ({ ...g, title: g.term, line: g.definition }))
        .sort((a, b) => a.title.localeCompare(b.title, "en"))),
    listed("/guides", "Guides",
      "How to read the evidence on this site: tiers, monographs and the documents behind them.",
      view.guides.map(g => ({ ...g, line: g.deck }))),
    listed("/stacks", "Stacks",
      "Peptides discussed together, graded by the weakest part. Each page starts with what is not known.",
      view.stacks.map(s => ({ ...s, title: s.name, line: s.evidenceGap[0].text }))),
    listed("/jurisdictions", "Jurisdictions",
      "The rules and registers that govern peptides, by region, each tied to the regulator’s own record.",
      view.jurisdictions.map(j => ({ ...j, title: `${j.title} (${j.region})`, line: j.summary }))),
    {
      path: "/retractions", title: "Retractions and notices",
      description: "Papers behind claims on this site that a journal has retracted, questioned or corrected.",
      entries: [], count: view.register.length,
      compounds: [...new Set(view.register.flatMap(r => r.compounds))],
    },
  ];
}

export function section(path: string): Section {
  return sections().find(s => s.path === path)!;
}

export function sectionMetadata(s: Section): Metadata {
  return pageMetadata(s.title, s.description, s.path, s.count > 0);
}

export function pageMetadata(title: string, description: string, path: string, index = true): Metadata {
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · Peptides.info`, description, siteName: site.name, type: "website" },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export function recordMetadata(s: Section, slug: string): Metadata {
  const entry = s.entries.find(e => e.slug === slug);
  return entry ? pageMetadata(entry.title, entry.line, `${s.path}/${slug}`) : {};
}
