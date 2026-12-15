#!/usr/bin/env node
/**
 * Review freshness check. Loads the real catalog and verifies that every
 * entry has been re-read against the record recently enough to stand behind:
 *
 *   - `reviewed` is present, a real ISO date, not in the future, and not
 *     older than `updated` (a content change must be reviewed)
 *   - warn past 90 days since `reviewed`, fail past 180
 *   - warn when an entry carries a Tier 1 or Tier 2 claim but has no named
 *     medical reviewer (`reviewedBy`). Names are never invented.
 *
 *   node scripts/check-review.mjs            # errors fail (exit 1), warnings print
 *   node scripts/check-review.mjs --strict   # warnings fail too
 *   node scripts/check-review.mjs --write    # also write docs/review-check.md (oldest first)
 *
 * The worklist's age column changes daily, so CI regenerates it but does not
 * diff it. Runs under Node ≥ 22.6 via --experimental-strip-types.
 */
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strict = process.argv.includes("--strict");
const write = process.argv.includes("--write");
const load = (f) => import(pathToFileURL(join(root, f)).href);

const { peptides } = await load("src/lib/peptides.ts");
const { checkReview, todayIso, REVIEW_WARN_DAYS, REVIEW_ERROR_DAYS } = await load("src/lib/review.ts");

const today = todayIso();
const { errors, warnings, rows } = checkReview(peptides, today);

for (const w of warnings) console.warn("  ⚠ " + w);
if (errors.length) {
  console.error("\n✗ Review check failed:\n");
  for (const e of errors) console.error("  - " + e);
  console.error(`\n${errors.length} error(s), ${warnings.length} warning(s).\n`);
  process.exit(1);
}
if (strict && warnings.length) {
  console.error(`\n✗ Review check: ${warnings.length} warning(s) with --strict.\n`);
  process.exit(1);
}

if (write) {
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const named = peptides.filter((p) => p.reviewedBy).length;
  const status = (age) => (age > REVIEW_ERROR_DAYS ? "**fails**" : age > REVIEW_WARN_DAYS ? "overdue" : "ok");
  const reviewer = new Map(peptides.map((p) => [p.slug, p.reviewedBy ? `${p.reviewedBy.name}, ${p.reviewedBy.credential}` : "pending"]));
  const lines = [
    "# Review check — editor worklist",
    "",
    `Generated ${today} by \`node scripts/check-review.mjs --write\`. Ages are counted from the generation date. \`reviewed\` means an editor re-read the entry against the record; \`updated\` means the content changed. Past ${REVIEW_WARN_DAYS} days an entry shows “review overdue”; past ${REVIEW_ERROR_DAYS} the build fails.`,
    "",
    `Named medical reviewer: ${named} / ${peptides.length} entries.`,
    "",
    "## Oldest review first",
    "",
    "| Entry | Reviewed | Age (days) | Updated | Status | Medical reviewer |",
    "|---|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.slug} | ${r.reviewed} | ${r.age} | ${r.updated} | ${status(r.age)} | ${reviewer.get(r.slug)} |`),
    "",
  ];
  mkdirSync(join(root, "docs"), { recursive: true });
  writeFileSync(join(root, "docs", "review-check.md"), lines.join("\n"));
  console.error(`Wrote docs/review-check.md (${rows.length} entries)`);
}

console.log(
  `✓ Review check passed — ${rows.length} entries, oldest review ${rows[0]?.reviewed ?? "n/a"}${warnings.length ? `, ${warnings.length} warning(s)` : ""}.`,
);
