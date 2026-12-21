import type { Peptide } from "./peptides";

/**
 * Review freshness. `updated` says the content changed; `reviewed` says an
 * editor re-read the entry against the record and found it still accurate.
 * Nothing else on the site enforces freshness, so this is where staleness
 * becomes visible: a warning at 90 days, a build failure at 180, and a
 * "review overdue" chip on the monograph past 90.
 *
 * Pure functions only (type-only imports), so scripts/check-review.mjs can
 * load this file under --experimental-strip-types without a bundler.
 */

export const REVIEW_WARN_DAYS = 90;
export const REVIEW_ERROR_DAYS = 180;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;

export function isIsoDate(d: unknown): d is string {
  return (
    typeof d === "string" &&
    ISO.test(d) &&
    !Number.isNaN(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d
  );
}

/** Today as an ISO date (UTC), the same clock the catalog check uses. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Whole days from `reviewed` to `today` (both ISO dates). */
export function reviewAgeDays(reviewed: string, today: string): number {
  return Math.round((Date.parse(today) - Date.parse(reviewed)) / DAY);
}

/** Past the warning line: the monograph shows the "review overdue" chip. */
export function reviewOverdue(reviewed: string, today: string): boolean {
  return reviewAgeDays(reviewed, today) > REVIEW_WARN_DAYS;
}

type ReviewInput = Pick<Peptide, "slug" | "updated" | "claims"> & {
  reviewed?: string;
  reviewedBy?: Peptide["reviewedBy"];
};

export type ReviewRow = { slug: string; reviewed: string; updated: string; age: number };

export type ReviewReport = {
  errors: string[];
  warnings: string[];
  /** Every entry with a valid `reviewed`, oldest review first. */
  rows: ReviewRow[];
};

export function checkReview(entries: ReviewInput[], today: string): ReviewReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const rows: ReviewRow[] = [];

  for (const p of entries) {
    const { slug, reviewed, updated } = p;
    if (!reviewed) {
      errors.push(`${slug}: no reviewed date`);
      continue;
    }
    if (!isIsoDate(reviewed)) {
      errors.push(`${slug}: reviewed "${reviewed}" is not a real ISO date`);
      continue;
    }
    if (reviewed > today) errors.push(`${slug}: reviewed ${reviewed} is in the future`);
    if (updated && reviewed < updated) {
      errors.push(`${slug}: reviewed ${reviewed} is older than updated ${updated} (the change was never reviewed)`);
    }
    const age = reviewAgeDays(reviewed, today);
    if (age > REVIEW_ERROR_DAYS) {
      errors.push(`${slug}: last reviewed ${age} days ago (limit ${REVIEW_ERROR_DAYS})`);
    } else if (age > REVIEW_WARN_DAYS) {
      warnings.push(`${slug}: review overdue – last reviewed ${age} days ago`);
    }
    rows.push({ slug, reviewed, updated: updated ?? "", age });

    if (!p.reviewedBy && p.claims.some((c) => c.tier <= 2)) {
      warnings.push(`${slug}: carries a Tier 1–2 claim but has no named medical reviewer`);
    }
    const issue = medicalReviewError(p, today);
    if (issue) errors.push(slug + ": " + issue);
  }

  rows.sort((a, b) => a.reviewed.localeCompare(b.reviewed) || a.slug.localeCompare(b.slug));
  return { errors, warnings, rows };
}

/** A pair may have no recorded review. Monographs still require editorial sign-off. */
export type ReviewDates = Partial<Pick<Peptide, "updated" | "reviewed" | "reviewedBy">>;

function medicalReviewError({ reviewedBy, updated }: ReviewDates, today: string) {
  if (!reviewedBy) return;
  const { name, credential, date } = reviewedBy;
  if (!name.trim() || !credential.trim()) return "reviewedBy needs both a name and a credential";
  if (!isIsoDate(date) || date > today) return "medical review needs a valid, non-future date";
  if (updated && date < updated) return "medical review predates the current text";
}

export function reviewFields(entry: ReviewDates & { slug: string }, today = todayIso()) {
  const { updated, reviewed, reviewedBy } = entry;
  for (const date of [updated, reviewed]) {
    if (date !== undefined && (!isIsoDate(date) || date > today))
      throw new Error(entry.slug + ": invalid or future date " + date);
  }
  if (updated && reviewed && reviewed < updated)
    throw new Error(entry.slug + ": editorial review predates the current text");
  const issue = medicalReviewError(entry, today);
  if (issue) throw new Error(entry.slug + ": " + issue);
  return {
    updated_at: updated ?? null,
    reviewed_at: reviewed ?? null,
    medically_reviewed_at: reviewedBy?.date ?? null,
    reviewer: reviewedBy?.name ?? null,
  };
}

// Schema.org has one lastReviewed field. Keep the date and reviewer together.
export function reviewMetadata({ updated, reviewed, reviewedBy }: ReviewDates, team: string) {
  const modified = updated ? { dateModified: updated } : {};
  if (reviewedBy && (!reviewed || reviewedBy.date >= reviewed)) {
    return {
      ...modified,
      lastReviewed: reviewedBy.date,
      reviewedBy: { "@type": "Person", name: reviewedBy.name, jobTitle: reviewedBy.credential },
    };
  }
  return reviewed
    ? { ...modified, lastReviewed: reviewed, reviewedBy: { "@type": "Organization", name: team } }
    : modified;
}
