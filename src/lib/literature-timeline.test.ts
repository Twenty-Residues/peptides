import { test } from "node:test";
import assert from "node:assert/strict";
import { timeline } from "./literature-timeline";
import { postings, publicationTypes } from "./timeline-sources";
import { empty, fromHash, fragment, type RecordEntry } from "./literature";
import bibliography from "./bibliography.json";

const records: RecordEntry[] = Object.entries(bibliography).map(([id,fields])=>({
  id, fields, href:"", label:"", uses:[],
}));

test("postings refer to existing registrations and follow first posting",()=>{
  for (const [id,[first,results]] of Object.entries(postings)) {
    assert.ok(id.startsWith("Trial ") && Object.hasOwn(bibliography,id));
    for (const date of [first,results]) if (date)
      assert.equal(new Date(date).toISOString().slice(0,10),date);
    assert.ok(!results || first<=results);
  }
  for (const id of Object.keys(publicationTypes)) assert.ok(Object.hasOwn(bibliography,id));
  const series = timeline(records,empty);
  assert.equal(series.undated,0);
  assert.equal(series.records.length,records.length);
  assert.equal(series.events.length,records.length+Object.values(postings).filter(v=>v[1]).length);
});

test("trial postings span decades but export once",()=>{
  const trial = records.filter(r=>r.id==="Trial NCT02225366");
  const filters = {...empty,view:"timeline",order:"recent",track:"Clinical trials"};
  const series = timeline(trial,fromHash(fragment(filters)));
  assert.deepEqual(series.events.map(e=>e.date),["2021-12-09","2014-08-26"]);
  assert.equal(series.records.length,1);
  assert.deepEqual(series.decades,[["2010s",1],["2020s",1]]);
  assert.equal(timeline(trial,{...filters,decade:"2020s"}).events[0].label,"Results first posted");
});

test("research areas overlap and preserve compound scope",()=>{
  const r: RecordEntry = {id:"PMID 123",href:"",label:"",fields:{year:"1992",title:"Example"},uses:[
    {name:"A",path:"/a",context:"Structure",compounds:["A"]},
    {name:"B",path:"/b",context:"Monograph",compounds:["B"]},
  ]};
  assert.deepEqual(timeline([r],empty).events[0].tracks,["Compound profiles","Receptors","Structures"]);
  assert.equal(timeline([r],{...empty,compound:"B",track:"Structures"}).events.length,0);
  assert.equal(timeline([{...r,fields:undefined}],empty).undated,1);
  assert.equal(timeline(records,empty).events.find(e=>e.record.id==="PMID 18179455")?.notice,"Retracted Publication");
});
