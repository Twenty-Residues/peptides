/**
 * Status labels and the table filter for the regulatory hub. This module ships
 * to the browser, so it must not import the catalog; `regulatory.ts` does that.
 */
import { REG_SHORT } from "./copy";
import type { Tier } from "./evidence";
import type { Regulatory, Source } from "./peptides";

export type RegStatus = Regulatory["status"];

/** One row of the table. Serialized to the browser, so keep it small. */
export type RegulatoryRow = {
  slug: string;
  name: string;
  aka: string[];
  status: RegStatus;
  detail: string;
  source: Source | null;
  /** Strongest current research claim. Independent of the status beside it. */
  tier: Tier | null;
  reviewed: string;
};

/** Display order and plain meaning of each status. US-centered, as the records are. */
export const STATUSES: readonly { key: RegStatus; label: string; meaning: string }[] = [
  {
    key: "approved",
    label: REG_SHORT.approved,
    meaning: "FDA has approved at least one product for at least one use. The approval covers that use alone.",
  },
  {
    key: "approved-abroad",
    label: REG_SHORT["approved-abroad"],
    meaning: "A regulator outside the US has approved it. FDA has not.",
  },
  {
    key: "research-only",
    label: REG_SHORT["research-only"],
    meaning: "The entry records no approval. Clinical trials may be under way.",
  },
  {
    key: "withdrawn",
    label: REG_SHORT.withdrawn,
    meaning: "An earlier approval no longer stands. The reason can be commercial and not a safety finding.",
  },
];

/** Status and name filter used by the table. An empty status means all. */
export function filterRows(
  rows: readonly RegulatoryRow[],
  status: RegStatus | "",
  query: string,
): RegulatoryRow[] {
  const q = query.trim().toLowerCase();
  return rows.filter(r => (!status || r.status === status) &&
    (!q || [r.name, ...r.aka].some(n => n.toLowerCase().includes(q))));
}
