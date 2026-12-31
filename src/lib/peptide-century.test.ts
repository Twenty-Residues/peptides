import {test} from "node:test";
import assert from "node:assert/strict";
import {stops,themes} from "./peptide-century";

test("the exhibition is chronological, retains same-year discoveries and has stable anchors",()=>{
  const years=stops.map(s=>s.year);
  assert.deepEqual(years,[...years].sort((a,b)=>a-b));
  assert.equal(years[0],1902);
  assert.equal(years.at(-1),2026);
  assert.equal(years.filter(y=>y===1973).length,2);
  assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);
});

test("all five tours connect to cited records across the six essays",()=>{
  for(const name of Object.keys(themes)) assert.ok(stops.filter(s=>s.theme===name).length>=2);
  assert.equal(new Set(stops.map(s=>s.path.split("#")[0])).size,6);
  for(const s of stops){
    assert.ok(s.source.label && s.title && s.text);
    assert.equal(new URL(s.source.href).protocol,"https:");
    assert.match(s.path,/^\/[a-z]/);
  }
});
