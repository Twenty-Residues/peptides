import { editorialPairs, monographs } from "./catalog";
import { parseData, type Data } from "./schema";
import { studyGroup } from "./studies";
import { checkSimilarity } from "./similarity";

import { overlap } from "./comparison";

const DAY = 86_400_000;

export function offerAge(offer: Data["offers"][number], now: number) {
  const age = now - Date.parse(offer.last_checked_at);
  if (age < 0 || age > 21 * DAY) throw new Error(offer.id + ": future or expired last_checked_at");
  return { ...offer, stale: age > 10 * DAY };
}

function unique(set: Set<string>, key: string, kind: string) {
  if (set.has(key)) throw new Error("duplicate " + kind + ": " + key);
  set.add(key);
}

function requireKey<T>(index: Map<string, T>, key: string, parent: string) {
  const row = index.get(key);
  if (!row) throw new Error(parent + ": unknown reference " + key);
  return row;
}

export function validate(input: unknown, now = Date.now()) {
  const data = parseData(input, "data");
  const warnings: string[] = [];
  for (const [name, rows] of Object.entries(data)) {
    const ids = new Set<string>();
    for (const row of rows) unique(ids, row.id, name + " id");
  }
  const compounds = new Map(data.compounds.map(c => [c.id, c]));
  const sources = new Map(data.sources.map(s => [s.id, s]));
  const vendors = new Map(data.vendors.map(v => [v.id, v]));
  const urls = new Set<string>();
  for (const s of data.sources) unique(urls, s.url, "source URL");

  const slugs = new Set(["peptides", "compare", "news", "data", "map", "about",
    "methodology", "privacy", "terms", "prices"]);
  const names = new Set<string>();
  const normalize = (s: string) => s.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
  for (const c of compounds.values()) {
    unique(slugs, c.slug, "slug");
    for (const key of new Set([normalize(c.name), c.slug])) unique(names, key, "name or alias");
    for (const alias of c.aliases) unique(names, normalize(alias), "alias");
  }
  for (const v of vendors.values()) unique(slugs, v.slug, "slug");
  for (const row of [...data.dose_rows, ...data.reconstitution, ...data.offers, ...data.jurisdictions])
    requireKey(compounds, row.compound_id, row.id);
  for (const row of [...data.dose_rows, ...data.reconstitution])
    requireKey(sources, row.source_id, row.id);
  for (const row of data.dose_rows) {
    const source = requireKey(sources, row.source_id, row.id);
    const group = studyGroup(source.kind);
    if (row.model && group !== "animal" && group !== "in_vitro") throw new Error(row.id + ": invalid model");
    const multi = row.confidence === "contested" || row.confidence === "corroborated";
    if (multi !== !!row.second_source_id) throw new Error(row.id + ": second_source_id mismatch");
    if (row.second_source_id) {
      const other = requireKey(sources, row.second_source_id, row.id);
      if (other.id === source.id || group !== studyGroup(other.kind))
        throw new Error(row.id + ": incompatible sources");
    }
    if (row.confidence !== "unverified") {
      if (!group || !row.study || !row.tier || !row.verified_at || Date.parse(row.verified_at) > now)
        throw new Error(row.id + ": incomplete study metadata");
      if ((group === "human") === (row.tier === 3)) throw new Error(row.id + ": tier mismatch");
      if ((row.basis === "concentration") !== (["%", "nM", "μM"].includes(row.unit) || row.unit.endsWith("/mL")))
        throw new Error(row.id + ": concentration basis mismatch");
    }
    if (row.basis === "per_day" && !row.frequency) throw new Error(row.id + ": missing frequency");
    if (row.dose_low > row.dose_high) throw new Error(row.id + ": inverted range");
  }
  for (const r of data.reconstitution) {
    if (sources.get(r.source_id)?.kind !== "label")
      throw new Error(r.id + ": expected formulation label");
  }
  for (const o of data.offers) {
    const vendor = requireKey(vendors, o.vendor_id, o.id);
    if (vendor.coa_policy !== "none" && !o.coa_url) throw new Error(o.id + ": missing coa_url");
    if (offerAge(o, now).stale) warnings.push(o.id + ": price may have changed (>10 days)");
  }
  const regions = new Set<string>();
  for (const j of data.jurisdictions) unique(regions, j.compound_id + "/" + j.region, "region");

  const pairs = new Set<string>();
  const pages = new Map<string, string>();
  const structuredSlugs = new Set<string>();
  for (const c of data.comparisons) unique(structuredSlugs, c.slug, "comparison slug");
  const intros = new Set<string>();
  for (const pair of editorialPairs) {
    const words = pair.intro.trim().split(/\s+/).length;
    if (words < 40 || words > 80) throw new Error(pair.slug + ": expected 40–80 words");
    unique(intros, normalize(pair.intro), "intro");
    if (pair.ids.join("-vs-") !== pair.slug) throw new Error(pair.slug + ": pair order mismatch");
    if (!structuredSlugs.has(pair.slug))
      throw new Error(pair.slug + ": missing structured differentiators");
    unique(slugs, pair.slug, "slug");
    for (const id of pair.ids) requireKey(compounds, id, pair.slug);
    unique(pairs, [...pair.ids].sort().join("/"), "pair");
    pages.set(pair.slug, pair.body);
  }
  for (const c of data.comparisons) {
    const ids = [c.compound_a, c.compound_b, c.compound_c, c.compound_d].filter(
      (id): id is string => id !== null);
    if ((c.compound_d && !c.compound_c) || new Set(ids).size !== ids.length)
      throw new Error(c.id + ": invalid comparison members");
    const expected = ids.map(id => requireKey(compounds, id, c.id).slug).join("-vs-");
    if (expected !== c.slug) throw new Error(c.id + ": expected slug " + expected);
    const legacy = editorialPairs.find(p => p.slug === c.slug);
    if (legacy) {
      const d = c.differentiators;
      if (overlap(ids).score !== d.overlap_score) throw new Error(c.id + ": overlap mismatch");
      if (d.choose_a_if === d.choose_b_if) throw new Error(c.id + ": identical research questions");
      for (const copy of [d.mechanism_divergence, d.stacking_notes, d.choose_a_if, d.choose_b_if]) {
        const sentences = copy.split(/[.!?](?:\s+|$)/).filter(Boolean);
        if (!/[0-9]|GABA|BDNF|TrkB/.test(copy) || sentences.length > 3)
          throw new Error(c.id + ": expected 1–3 specific sentences in " + copy);
      }
    } else {
      unique(slugs, c.slug, "slug");
      unique(pairs, [...ids].sort().join("/"), "pair");
    }
    pages.set(c.slug, [legacy?.body, ...Object.values(c.differentiators)].join(" "));
  }
  checkSimilarity(monographs);
  checkSimilarity([...pages].map(([slug, body]) => ({ slug, body })));
  return warnings;
}
