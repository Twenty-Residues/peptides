import { test } from "node:test";
import assert from "node:assert/strict";
import { peptides } from "../src/lib/peptides";
import { loadData, sourceId } from "./catalog";
import { checkSimilarity } from "./similarity";
import { validate, offerAge } from "./validate";
import records from "./records.json";

const now = Date.UTC(2026, 0, 22);
const day = 86400000;
const empty = Object.fromEntries(Object.keys(records).map(k => [k, []]));
const base = loadData(empty);
const compound_id = "fixture-a";
const source_id = "fixture-ref";
const fixture = {
  ...base,
  compounds: [...base.compounds, ...["a", "b"].map(key => ({
    id: "fixture-" + key, slug: "fixture-" + key, name: "Fixture " + key, aliases: [], class: "test",
  }))],
  sources: [...base.sources, { id: source_id, url: "https://example.invalid/record" }],
};

test("preserves editorial IDs, dates and citations without guessing metadata", () => {
  assert.deepEqual(base.compounds.map(c => c.id), peptides.map(p => p.slug));
  for (const p of peptides) {
    const row = base.compounds.find(c => c.id === p.slug)!;
    assert.equal(row.reviewed_at, p.reviewed);
    assert.deepEqual(row.aliases, p.aka ?? []);
    assert.equal(row.ruo_only, null);
    for (const claim of p.claims) {
      if (claim.source) assert.ok(base.sources.some(s => s.id === sourceId(claim.source!.href)));
    }
  }
  const enriched = { ...base.compounds[0], half_life: "fixture" };
  assert.equal(loadData({ ...empty, compounds: [enriched] }).compounds[0].half_life, "fixture");
  assert.throws(() => loadData({ ...empty, compounds: [{ ...enriched, name: "changed" }] }), /mismatch/);
});

test("rejects name, alias, route and key collisions", () => {
  for (const [change, error] of [
    [{ aliases: [" Fixture   B "] }, /alias/],
    [{ aliases: ["Alias", "ALIAS"] }, /alias/],
    [{ slug: "prices" }, /slug/],
    [{ id: compound_id }, /duplicate/],
  ] as const) {
    const third = { id: "third", slug: "third", name: "third", aliases: [], class: "test" };
    const c = { ...third, ...change };
    assert.throws(() => validate({ ...fixture, compounds: [...fixture.compounds, c] }), error);
  }
});

test("requires linked evidence, distinct bases and daily frequency", () => {
  const dose = { id: "test", compound_id, source_id, route: "fixture", dose_low: 1,
    dose_high: 1, unit: "test", basis: "per_kg", population: "fixture", confidence: "unverified" };
  const check = (patch: object) => validate({ ...fixture, dose_rows: [{ ...dose, ...patch }] });
  assert.deepEqual(check({}), []);
  assert.throws(() => check({ source_id: undefined }), /source_id/);
  assert.throws(() => check({ source_id: "missing" }), /reference/);
  assert.throws(() => check({ basis: "per_day" }), /frequency/);
  assert.throws(() => check({ basis: "per_day", frequency: " " }), /frequency/);
  assert.throws(() => check({ dose_high: 0.5 }), /range/);
});

const vendor = { id: "fixture", slug: "test-store", name: "Fixture", coa_policy: "required",
  ships_from: "test", payment_methods: [], affiliate: false };
const offer = { id: "test", compound_id, vendor_id: vendor.id, vial_mg: 1,
  price_cents: 1, currency: "USD", in_stock: false, url: "https://example.invalid/",
  coa_url: "https://example.invalid/report", last_checked_at: new Date(now).toISOString() };

test("staleness uses elapsed time, including unavailable offers", () => {
  const input = { ...fixture, vendors: [vendor], offers: [offer] };
  assert.equal(offerAge(offer, now + 10 * day).stale, false);
  assert.equal(validate(input, now + 10 * day + 1).length, 1);
  assert.equal(validate(input, now + 21 * day).length, 1);
  assert.throws(() => validate(input, now + 21 * day + 1), /expired/);
  assert.throws(() => validate(input, now - 1), /future/);
});

test("validates price, vendor, timestamp and COA policy", () => {
  const check = (patch: object, coa_policy = "required") =>
    validate({ ...fixture, vendors: [{ ...vendor, coa_policy }], offers: [{ ...offer, ...patch }] }, now);
  for (const price_cents of ["10", 1.2, -1, Infinity]) assert.throws(() => check({ price_cents }), /cents/);
  assert.throws(() => check({ vendor_id: "missing" }), /reference/);
  assert.throws(() => check({ last_checked_at: "2026-02-30T00:00:00Z" }), /timestamp/);
  assert.throws(() => check({ coa_url: null }), /coa_url/);
  assert.deepEqual(check({ coa_url: null }, "none"), []);
  assert.throws(() => check({ stale: false }), /unknown field/);
});

test("all nine fields required, reversed pairs rejected", () => {
  const fields = { mechanism_divergence: "a", dose_divergence: "b", overlap_score: 0,
    cost_delta_pct: 0, evidence_delta: "c", half_life_delta: "d", stacking_notes: "e",
    choose_a_if: "f", choose_b_if: "g" };
  const pair = { id: "test", slug: "fixture-a-vs-fixture-b", compound_a: compound_id,
    compound_b: "fixture-b", authored_by: "fixture", reviewed_at: "2026-01-01", differentiators: fields };
  const check = (patch: object) => validate({ ...fixture,
    comparisons: [...base.comparisons, { ...pair, differentiators: { ...fields, ...patch } }] });
  assert.deepEqual(check({}), []);
  for (const key of Object.keys(fields)) assert.throws(() => check({ [key]: undefined }), new RegExp(key));
  assert.throws(() => check({ overlap_score: 101 }), /overlap_score/);
  assert.throws(() => validate({ ...fixture, comparisons: [...base.comparisons, pair, { ...pair, id: "reverse",
    compound_a: pair.compound_b, compound_b: pair.compound_a, slug: "fixture-b-vs-fixture-a" }] }), /duplicate pair/);
});

test("token trigrams accept cosine 0.6 and reject higher similarity", () => {
  const check = (body: string) => checkSimilarity([{ slug: "a", body: "a b c d e f g" }, { slug: "b", body }]);
  check("A b c d e x y");
  assert.throws(() => check("a b c d e f x"), /similarity/);
  assert.throws(() => check("A b c d e f g!"), /similarity/);
  assert.throws(() => check(""), /empty/);
});

test("unknown jurisdiction still requires a record and real date", () => {
  const check = (patch: object) => validate({ ...fixture, jurisdictions: [{ id: "test", compound_id,
    region: "UK", status: "unknown", citation_url: "https://example.invalid/record",
    checked_at: "2026-01-01", ...patch }] });
  assert.deepEqual(check({}), []);
  assert.throws(() => check({ citation_url: null }), /citation_url/);
  assert.throws(() => check({ checked_at: "2026-13-01" }), /checked_at/);
});

test("every dose row says what it shows and doesn't show", async () => {
  const { default: records } = await import("./records.json", { with: { type: "json" } });
  for (const r of records.dose_rows as { id: string; shows?: string; not_shown?: string }[]) {
    assert.ok(r.shows && r.not_shown, r.id + " is missing a scope note");
    assert.ok((r.shows + " " + r.not_shown).split(/\s+/).length <= 30, r.id + " scope note is too long");
  }
});
