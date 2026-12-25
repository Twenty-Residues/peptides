import { compare } from "./comparison";
import { reviewFields } from "../src/lib/review";
import { halfLives } from "./reviews";
import { sourceId } from "./sources";
import { peptides, type Peptide, type Source } from "../src/lib/peptides";
import { compareRank } from "../src/lib/compare";
import { comparisons } from "../src/lib/comparisons";
import type { Tier } from "../src/lib/evidence";
import { glances } from "../src/lib/glances";
import { checkEditorial, noticeSlug, parseEditorial, sharedUses, type Editorial } from "./kinds";
import * as drafts from "../src/data";
import records from "./records.json";
import { parseData, type Data } from "./schema";

function references(p: Peptide) {
  return [...p.claims, p.sequence, p.regulatory, ...(p.safety ?? []), ...(p.contraindications ?? [])]
    .map(r => r?.source).filter(s => typeof s === "object");
}

export { sourceId };

// Build a normalized view without maintaining a second copy of editorial fields.
function migrateSources(extra: Data["sources"]) {
  const refs = [...peptides.flatMap(references),
    ...comparisons.flatMap(c => c.sources)];
  const migrated = new Map<string, Source>();
  for (const ref of refs) migrated.set(ref.href, ref);
  const byUrl = new Map(extra.map(s => [s.url, s]));
  return [...extra, ...Array.from(migrated.keys()).flatMap(url => {
    const id = sourceId(url);
    const enriched = byUrl.get(url);
    if (enriched && enriched.id !== id) throw new Error(url + ": expected " + id);
    return enriched ? [] : [{
      id, url, kind: null, title: null, authors: null, journal: null,
      year: null, doi: null, retrieved_at: null,
    }];
  })];
}

export function loadData(input: unknown = records): Data {
  const extra = parseData(input, "records");
  const compounds = peptides.map(p => ({
    id: p.slug, slug: p.slug, name: p.name, aliases: p.aka ?? [], class: p.class,
    mechanism_summary: p.mechanism ?? null, regulatory_state: p.regulatory?.status ?? null,
    ...reviewFields(p),
    half_life: halfLives[p.slug]?.value ?? null, molecular_weight: null, cas: null, pubchem_id: null, ruo_only: null,
  }));
  // Allow enrichment without changing identity, byline or editorial facts.
  const supplements = new Map(extra.compounds.map(c => [c.id, c]));
  const known = new Set(compounds.map(c => c.id));
  const merged = compounds.map(c => {
    const row = supplements.get(c.id);
    if (!row) return c;
    for (const key of ["slug", "name", "class", "aliases", "mechanism_summary",
      "regulatory_state", "updated_at", "reviewed_at", "medically_reviewed_at", "reviewer"] as const) {
      if (JSON.stringify(row[key]) !== JSON.stringify(c[key]))
        throw new Error(c.id + ": editorial mismatch in " + key);
    }
    return row;
  });
  if (supplements.size !== extra.compounds.length) throw new Error("duplicate compound id");
  const data = parseData({
    ...extra,
    compounds: [...merged, ...extra.compounds.filter(c => !known.has(c.id))], sources: migrateSources(extra.sources),
  }, "data");
  data.comparisons.push(...comparisons.map(c => compare(data, c).record));
  return data;
}

/**
 * Glossary terms and the other editorial records. Kept apart from the
 * records.json tables, so neither the table set nor the public exports change.
 */
export function loadEditorial(input: unknown = drafts) {
  const data = checkEditorial(parseEditorial(input, "editorial"));
  return {
    ...data, stacks: data.stacks.map(gradeStack), register: noticeRegister(data.register),
    comparators: data.comparators.map(pairComparator),
  };
}

/**
 * A stack is graded by its weakest part: the numerically highest of its
 * members' current best tiers. One ungraded member leaves the stack ungraded.
 */
export function weakestTier(tiers: (Tier | null)[]): Tier | null {
  const graded = tiers.filter(t => t !== null);
  return graded.length && graded.length === tiers.length ? Math.max(...graded) as Tier : null;
}

function gradeStack(stack: Editorial["stacks"][number]) {
  const parts = stack.compounds.map(slug => {
    const p = peptides.find(p => p.slug === slug)!;
    const tier = p.supersededBy ? null : compareRank(p, glances.find(g => g.slug === slug)?.notices).floor;
    return { slug, name: p.name, tier };
  });
  return { ...stack, parts, tier: weakestTier(parts.map(p => p.tier)) };
}

/** The comparison a comparator exists for, with the peptide always first. */
function pairComparator(c: Editorial["comparators"][number]) {
  const p = peptides.find(p => p.slug === c.compounds[0])!;
  return {
    ...c, page: `${p.slug}-vs-${c.slug}`, title: `${p.name} vs ${c.name}`, shared: sharedUses(c),
    peptide: { slug: p.slug, name: p.name, tier: compareRank(p, glances.find(g => g.slug === p.slug)?.notices).floor },
  };
}

export type ComparatorView = ReturnType<typeof pairComparator>;

export type StackView = ReturnType<typeof gradeStack>;

export type RegisterEntry = Pick<Editorial["register"][number], "slug" | "status" | "kind" | "notices" | "text" | "compounds"> & {
  affected: { label: string | null; href: string };
  /** Which record owns the wording. */
  from: "monograph" | "register";
};

/** Every monograph publication notice, plus authored entries no monograph carries. */
export function noticeRegister(authored: Editorial["register"]): RegisterEntry[] {
  const entries = new Map<string, RegisterEntry>();
  for (const g of glances) {
    const refs = references(peptides.find(p => p.slug === g.slug)!);
    for (const n of g.notices ?? []) {
      const slug = noticeSlug(n.kind, n.affected);
      const shared = entries.get(slug);
      if (shared) {
        shared.compounds.push(g.slug);
        continue;
      }
      entries.set(slug, {
        slug, status: "published", kind: n.kind, text: n.text, compounds: [g.slug], from: "monograph",
        affected: { label: refs.find(s => s.href === n.affected)?.label
          ?? authored.find(r => r.affected.href === n.affected)?.affected.label ?? null, href: n.affected },
        notices: n.support.map(({ sourceId: id }) => {
          const ref = refs.find(s => sourceId(s.href) === id);
          if (!ref) throw new Error(`${g.slug}: unresolved notice ${id}`);
          return ref;
        }),
      });
    }
  }
  for (const { slug, status, kind, affected, notices, text, compounds } of authored) {
    if (entries.has(slug)) throw new Error(`register/${slug}: already recorded by a monograph`);
    entries.set(slug, { slug, status, kind, affected, notices, text, compounds, from: "register" });
  }
  return [...entries.values()];
}

export function body(p: Peptide) {
  return [p.hook, p.summary, p.mechanism, p.sequence?.note, p.regulatory?.detail,
    ...p.claims.map(c => c.text), ...(p.safety ?? []).map(s => s.text),
    ...(p.faqs ?? []).flatMap(f => [f.q, f.a]), ...(p.openQuestions ?? [])].join(" ");
}

export const editorialPairs = comparisons.map(c => ({
  slug: c.slug, ids: c.pair, intro: c.summary,
  body: [c.hook, c.summary, ...c.differences.flatMap(d => [d.aspect, d.a, d.b]),
    ...(c.faqs ?? []).flatMap(f => [f.q, f.a])].join(" "),
}));

export const monographs = peptides.map(p => ({ slug: p.slug, body: body(p) }));
