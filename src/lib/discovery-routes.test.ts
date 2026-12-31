import { test } from "node:test";
import assert from "node:assert/strict";
import { routes } from "./discovery-routes";

test("each discovery route connects three distinct sources to a stable story anchor",()=>{
  assert.deepEqual(routes.map(r=>r.id),["desmopressin","semaglutide","exenatide"]);
  for(const r of routes){
    assert.equal(new Set(r.stations.map(s=>s.href)).size,3);
    for(const s of r.stations){
      assert.equal(new URL(s.href).protocol,"https:");
      assert.ok(s.source && s.evidence && s.label);
    }
  }
});

test("the negative trial and the regulatory decision stay distinct",()=>{
  const [,select,pd]=routes;
  assert.equal(select.stations[1].href,"https://pubmed.ncbi.nlm.nih.gov/37952131/");
  assert.equal(new URL(select.stations[2].href).hostname,"www.fda.gov");
  assert.deepEqual(pd.stations.slice(1).map(s=>s.href.split("/")[3]),["28781108","39919773"]);
  assert.equal(pd.stations[2].label,"No confirmation");
});
