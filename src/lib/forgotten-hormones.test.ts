import {test} from "node:test";
import assert from "node:assert/strict";
import {portraits} from "./forgotten-hormones";

test("archive cards retain distinct anchors and dated primary reports",()=>{
  assert.deepEqual(portraits.map(e=>[e.id,e.year,e.original.split("/")[3]]),[
    ["gip",1973,"4749457"],["secretin",1902,"16992627"],
    ["somatostatin",1973,"4682131"],["amylin",1987,"2441214"],
  ]);
});

test("each portrait links a modern connection to documentary sources",()=>{
  for(const e of portraits){
    assert.ok(e.paper && e.name && e.now && e.refs.length>=2);
    assert.match(e.path,/^\/[a-z]/);
    for(const ref of e.refs) assert.equal(new URL(ref.href).protocol,"https:");
  }
});
