import type { Peptide } from "./peptides";
import type { NewsCategory, NewsStory } from "./news";

/**
 * Supersession: the site must not contradict itself. A trial result or an
 * enforcement action reported on /news can overtake what a monograph says.
 * For every such story, each compound it names must either carry a
 * `supersededBy` pointing at the story (on the entry or on one of its
 * claims), or the story must say, in one line per compound, why the entry
 * already reflects it (`newsReflected`).
 *
 * Pure functions only (type-only imports), so scripts/check-supersession.mjs
 * can load this file under --experimental-strip-types.
 */

/** Story kinds that can change what a monograph should say. */
export const TRACKED_CATEGORIES: readonly NewsCategory[] = ["clinical", "enforcement"];

export type SupersessionRow = {
  story: string;
  category: NewsCategory;
  slug: string;
  /** How the pair is resolved, or null when it isn't. */
  resolution: { kind: "superseded"; where: string } | { kind: "reflected"; reason: string } | null;
};

export type SupersessionReport = { errors: string[]; rows: SupersessionRow[] };

type Entry = Pick<Peptide, "slug" | "claims" | "supersededBy">;
type Story = Pick<NewsStory, "slug" | "category" | "compounds" | "newsReflected">;

/** Where (if anywhere) an entry points a supersession at this story. */
export function supersededHere(p: Entry, storyHref: string): string | null {
  if (p.supersededBy?.href === storyHref) return "entry";
  const i = p.claims.findIndex((c) => c.supersededBy?.href === storyHref);
  return i >= 0 ? `claim ${i + 1}` : null;
}

export function checkSupersession(entries: Entry[], stories: Story[]): SupersessionReport {
  const errors: string[] = [];
  const rows: SupersessionRow[] = [];
  const bySlug = new Map(entries.map((p) => [p.slug, p]));
  const storySlugs = new Set(stories.map((s) => s.slug));

  for (const s of stories) {
    const reflected = s.newsReflected ?? {};
    for (const [slug, reason] of Object.entries(reflected)) {
      if (!s.compounds.includes(slug)) {
        errors.push(`${s.slug}: newsReflected names "${slug}", which is not in compounds`);
      }
      if (!reason?.trim()) errors.push(`${s.slug}: newsReflected.${slug} needs a one-line reason`);
      else if (/\n/.test(reason.trim())) errors.push(`${s.slug}: newsReflected.${slug} reason must be one line`);
    }
    if (!TRACKED_CATEGORIES.includes(s.category)) continue;

    const href = `/news/${s.slug}`;
    for (const slug of s.compounds) {
      const p = bySlug.get(slug);
      if (!p) {
        errors.push(`${s.slug}: compounds names "${slug}", which is not a catalog entry`);
        continue;
      }
      const where = supersededHere(p, href);
      const reason = reflected[slug]?.trim();
      const resolution = where
        ? ({ kind: "superseded", where } as const)
        : reason
          ? ({ kind: "reflected", reason } as const)
          : null;
      if (!resolution) {
        errors.push(
          `${s.slug} → ${slug}: ${s.category} story not resolved. Mark the entry or a claim supersededBy ${href}, or add newsReflected["${slug}"] with a one-line reason.`,
        );
      }
      rows.push({ story: s.slug, category: s.category, slug, resolution });
    }
  }

  // Every supersession must point somewhere real and say something.
  for (const p of entries) {
    const marks = [
      ...(p.supersededBy ? [{ where: "entry", s: p.supersededBy, hidden: false }] : []),
      ...p.claims.flatMap((c, i) =>
        c.supersededBy ? [{ where: `claim ${i + 1}`, s: c.supersededBy, hidden: c.kind === "regulatory" }] : [],
      ),
    ];
    for (const { where, s, hidden } of marks) {
      if (!s.note?.trim()) errors.push(`${p.slug}: ${where} supersededBy has no note`);
      if (hidden) errors.push(`${p.slug}: ${where} is a regulatory claim, which the page never shows; supersede the entry instead`);
      const m = s.href.match(/^\/news\/([^/#?]+)$/);
      if (m && !storySlugs.has(m[1])) errors.push(`${p.slug}: ${where} supersededBy points to a missing story ${s.href}`);
      if (!m && !/^https:\/\//.test(s.href)) errors.push(`${p.slug}: ${where} supersededBy href must be /news/<slug> or an https record`);
    }
  }

  return { errors, rows };
}
