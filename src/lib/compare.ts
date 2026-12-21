import { categories, inCategory, type Category } from "./categories";
import { evidenceFloor } from "./evidence";
import { glances, type Glance } from "./glances";
import { peptides, type Peptide, type Regulatory } from "./peptides";
import { resolveGlance } from "./resolve-glance";
import { reviewOverdue, todayIso } from "./review";

// Compare ranks current claims only. Keep the complete monograph intact for
// citation numbering, including historical claims and publication notices.
function currentClaims(p: Peptide, notices?: Glance["notices"]) {
  const retracted = new Set<string>(
    (notices ?? []).filter(n => n.kind === "retraction").map(n => n.affected),
  );
  return p.claims.filter(c => c.kind !== "regulatory" && !c.supersededBy &&
    !(c.source && retracted.has(c.source.href)));
}

export function compareRank(p: Peptide, notices?: Glance["notices"]) {
  const claims = currentClaims(p, notices);
  const tiers = claims.map(c => c.tier);
  return {
    claims,
    floor: evidenceFloor(tiers),
    humanClaims: tiers.filter(tier => tier <= 2).length,
    regulatory: p.regulatory?.status ?? null,
  };
}

export function compareRow(p: Peptide, today = todayIso()) {
  const identity = { slug: p.slug, name: p.name, class: p.class };
  if (p.supersededBy) {
    return { ...identity, state: "superseded" as const, replacement: p.supersededBy };
  }
  const g = glances.find(record => record.slug === p.slug);
  if (!g) return { ...identity, state: "unavailable" as const };

  // data:validate enforces one record per slug. Resolve every dimension
  // strictly here too, even though only two appear on the comparison page.
  const { human, trial, notices, longTerm, reproduction, interactions } = resolveGlance(p, g);
  return {
    ...identity,
    state: "current" as const,
    ...compareRank(p, g.notices),
    human,
    trial,
    longTerm,
    reproduction,
    interactions,
    notices,
    reviewed: p.reviewed,
    overdue: reviewOverdue(p.reviewed, today),
  };
}

export type CompareRow = ReturnType<typeof compareRow>;
export type CompareGroup = { category: Category; rows: CompareRow[] };

const REG_RANK: Record<Regulatory["status"], number> = {
  approved: 0,
  "approved-abroad": 1,
  withdrawn: 2,
  "research-only": 3,
};

export function compareSort(a: CompareRow, b: CompareRow): number {
  if (a.state !== "current" || b.state !== "current") {
    if (a.state === "current") return -1;
    if (b.state === "current") return 1;
    return a.name.localeCompare(b.name);
  }
  const ra = a.regulatory ? REG_RANK[a.regulatory] : 4;
  const rb = b.regulatory ? REG_RANK[b.regulatory] : 4;
  return (a.floor ?? 5) - (b.floor ?? 5) || ra - rb ||
    b.humanClaims - a.humanClaims || a.name.localeCompare(b.name);
}

export function compareGroups(): CompareGroup[] {
  const today = todayIso();
  const entries = peptides.map(p => ({ tags: p.tags, row: compareRow(p, today) }));
  return categories
    .map(category => ({
      category,
      rows: entries.filter(p => inCategory(p, category)).map(p => p.row).sort(compareSort),
    }))
    .filter(g => g.rows.length > 0);
}
