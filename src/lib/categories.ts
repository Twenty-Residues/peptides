import type { Peptide } from "./peptides";

/**
 * Reader-facing groupings for browsing. Derived from tags so they can never
 * drift from the catalog. Order is editorial: strongest evidence first.
 */
export type Category = {
  slug: string;
  label: string;
  /** One line stating the evidence position of the group. No overreach. */
  blurb: string;
  tags: readonly string[];
};

export const categories: Category[] = [
  {
    slug: "metabolic",
    label: "Weight & metabolism",
    blurb: "Approved GLP-1 drugs, late-stage candidates, and the fragments that chase them.",
    tags: ["metabolic"],
  },
  {
    slug: "gh-axis",
    label: "Growth hormone axis",
    blurb: "GHRH analogs and secretagogues that raise GH and IGF-1.",
    tags: ["GH-axis", "GH-fragment"],
  },
  {
    slug: "repair",
    label: "Repair & recovery",
    blurb: "Repair claims rest mostly on animal data; the human trials are few.",
    tags: ["repair", "anti-inflammatory"],
  },
  {
    slug: "skin",
    label: "Skin",
    blurb: "The one cosmetic peptide here with controlled human skin trials.",
    tags: ["skin", "cosmetic"],
  },
  {
    slug: "neuro",
    label: "Mind & mood",
    blurb: "Nootropics, anxiolytics and a sleep peptide; the clinical data are small and mostly unreplicated.",
    tags: ["neuro"],
  },
  {
    slug: "immune",
    label: "Immune",
    blurb: "Two entries, both tested in people; neither is FDA-approved.",
    tags: ["immune"],
  },
  {
    slug: "longevity",
    label: "Longevity",
    blurb: "Mitochondrial and telomere peptides. One is FDA-approved, for a rare disease; none is approved for aging.",
    tags: ["longevity"],
  },
  {
    slug: "sexual-health",
    label: "Sexual health & pigmentation",
    blurb: "Melanocortin agonists, two of them FDA-approved, and kisspeptin, which remains investigational.",
    tags: ["melanocortin", "reproductive"],
  },
];

export function inCategory(p: { tags: readonly string[] }, c: Category): boolean {
  return p.tags.some((t) => c.tags.includes(t));
}

export function categoriesFor(p: Peptide): Category[] {
  return categories.filter((c) => inCategory(p, c));
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
