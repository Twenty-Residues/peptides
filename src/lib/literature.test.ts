import { test } from "node:test";
import assert from "node:assert/strict";
import { empty, fragment, fromHash, includesRecord, serialize, type RecordEntry } from "./literature";
import bibliography from "./bibliography.json";

const record: RecordEntry = {
  id:"PMID 123", href:"https://pubmed.ncbi.nlm.nih.gov/123/", label:"Source label",
  fields:{title:'=A & "B"',journal:"Example",doi:"10.1234/foo"},
  uses:[
    {name:"A",context:"Structure",compounds:["A"],path:"/structures#test"},
    {name:"B",context:"Receptor",compounds:["B"],path:"/receptors/b"},
  ],
};

test("compound and context intersect on a single use",()=>{
  const filters = {...empty,compound:"A",context:"Structure",kind:"PMID",shared:"1"};
  assert.ok(includesRecord(record,filters));
  assert.ok(!includesRecord(record,{...filters,context:"Receptor"}));
  assert.ok(includesRecord(record,{...empty,q:"https://doi.org/10.1234/foo"}));
  assert.ok(!includesRecord(record,{...empty,q:"PMID 12"}));
});

test("record and search fragments round trip without losing punctuation",()=>{
  for (const f of [{...empty,record:"DOI 10.1234/A+B&C"},{...empty,q:"α #1",shared:"1"}])
    assert.deepEqual(fromHash(fragment(f)),f);
});

test("exports quote fields, keep registry types separate and never infer titles",()=>{
  assert.ok(serialize([record],"CSV").includes('"\'=A & ""B"""'));
  assert.ok(serialize([record],"BibTeX").includes("A \\&"));
  assert.match(serialize([{...record,id:"Trial NCT123"}],"RIS"),/^TY  - GEN/);
  assert.doesNotMatch(serialize([{...record,fields:undefined}],"RIS"),/Source label|TI  -/);
});

test("snapshot identifiers round trip and have nonempty titles",()=>{
  for(const [record,fields] of Object.entries(bibliography)){
    assert.ok(fields.title.trim());
    assert.equal(fromHash(fragment({...empty,record})).record,record);
  }
});
