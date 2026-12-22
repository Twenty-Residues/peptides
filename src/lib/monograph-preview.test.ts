import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRow } from "./compare";
import { REG_SHORT } from "./copy";
import { monographPreview } from "./monograph-preview";
import { getPeptide, peptides } from "./peptides";

test("social images use complete reviewed text, current tiers and independent status", () => {
  for (const p of peptides) {
    const row = compareRow(p);
    assert.ok(row.state === "current");
    const card = monographPreview(p);
    assert.equal(card.floor, row.floor);
    assert.equal(card.status, row.regulatory && REG_SHORT[row.regulatory]);
    assert.ok(card.statement.length <= 140, `Check image fit for ${p.slug}`);
    if (row.notices.length) {
      assert.equal(card.statement, row.notices.map(n => n.text).join(" "));
      assert.equal(card.cue, "Publication history");
    } else {
      assert.ok([row.human.text, row.trial.text].includes(card.statement));
    }
    for (const text of [p.name, card.cue, card.statement, card.status, card.floor && `Tier ${card.floor}`]) {
      if (text) assert.ok(card.alt.includes(text));
    }
  }
});

test("study context survives without an adjacent description", () => {
  for (const slug of ["tesamorelin", "mots-c", "liraglutide", "cagrilintide", "hexarelin"]) {
    const p = getPeptide(slug)!;
    const row = compareRow(p);
    assert.ok(row.state === "current");
    assert.equal(monographPreview(p).statement, row.human.text);
  }
  assert.match(monographPreview(getPeptide("retatrutide")!).alt, /Tier 1\. Research-only/);
  assert.match(monographPreview(getPeptide("sermorelin")!).alt, /Withdrawn/);
  assert.match(monographPreview(getPeptide("ll-37")!).statement, /no overall healing advantage/);
});

test("stale, missing and superseded records do not advertise old evidence", () => {
  const p = getPeptide("semaglutide")!;
  const replacement = { href: "/news", note: "See the replacement record." };
  for (const record of [{ ...p, reviewed: "2000-01-01" }, { ...p, slug: "missing" },
    { ...p, supersededBy: replacement }]) {
    const statement = record.supersededBy?.note ?? "Evidence summary unavailable";
    assert.deepEqual(monographPreview(record), {
      name: p.name, cue: null, status: null, floor: null, statement, alt: `${p.name}. ${statement}`,
    });
  }
});

test("a superseded source cannot silently supply a current preview", () => {
  const p = getPeptide("semaglutide")!;
  const claims = p.claims.map(c => ({
    ...c, supersededBy: { href: "/news", note: "Replaced." },
  }));
  assert.throws(() => monographPreview({ ...p, claims }), /invalid evidence summary/);
});
