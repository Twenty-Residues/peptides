import {test} from "node:test";
import assert from "node:assert/strict";
import {eras} from "./hormone-history";

test("chapter links track the five milestones in order",()=>{
  assert.deepEqual(eras.map(e=>[e.id,e.year]),[
    ["extraction",1921],["purification",1922],["synthesis",1953],["recombinant",1982],["engineering",1996],
  ]);
});

test("each comparison has an advance, a limit and linked historical evidence",()=>{
  for(const e of eras){
    assert.ok(e.gain && e.limit && e.question && e.sources.length);
    for(const source of e.sources) assert.equal(new URL(source.href).protocol,"https:");
  }
});
