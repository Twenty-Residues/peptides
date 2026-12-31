import assert from "node:assert/strict";
import { test } from "node:test";
import { exhibits } from "./museum";

test("museum dates follow the turning points and each exhibit has a unique anchor",()=>{
  assert.deepEqual(exhibits.map(e=>e.year),["1982","1985","2008","2013","2019"]);
  assert.equal(new Set(exhibits.map(e=>e.id)).size,exhibits.length);
  assert.ok(exhibits.some(e=>e.id==="growth-hormone"));
  assert.ok(exhibits.some(e=>e.id==="exubera"));
});

test("each exhibit retains its outcome, interpretation and source trail",()=>{
  for(const e of exhibits) {
    assert.match(e.id,/^[a-z-]+$/);
    assert.ok(e.before && e.turn && e.after && e.lesson && e.sources.length);
    for(const ref of e.sources) {
      assert.ok(ref.label);
      assert.equal(new URL(ref.href).protocol,"https:");
    }
  }
});
