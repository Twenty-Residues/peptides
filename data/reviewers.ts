import { peptides, type Peptide } from "../src/lib/peptides";
import { comparisons } from "../src/lib/comparisons";

/** A medical reviewer. Add one only with the person's agreement and a checked credential. */
export type ReviewerRecord = {
  name: string;
  credential: string;
  /** Financial or professional ties to any peptide business. Write "None declared" if there are none. */
  interests: string;
};

export const reviewers: readonly ReviewerRecord[] = [];

type Entry = Pick<Peptide, "slug" | "reviewedBy">;

const blank = (value: string) => !value.trim();

/** A page can credit only a reviewer on this list, under the same credential. */
export function checkReviewers(
  list: readonly ReviewerRecord[] = reviewers,
  entries: readonly Entry[] = [...peptides, ...comparisons],
) {
  const known = new Map<string, ReviewerRecord>();
  for (const r of list) {
    if (blank(r.name) || blank(r.credential) || blank(r.interests))
      throw new Error(`reviewer "${r.name}": name, credential and interests are all required`);
    if (known.has(r.name)) throw new Error(`reviewer "${r.name}" is listed twice`);
    known.set(r.name, r);
  }
  for (const { slug, reviewedBy } of entries) {
    if (reviewedBy && known.get(reviewedBy.name)?.credential !== reviewedBy.credential)
      throw new Error(`${slug}: ${reviewedBy.name}, ${reviewedBy.credential} is not in data/reviewers.ts`);
  }
}

/** Entries a named medical reviewer has checked. */
export function medicallyReviewed(entries: readonly Entry[] = peptides): number {
  return entries.filter(p => p.reviewedBy).length;
}
