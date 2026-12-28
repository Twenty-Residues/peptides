import { test } from "node:test";
import assert from "node:assert/strict";
import { claimFingerprint, claimRegistry, checkClaimRegistry, registeredClaims } from "./claim-registry";
import { peptides, type Claim } from "./peptides";

const first: Claim = { text: "Finding A", tier: 2, source: { label: "Record A", href: "https://example.org/a" } };
const second: Claim = { text: "Finding B", tier: 3 };
const group = { slug: "example", claims: [first, second] };
const baseline = (claim: Claim) => ({ recorded_on: "2026-12-27", content_sha256: claimFingerprint(claim), note: "Initial snapshot" });
const records = {
  "example-c001": [baseline(first)],
  "example-c002": [baseline(second)],
};

test("the complete catalog has one durable registration per authored claim", () => {
  checkClaimRegistry(peptides);
  const resolved = peptides.flatMap(p => registeredClaims(p));
  assert.equal(resolved.length, peptides.reduce((n, p) => n + p.claims.length, 0));
  assert.equal(new Set(resolved.map(r => r.id)).size, Object.keys(claimRegistry).length);
});

test("claim order and shared source do not define an ID", () => {
  const ordered = registeredClaims(group, records);
  const reordered = registeredClaims({ ...group, claims: [second, first] }, records);
  assert.deepEqual(reordered.map(r => r.id), ordered.map(r => r.id).reverse());
  const sameSource = { ...first, text: "Finding C" };
  const expanded = { ...records, "example-c003": [baseline(sameSource)] };
  assert.equal(registeredClaims({ ...group, claims: [sameSource, ...group.claims] }, expanded)[0].id, "example-c003");
});

test("clinical content drift requires an explicit revision; revised findings keep their IDs", () => {
  const edits: Claim[] = [
    { ...first, text: "Finding A, qualified" },
    { ...first, tier: 1 },
    { ...first, kind: "regulatory" },
    { ...first, source: { ...first.source!, label: "Record renamed" } },
    { ...first, source: { ...first.source!, href: "https://example.org/c" } },
    { ...first, supersededBy: { href: "https://example.org/d", note: "Later evidence" } },
  ];
  for (const edited of edits) {
    const revised = { ...group, claims: [edited, second] };
    assert.throws(() => registeredClaims(revised, records), /unregistered or changed claim/);
    const ledger = { ...records, "example-c001": [...records["example-c001"], {
      recorded_on: "2026-12-28", content_sha256: claimFingerprint(edited), note: "Updated finding",
    }] };
    const [row] = registeredClaims(revised, ledger);
    assert.equal(row.id, "example-c001");
    assert.equal(row.revisions.length, 2);
    assert.deepEqual(row.revisions[0], records["example-c001"][0]);
  }
});

test("claim registry rejects ambiguous, missing, malformed and orphaned records", () => {
  assert.throws(() => registeredClaims(group, { ...records, "example-c003": [baseline(first)] }), /ambiguous/);
  assert.throws(() => registeredClaims({ ...group, claims: [first] }, records), /orphaned/);
  assert.throws(() => registeredClaims({ ...group, claims: [first, first, second] }, records), /unregistered/);
  assert.throws(() => registeredClaims(group, { ...records, "example-c001": [] }), /Invalid claim registry/);
  assert.throws(() => checkClaimRegistry([group], { ...records, "other-c001": [baseline(first)] }), /Unused/);
  for (const bad of [
    { ...baseline(first), recorded_on: "2026-02-30" },
    { ...baseline(first), content_sha256: "broken" },
    { ...baseline(first), note: " " },
  ]) {
    assert.throws(() => registeredClaims(group, { ...records, "example-c001": [bad] }), /Invalid revision/);
  }
  assert.throws(() => registeredClaims(group, { ...records, "example-c001": [
    { ...baseline(second), recorded_on: "2026-12-28" }, baseline(first),
  ] }), /Invalid revision/);
  assert.throws(() => registeredClaims(group, { ...records, "example-c001": [baseline(first), baseline(first)] }), /Invalid revision/);
});
