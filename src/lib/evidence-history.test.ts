import assert from "node:assert/strict";
import { test } from "node:test";
import { checkHistory, resolveHistory, selections } from "./evidence-history";
import { monographReferences } from "./monograph-references";
import { getPeptide, peptides } from "./peptides";

test("all monographs have selected history and same-day notes retain distinct identities", () => {
  checkHistory(peptides);
  assert.deepEqual(Object.keys(selections).sort(), peptides.map(p => p.slug).sort());
  for (const p of peptides) {
    const history = resolveHistory(p)!;
    assert.ok(history.current.trim() && history.links.length);
    const note = p.changelog!.find(n => n.id === selections[p.slug].id)!;
    assert.equal(history.date, note.date);
    assert.doesNotMatch(note.note, /^Copy edited/);
  }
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

test("safety changes retain the product, population and limits of the original evidence", () => {
  const current = (slug: string) => resolveHistory(getPeptide(slug)!)!.current;
  assert.match(current("semaglutide"), /Wegovy tablets.*breastfeeding/);
  assert.match(current("tirzepatide"), /oral hormonal contraceptives/);
  assert.match(current("selank"), /diazepam in rats.*cannot predict/);
  assert.match(current("ghk-cu"), /no significant advantage/);
  assert.match(current("bremelanotide"), /premenopausal.*did not differ significantly/);
  assert.match(current("ipamorelin"), /no established causal link/);
  assert.match(current("sermorelin"), /lacked a control group/);
  assert.match(current("thymosin-beta-4"), /cannot rule out rare or delayed harm/);
});

test("registrations and studies of different products stay distinct", () => {
  const tb = resolveHistory(getPeptide("tb-500")!)!;
  assert.match(tb.current, /no posted results.*do not measure tendon/);
  assert.match(resolveHistory(getPeptide("kpv")!)!.current, /different peptide/);
  assert.match(resolveHistory(getPeptide("epithalon")!)!.current, /different preparation/);
  assert.match(resolveHistory(getPeptide("bpc-157")!)!.current, /no posted results/);
});

test("missing support for any selected passage blocks publication", () => {
  const p = getPeptide("bpc-157")!;
  const event = structuredClone(selections[p.slug]);
  event.records.pop();
  assert.throws(() => resolveHistory(p, event), /citation mismatch/);
});

test("registry history cannot omit the trial or repeat a passage", () => {
  const p = getPeptide("bpc-157")!;
  const event = selections[p.slug];
  assert.throws(() => resolveHistory(p, { ...event, fields: ["interactions"] }), /registry status/);
  assert.throws(() => resolveHistory(p, { ...event, fields: ["trial", "trial"] }), /duplicate passage/);
});
