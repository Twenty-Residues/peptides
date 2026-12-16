import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRegions, selectRegion } from "./regions";
import { loadData } from "./catalog";

test("explicit region takes precedence over platform geography", () => {
  for (const region of ["UK", "US", "CA", "AU", "EU"])
    assert.equal(selectRegion(region, "DE"), region);
  assert.equal(selectRegion("constructor", "GB"), "UK");
  assert.equal(selectRegion(["UK", "US"], "ca"), "CA");
  assert.equal(selectRegion(undefined, "AU"), "AU");
  assert.equal(selectRegion(undefined, "IE"), "EU");
  assert.equal(selectRegion(undefined, "CY"), "EU");
  for (const code of ["NO", "CH", "ZZ", undefined, ["CA"]])
    assert.equal(selectRegion(undefined, code), "US");
});

test("regional coverage requires dated local citations and product scope", () => {
  const data = loadData();
  assert.equal(data.jurisdictions.length, data.compounds.length * 5);
  checkRegions(data);
  const row = data.jurisdictions.find(j => j.status === "prescription")!;
  const patch = (change: object) => checkRegions({ ...data, jurisdictions:
    data.jurisdictions.map(r => r === row ? { ...r, ...change } : r) });
  assert.throws(() => patch({ detail: null }), /product scope/);
  assert.throws(() => patch({ citation_url: "https://www.fda.gov.invalid/" }), /regulator/);
  assert.throws(() => patch({ checked_at: "2099-01-01" }), /future/);
  for (const region of ["UK", "US", "EU", "AU", "CA"]) {
    assert.throws(() => checkRegions({ ...data, jurisdictions:
      data.jurisdictions.filter(j => j.region !== region) }), /missing/);
  }
});
