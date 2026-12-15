import { test } from "node:test";
import assert from "node:assert/strict";
import { peptides } from "./peptides";
import {
  checkReview,
  reviewAgeDays,
  reviewOverdue,
  REVIEW_ERROR_DAYS,
  REVIEW_WARN_DAYS,
} from "./review";

const today = "2026-12-15";
const claim = (tier: 1 | 2 | 3 | 4) => ({ text: "c", tier });
const entry = (over: Record<string, unknown> = {}) => ({
  slug: "x",
  updated: "2026-12-01",
  reviewed: "2026-12-01",
  claims: [claim(3)],
  ...over,
});
const daysBefore = (n: number) =>
  new Date(Date.parse(today) - n * 86_400_000).toISOString().slice(0, 10);

test("review age counts whole days", () => {
  assert.equal(reviewAgeDays("2026-12-14", today), 1);
  assert.equal(reviewAgeDays(today, today), 0);
  assert.equal(reviewOverdue(daysBefore(REVIEW_WARN_DAYS), today), false);
  assert.equal(reviewOverdue(daysBefore(REVIEW_WARN_DAYS + 1), today), true);
});

test("a fresh review passes clean", () => {
  const r = checkReview([entry()], today);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test("warns past 90 days, fails past 180", () => {
  const warn = checkReview([entry({ updated: daysBefore(100), reviewed: daysBefore(100) })], today);
  assert.equal(warn.errors.length, 0);
  assert.match(warn.warnings[0], /overdue/);
  const fail = checkReview(
    [entry({ updated: daysBefore(REVIEW_ERROR_DAYS + 1), reviewed: daysBefore(REVIEW_ERROR_DAYS + 1) })],
    today,
  );
  assert.match(fail.errors[0], /limit 180/);
});

test("missing, invalid, future, or pre-update review dates fail", () => {
  assert.match(checkReview([entry({ reviewed: undefined })], today).errors[0], /no reviewed date/);
  assert.match(checkReview([entry({ reviewed: "2026-02-30" })], today).errors[0], /not a real ISO date/);
  assert.match(checkReview([entry({ reviewed: "2026-12-16", updated: "2026-12-16" })], today).errors[0], /in the future/);
  assert.match(
    checkReview([entry({ reviewed: "2026-11-01", updated: "2026-12-01" })], today).errors[0],
    /older than updated/,
  );
});

test("rows come back oldest review first", () => {
  const r = checkReview(
    [entry({ slug: "b", updated: "2026-12-10", reviewed: "2026-12-10" }), entry({ slug: "a" })],
    today,
  );
  assert.deepEqual(r.rows.map((x) => x.slug), ["a", "b"]);
  assert.equal(r.rows[0].age, 14);
});

test("a Tier 1–2 claim without a named reviewer warns; Tier 3–4 alone does not", () => {
  assert.match(checkReview([entry({ claims: [claim(2)] })], today).warnings[0], /no named medical reviewer/);
  assert.deepEqual(checkReview([entry({ claims: [claim(3), claim(4)] })], today).warnings, []);
  const named = entry({ claims: [claim(1)], reviewedBy: { name: "N", credential: "MD" } });
  assert.deepEqual(checkReview([named], today).warnings, []);
  const blank = entry({ reviewedBy: { name: " ", credential: "MD" } });
  assert.match(checkReview([blank], today).errors[0], /name and a credential/);
});

test("the real catalog passes the review check", () => {
  const latest = peptides.map((p) => p.reviewed).sort().at(-1)!;
  assert.deepEqual(checkReview(peptides, latest).errors, []);
  for (const p of peptides) {
    assert.ok(!p.updated || p.reviewed >= p.updated, `${p.slug}: reviewed before updated`);
  }
});
