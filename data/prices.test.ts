import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { outbound, perMg, priceGroups, sortOffers } from "./prices";
import { aminoCatalog, applyOverrides, importSnapshot, reader } from "./ingestion";
import { loadData } from "./catalog";
import { validate } from "./validate";
import feeds from "./feeds.json";

test("compare exact cents across vial sizes and round once at display", () => {
  const unit = (vial_mg: number, price_cents = 1001) => perMg({ price_cents, vial_mg });
  assert.equal(unit(2), "5.01");
  assert.equal(unit(10), "1.00");
  assert.equal(unit(20), "0.50");
  assert.equal(unit(0.2, 123), "6.15");
  assert.equal(unit(2, 201), "1.01");
  assert.throws(() => unit(0));
  assert.throws(() => unit(5, 12.3));
});

test("both sort orders keep unavailable rows last and distinguish rounded ties", () => {
  const rows = [1002, 1001, 500, 5000].map((price_cents, i) =>
    ({ id: String(i), in_stock: i < 2, vial_mg: 20, price_cents }));
  assert.deepEqual(sortOffers(rows).map(r => r.id), ["1", "0", "2", "3"]);
  assert.deepEqual(sortOffers(rows, true).map(r => r.id), ["0", "1", "3", "2"]);
  assert.equal(rows[0].id, "0");
});

test("rate limit, retry-after and cache preserve the real observation time", async () => {
  let clock = Date.UTC(2026, 0, 1);
  const attempts: number[] = [];
  const read = reader(await mkdtemp(join(tmpdir(), "quotes-")), async () => {
    attempts.push(clock);
    if (attempts.length === 1) return new Response("", { status: 429, headers: { "Retry-After": "6" } });
    return new Response("record");
  }, async (ms = 0) => { clock += ms; }, () => clock);
  const url = "https://example.invalid/catalog";
  const first = await read(url);
  assert.equal(attempts[1] - attempts[0], 6000);
  await read(url + "/next");
  assert.equal(attempts[2] - attempts[1], 2500);
  clock = attempts[1] + 86_399_999;
  assert.deepEqual(await read(url), first);
  assert.equal(attempts.length, 3);
  clock++;
  assert.notEqual((await read(url)).checked, first.checked);
});

const now = Date.now();
const before = (days: number) => new Date(now - days * 86_400_000).toISOString();
const empty = { vendors: [], offers: [] };
function fixture(key: keyof typeof feeds) {
  return {
    vendor: { id: key, name: "Test fixture", slug: key, ships_from: "Test origin",
      payment_methods: [], affiliate: false, coa_policy: "required" },
    offers: [{ id: key + "-fixture", vendor_id: key, compound_id: "kpv", vial_mg: 10,
      currency: "USD", price_cents: 1001, in_stock: true, last_checked_at: before(2),
      url: "https://" + feeds[key].host + "/test-only", coa_url: "https://example.invalid/test-coa" }],
  };
}

test("starting-price catalogs cannot populate a vial row", () => {
  const url = fixture("amino-club").offers[0].url;
  assert.deepEqual(aminoCatalog("- Sample - From $1.00 USD: " + url), [url]);
  assert.throws(() => aminoCatalog("<title>Researcher verification</title>"));
  assert.throws(() => aminoCatalog("- Sample - From $1.00 USD: https://example.invalid/test"));
});

test("both approved adapters isolate vendors, reject partial feeds and enforce declared COA policy", () => {
  const first = importSnapshot(empty, "amino-club", fixture("amino-club"));
  const second = fixture("power-peptides");
  const both = importSnapshot(first, "power-peptides", second);
  assert.equal(both.offers.length, 2);
  assert.throws(() => importSnapshot(first, "unknown", second), /Unapproved/);
  assert.throws(() => importSnapshot(first, "amino-club", second), /mismatched/);
  assert.throws(() => importSnapshot(first, "power-peptides", { ...second, offers: [] }));
  const data = { ...loadData(), ...both };
  data.offers[1].coa_url = null;
  assert.throws(() => validate(data, now), /coa_url/);
  data.vendors[1].coa_policy = "none";
  assert.doesNotThrow(() => validate(data, now));
  second.offers[0].url = "https://example.invalid/other";
  assert.throws(() => importSnapshot(first, "power-peptides", second), /approved host/);
});

test("manual corrections survive refresh, keep the older check date and cannot create listings", () => {
  const key = "power-peptides";
  const input = fixture(key);
  const first = importSnapshot(empty, key, input);
  const changes = [{ id: first.offers[0].id, price_cents: 600, last_checked_at: before(12) }];
  input.offers[0].price_cents++;
  const second = importSnapshot(first, key, input);
  const [row] = applyOverrides(second.offers, changes);
  assert.equal(row.price_cents, 600);
  assert.equal(row.last_checked_at, before(12));
  assert.equal(second.offers[0].price_cents, 1002);
  assert.throws(() => applyOverrides([], changes));
  assert.throws(() => applyOverrides(first.offers, [{ ...changes[0], vendor_id: "other" }]));
});

test("currency groups, stale boundary and analytics match visible positions", () => {
  const data = { ...loadData(), ...importSnapshot(empty, "amino-club", fixture("amino-club")) };
  data.offers[0].last_checked_at = before(10);
  data.offers.push({ ...data.offers[0], id: "other", currency: "EUR", last_checked_at: before(11) });
  const groups = priceGroups(data, "kpv", false, now);
  assert.deepEqual(groups.map(g => g.currency), ["EUR", "USD"]);
  assert.deepEqual(groups.map(g => g.rows[0].stale), [true, false]);
  assert.deepEqual(outbound(groups[1].rows[0]), {
    vendor: "amino-club", compound: "kpv", position: 2, vial: 10, price_per_mg: 1, currency: "USD",
  });
});
