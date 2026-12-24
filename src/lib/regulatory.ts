import { compareRow } from "./compare";
import { peptides, type Peptide } from "./peptides";
import { STATUSES, type RegulatoryRow } from "./regulatory-status";

const order = STATUSES.map(s => s.key);

/** Every monograph with a regulatory record, grouped by status, then by name. */
export function regulatoryRows(entries: readonly Peptide[] = peptides): RegulatoryRow[] {
  return entries
    .flatMap(p => {
      // A superseded entry hands its status to the replacement monograph.
      if (!p.regulatory || p.supersededBy) return [];
      const row = compareRow(p);
      return [{
        slug: p.slug,
        name: p.name,
        aka: p.aka ?? [],
        status: p.regulatory.status,
        detail: p.regulatory.detail,
        source: p.regulatory.source ?? null,
        tier: row.state === "current" ? row.floor : null,
        reviewed: p.reviewed,
      }];
    })
    .sort((a, b) =>
      order.indexOf(a.status) - order.indexOf(b.status) || a.name.localeCompare(b.name, "en"));
}
