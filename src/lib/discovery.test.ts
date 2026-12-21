import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRow } from "./compare";
import { catalogCard, compactCard } from "./discovery";
import { cardData, getPeptide, peptides } from "./peptides";
import { cardMatches } from "./synonyms";

test("discovery cards use complete resolved lines without sending editorial records", () => {
  for (const p of peptides) {
    const row = compareRow(p);
    assert.ok(row.state === "current");
    const full = catalogCard(p);
    const compact = compactCard(p);
    const notices = row.notices.map(n => n.text).join(" ");
    assert.equal(full.lead, notices || row.human.text);
    assert.equal(full.detail, row.trial.text);
    if (notices) assert.equal(compact.lead, notices);
    else assert.ok([row.human.text, row.trial.text].includes(compact.lead));
    assert.ok(!("detail" in compact) && !("hook" in compact));
    for (const c of [compact, full]) {
      assert.equal(c.floor, row.floor);
      assert.equal(c.floor, cardData(p).floor, "check sequence preview palette for " + p.slug);
      assert.equal(c.references, cardData(p).references);
      assert.equal(c.regulatory, row.regulatory);
      assert.doesNotMatch(JSON.stringify(c), /sourceId|reviewedWith|"claims"|"support"/);
    }
    for (const q of [p.hook, p.name, p.class, ...p.tags, ...full.aka, "fat loss", "repair"]) {
      assert.equal(cardMatches(full, q), cardMatches(cardData(p), q), p.slug + " " + q);
    }
  }
});

test("compact findings preserve study context and publication notices", () => {
  const lead = (slug: string) => compactCard(getPeptide(slug)!).lead;
  assert.match(lead("semaglutide"), /SELECT studied adults/);
  assert.match(lead("retatrutide"), /separate populations/);
  assert.match(lead("selank"), /medazepam/);
  assert.match(lead("mots-c"), /no posted results/);
  assert.match(lead("aod-9604"), /cannot establish weight loss/);
  assert.match(lead("dihexa"), /notice of concern.*retracted/);
  assert.match(lead("thymosin-alpha-1"), /corrected/);
});

test("unavailable and superseded records cannot display current evidence", () => {
  const p = getPeptide("kpv")!;
  for (const item of [
    { ...p, slug: "unknown" },
    { ...p, supersededBy: { href: "/news/update", note: "Updated record" } },
  ]) {
    const c = catalogCard(item);
    assert.equal(c.floor, null);
    assert.equal(c.detail, undefined);
    assert.equal(c.regulatory, null);
  }
});
