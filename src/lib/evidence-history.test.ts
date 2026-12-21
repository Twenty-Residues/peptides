import assert from "node:assert/strict";
import { test } from "node:test";
import { checkHistory, resolveHistory, selections } from "./evidence-history";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides } from "./peptides";

test("only six pilots have selected history and same-day notes retain distinct identities", () => {
  checkHistory(peptides);
  assert.deepEqual(peptides.filter(p => resolveHistory(p)).map(p => p.slug).sort(),
    ["aod-9604", "dihexa", "ll-37", "mots-c", "retatrutide", "thymosin-alpha-1"]);
  const p = getPeptide("retatrutide")!;
  const history = resolveHistory(p)!;
  assert.equal(p.changelog!.filter(c => c.date === history.date).length, 2);
  assert.match(history.summary, /TRIUMPH-4.*TRIUMPH-2/);
  assert.match(resolveHistory(getPeptide("mots-c")!)!.current, /no posted results/);
  assert.match(resolveHistory(getPeptide("aod-9604")!)!.current, /cannot establish weight loss/);
});

test("history follows exact sources across reference reordering", () => {
  const p = getPeptide("retatrutide")!;
  const reordered = { ...p, claims: [...p.claims].reverse() };
  const refs = monographReferences(reordered);
  const result = resolveHistory(reordered)!;
  assert.notDeepEqual(result.links, resolveHistory(p)!.links);
  assert.deepEqual(result.links.map(l => refs[l.number - 1].href), [
    "https://pubmed.ncbi.nlm.nih.gov/43001755/", "https://pubmed.ncbi.nlm.nih.gov/42904878/",
  ]);
  const event = structuredClone(selections[p.slug]);
  event.records[0].id = "ref-absent";
  assert.throws(() => resolveHistory(p, event), /unknown source/);
});

test("both Dihexa notices and the TESTS replacement stay attached to the correct records", () => {
  const p = getPeptide("dihexa")!;
  assert.match(resolveHistory(p)!.current, /2013.*concern.*retracted.*2014/);
  const event = structuredClone(selections[p.slug]);
  event.records[0].notice!.affected = event.records[1].notice!.affected;
  assert.throws(() => resolveHistory(p, event), /notice mismatch/);
  const t = getPeptide("thymosin-alpha-1")!;
  assert.match(resolveHistory(t)!.current, /corrected.*no clear survival benefit/);
  const broken = { ...t, claims: t.claims.map(c => c.supersededBy
    ? { ...c, supersededBy: { ...c.supersededBy, href: "/wrong" } } : c) };
  assert.throws(() => resolveHistory(broken), /replacement mismatch/);
});

test("LL-37 separates an excluded trial and requires an earlier correction target", () => {
  const p = getPeptide("ll-37")!;
  const result = resolveHistory(p)!;
  assert.equal(result.correction!.excluded, "NCT05608187");
  assert.doesNotMatch(JSON.stringify(result.links), /ILP100|NCT05608187/);
  const event = structuredClone(selections[p.slug]);
  event.correction!.excluded = "NCT99999999";
  assert.throws(() => resolveHistory(p, event), /excluded study/);
  assert.throws(() => resolveHistory({ ...p, changelog: [...p.changelog!].reverse() }), /correction target/);
});

test("invalid archives, stale summaries and superseded entries fail validation", () => {
  const p = getPeptide("mots-c")!;
  const notes = p.changelog!;
  const selected = notes.find(n => n.id)!;
  assert.throws(() => resolveHistory({ ...p, changelog: notes.concat(selected) }), /duplicate/);
  assert.throws(() => resolveHistory({ ...p, changelog: [] }), /missing change/);
  assert.throws(() => resolveHistory({ ...p, changelog: [{ ...selected, date: "2099-01-01" }] }), /archive date/);
  assert.throws(() => resolveHistory({ ...p, reviewed: "2000-01-01" }), /review date/);
  assert.throws(() => resolveHistory({ ...p, supersededBy: { href: "/news", note: "Replaced." } }), /superseded/);
});
