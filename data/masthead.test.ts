import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMasthead, masthead } from "./masthead";
import { checkReviewers, medicallyReviewed } from "./reviewers";

const reviewer = { name: "Sample Reviewer", credential: "MD", interests: "None declared" };
const credited = { slug: "sample", reviewedBy: { name: "Sample Reviewer", credential: "MD", date: "2026-01-01" } };

test("a page cannot credit a medical reviewer without a matching record", () => {
  checkReviewers();
  checkReviewers([reviewer], [credited]);
  assert.throws(() => checkReviewers([], [credited]), /sample: Sample Reviewer, MD is not in/);
  assert.throws(() => checkReviewers([{ ...reviewer, credential: "PhD" }], [credited]), /not in/);
  assert.throws(() => checkReviewers([{ ...reviewer, interests: " " }], []), /interests are all required/);
  assert.throws(() => checkReviewers([reviewer, reviewer], []), /listed twice/);
  assert.equal(medicallyReviewed([credited, { slug: "other" }]), 1);
});

test("funding is stated in full or not at all", () => {
  checkMasthead();
  const funding = { paidBy: "A sentence.", interests: "None declared", confirmed: "2026-01-01" };
  checkMasthead({ ...masthead, funding }, "2026-01-02");
  assert.throws(() => checkMasthead({ ...masthead, funding: { ...funding, interests: null } }), /stated together/);
  assert.throws(() => checkMasthead({ ...masthead, funding }, "2025-12-31"), /not in the future/);
  assert.throws(() => checkMasthead({ ...masthead, people: [{ name: "Sample", role: "Editor", interests: "" }] }), /all required/);
});
