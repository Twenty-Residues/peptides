import assert from "node:assert/strict";
import test from "node:test";
import { loadData } from "./catalog";
import { amount, checkCoverage, coverage, studies, studyGroup } from "./studies";
import { validate } from "./validate";

test("micrograms normalize without losing mass basis or concentration", () => {
  for (const unit of ["mcg", "µg", "μg", "microg"]) {
    assert.equal(amount({ dose_low: 1, dose_high: 2, unit, basis: "per_kg" }), "0.001–0.002 mg/kg");
  }
  assert.equal(amount({ dose_low: 1, dose_high: 1, unit: "mg", basis: "per_day" }), "1 mg/day");
  assert.equal(amount({ dose_low: 1, dose_high: 1, unit: "μM", basis: "concentration" }), "1 μM");
  assert.match(amount({ dose_low: 2, dose_high: 2, unit: "IU", basis: "single" }), /IU.*not verified/);
});

test("coverage is reviewed by study design and tied to fixed citations", () => {
  const data = loadData();
  checkCoverage(data);
  assert.equal(coverage("bpc-157").status, "limited");
  assert.equal(coverage("kpv").status, "none");
  assert.equal(coverage("semaglutide").status, "established");
  assert.equal(studyGroup("registry"), null);
  assert.equal(studyGroup("monograph"), null);
  assert.equal(studyGroup("meta_analysis"), "human");
  const { groups } = studies(data, "kpv");
  assert.ok(groups.animal.length && groups.in_vitro.length);
  assert.equal(groups.human.length, 0);
});

test("contested arms require two different eligible sources", () => {
  const data = loadData();
  const row = data.dose_rows.find(r => r.second_source_id)!;
  row.confidence = "contested";
  assert.doesNotThrow(() => validate(data));
  row.second_source_id = row.source_id;
  assert.throws(() => validate(data), /incompatible sources/);
  row.second_source_id = null;
  assert.throws(() => validate(data), /second_source_id/);
});

test("unverified amounts stay unpublished and tier cannot cross study populations", () => {
  const data = loadData();
  const row = data.dose_rows.find(r => r.tier === 3)!;
  row.tier = 1;
  assert.throws(() => validate(data), /tier mismatch/);
  row.confidence = "unverified";
  assert.ok(!Object.values(studies(data, row.compound_id).groups).flat().includes(row));
});

test("product-specific strength comes from the label and not a volume assumption", () => {
  const data = loadData();
  const { formulations } = studies(data, "tesamorelin");
  assert.equal(new Set(formulations.map(r => r.diluent)).size, 2);
  const wr = formulations.find(r => r.formulation === "Egrifta WR")!;
  assert.notEqual(wr.resulting_mg_per_ml, wr.vial_mg / wr.diluent_ml);
  wr.source_id = data.sources.find(s => s.kind === "animal")!.id;
  assert.throws(() => validate(data), /formulation label/);
});
