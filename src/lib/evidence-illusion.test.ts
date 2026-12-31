import { test } from "node:test";
import assert from "node:assert/strict";
import bibliography from "./bibliography.json";
import { doiMatches, readingLinks, registrations, reports, tests } from "./evidence-illusion";
import { empty, fragment, fromHash } from "./literature";

const records = Object.entries(bibliography).map(([id,fields])=>({id,fields}));

test("DOI matches require different identifiers and the same full DOI",()=>{
  const a = {id:"PMID 1",fields:{title:"Same",doi:" 10.1234/Ab "}};
  const records = [a,a,{id:"PMID 2",fields:{title:"Same",doi:"10.1234/abc"}},
    {id:"PMID 3",fields:{title:"Same"}},{id:"Trial NCT11111111",fields:a.fields}];
  assert.deepEqual(doiMatches(records),[]);
  assert.deepEqual(doiMatches([...records,{id:"DOI 10.1234/AB"}])[0].ids,["PMID 1","DOI 10.1234/AB"]);
});

test("the worked examples resolve to library records and preserve the correction",()=>{
  const links = readingLinks(records);
  for (const {id} of [...reports,...tests]) {
    assert.ok(Object.hasOwn(bibliography,id));
    assert.ok(links[id]);
  }
  assert.equal(links[tests[1].id].section,"correction");
  assert.notEqual(bibliography["PMCID PMC11780596"].doi,bibliography["PMCID PMC12123687"].doi);
  const groups = doiMatches(records);
  assert.ok(groups.some(g=>g.ids.includes("PMID 39019866") && g.ids.includes("PMCID PMC11255275")));
  for (const {ids} of groups) for (const record of ids) {
    assert.equal(fromHash(fragment({...empty,record})).record,record);
    assert.equal(links[record].section,"identifiers");
  }
});

test("two STEP 1 reports share one protocol and the EVOKE paper covers two",()=>{
  assert.deepEqual(reports.map(r=>r.trials),[
    ["NCT03548935"],["NCT03548935"],["NCT04777396","NCT04777409"],
  ]);
  assert.deepEqual([...new Set(reports.flatMap(r=>r.trials))],registrations.map(r=>r.id));
  assert.deepEqual(registrations.map(r=>r.n),[1961,1855,1953]);
});

test("the published and revised TESTS mortality estimates each include unity in the interval",()=>{
  assert.deepEqual(tests.map(r=>[r.low,r.hr,r.high]),[[0.77,0.99,1.27],[0.76,0.97,1.24]]);
  for (const row of tests) assert.ok(row.low<1 && row.high>1);
});
