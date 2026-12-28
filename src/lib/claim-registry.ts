import { createHash } from "node:crypto";
import registry from "../../data/claim-registry.json";
import type { Claim, Peptide } from "./peptides";

export type ClaimRevision = {
  recorded_on: string;
  content_sha256: string;
  note: string;
};
export type ClaimRegistry = Readonly<Record<string, readonly ClaimRevision[]>>;
type ClaimGroup = Pick<Peptide, "slug" | "claims">;

export const claimRegistry: ClaimRegistry = registry.records;

/** Canonical v1 fingerprint of authored claim fields. Not a claim's identity. */
export function claimFingerprint(claim: Claim): string {
  const fields = [
    claim.text, claim.tier, claim.kind ?? "efficacy",
    claim.source ? [claim.source.label, claim.source.href] : null,
    claim.supersededBy ? [claim.supersededBy.href, claim.supersededBy.note] : null,
  ];
  return createHash("sha256").update(JSON.stringify(fields), "utf8").digest("hex");
}

function validDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

/**
 * Resolve by the latest registered fingerprint, not source, wording-derived
 * slug, or array index. Editors append a revision to the same ID when a
 * finding changes. An unmatched finding is a build error, not a fresh ID.
 */
export function registeredClaims(p: ClaimGroup, records: ClaimRegistry = claimRegistry) {
  const candidates = Object.entries(records).filter(([id]) => id.replace(/-c\d{3,}$/, "") === p.slug);
  const byHash = new Map<string, { id: string; revisions: readonly ClaimRevision[] }>();
  for (const [id, revisions] of candidates) {
    if (!/^[a-z0-9-]+-c\d{3,}$/.test(id) || revisions.length === 0) {
      throw new Error(`Invalid claim registry entry: ${id}`);
    }
    for (const [i, r] of revisions.entries()) {
      const previous = revisions[i - 1];
      if (!validDate(r.recorded_on) || !/^[0-9a-f]{64}$/.test(r.content_sha256) ||
          !r.note.trim() || (previous && (r.recorded_on < previous.recorded_on ||
          r.content_sha256 === previous.content_sha256))) {
        throw new Error(`Invalid revision ${i + 1} for ${id}`);
      }
    }
    const hash = revisions.at(-1)!.content_sha256;
    if (byHash.has(hash)) throw new Error(`${p.slug}: ambiguous claim fingerprint`);
    byHash.set(hash, { id, revisions });
  }
  const resolved = p.claims.map(claim => {
    const fingerprint = claimFingerprint(claim);
    const match = byHash.get(fingerprint);
    if (!match) {
      throw new Error(`${p.slug}: unregistered or changed claim (${fingerprint}); register a new ID or append a revision to the existing ID`);
    }
    byHash.delete(fingerprint);
    return { claim, ...match };
  });
  if (byHash.size) throw new Error(`${p.slug}: orphaned claim ID(s): ${[...byHash.values()].map(r => r.id).join(", ")}`);
  return resolved;
}

export function checkClaimRegistry(groups: readonly ClaimGroup[], records: ClaimRegistry = claimRegistry) {
  if (registry.schema_version !== 1) throw new Error("Unsupported claim registry schema");
  const used = new Set<string>();
  for (const p of groups) {
    for (const { id } of registeredClaims(p, records)) {
      if (used.has(id)) throw new Error(`Duplicate claim ID: ${id}`);
      used.add(id);
    }
  }
  const unused = Object.keys(records).filter(id => !used.has(id));
  if (unused.length) throw new Error(`Unused claim registry IDs: ${unused.join(", ")}`);
}
