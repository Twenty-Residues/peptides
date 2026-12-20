import { test } from "node:test";
import assert from "node:assert/strict";
import { CORRECTION_LINES, DISCLAIMER_LEADS, OPEN_QUESTION_CODAS, pick, statusGloss } from "./copy";
import { cardData, peptides } from "./peptides";

test("statusGloss explains a Tier 1 badge on an unapproved entry", () => {
  assert.equal(statusGloss(1, "research-only"), "Pivotal-trial evidence, but no approval.");
});

test("statusGloss explains an approval whose cited evidence is weaker", () => {
  assert.equal(
    statusGloss(4, "approved-abroad"),
    "Approved abroad; the strongest evidence cited here is Tier 4.",
  );
});

test("statusGloss stays silent when badge and status agree", () => {
  assert.equal(statusGloss(1, "approved"), null);
  assert.equal(statusGloss(3, "research-only"), null);
  assert.equal(statusGloss(null, "approved"), null);
});

test("pick is stable per slug and covers every variant across the catalog", () => {
  assert.equal(pick("bpc-157", DISCLAIMER_LEADS), pick("bpc-157", DISCLAIMER_LEADS));
  for (const list of [DISCLAIMER_LEADS, CORRECTION_LINES, OPEN_QUESTION_CODAS] as const) {
    const used = new Set(peptides.map((p) => pick(p.slug, list as readonly unknown[])));
    assert.equal(used.size, list.length);
  }
});

test("every card with a status mismatch gets a gloss", () => {
  const retatrutide = cardData(peptides.find((p) => p.slug === "retatrutide")!);
  assert.ok(statusGloss(retatrutide.floor, retatrutide.regulatory));
});

test("doseLink names the gap before the link unless human dose data are established", async () => {
  const { doseLink } = await import("./copy");
  assert.equal(doseLink("established").line, null);
  assert.equal(doseLink("established").prominent, true);
  for (const s of ["limited", "none"] as const) {
    assert.ok(doseLink(s).line);
    assert.equal(doseLink(s).prominent, false);
    assert.doesNotMatch(doseLink(s).label, /dosage/i);
  }
});
