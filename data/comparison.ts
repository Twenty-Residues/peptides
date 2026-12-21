import { requireSource } from "./sources";
import { perMg } from "./prices";
import { pairOf, type Comparison } from "../src/lib/comparisons";
import { snapshot } from "../src/lib/peptides";
import { editorial } from "../src/lib/site";
import { reviewFields } from "../src/lib/review";
import { halfLives, researchUses } from "./reviews";
import type { Data } from "./schema";
import { amount, studies } from "./studies";

const missing = "Not verified" as const;

function median(values: number[]) {
  values.sort((a, b) => a - b);
  const i = Math.floor(values.length / 2);
  return values.length % 2 ? values[i] : (values[i - 1] + values[i]) / 2;
}

export function matchedCosts(offers: Data["offers"], [a, b]: string[], now: number) {
  type Group = { currency: string; vial_mg: number; left: number[]; right: number[] };
  const groups = new Map<string, Group>();
  for (const o of offers) {
    const { compound_id, currency, vial_mg } = o;
    if (compound_id !== a && compound_id !== b) continue;
    const age = now - Date.parse(o.last_checked_at);
    if (!o.in_stock || !(age >= 0 && age <= 10 * 86400000)) continue;
    const key = currency + "/" + vial_mg;
    const group: Group = groups.get(key) ?? { currency, vial_mg, left: [], right: [] };
    (compound_id === a ? group.left : group.right).push(o.price_cents);
    groups.set(key, group);
  }
  return [...groups.values()].flatMap(({ currency, vial_mg, left, right }) => {
    if (!left.length || !right.length) return [];
    // Within a fixed size the divisor cancels in the percentage calculation.
    const x = median(left), y = median(right);
    if (!x) return [];
    // Even-sized groups can have a half-cent median. Scale both terms
    // before applying the matrix's exact decimal rounding.
    const display = (cents: number) => Number.isInteger(cents)
      ? perMg({ price_cents: cents, vial_mg })
      : perMg({ price_cents: cents * 2, vial_mg: vial_mg * 2 });
    return [{ currency, vial_mg, delta_pct: Number(((y - x) * 100 / x).toFixed(2)),
      a: display(x), b: display(y) }];
  });
}

export function overlap([a, b]: string[]) {
  const left = new Set(researchUses[a]);
  const right = new Set(researchUses[b]);
  const shared = [...left].filter(use => right.has(use));
  const total = new Set([...left, ...right]).size;
  if (shared.length < 2) throw new Error(a + "/" + b + ": fewer than two shared uses");
  return { shared, total, score: Math.round(100 * shared.length / total) };
}

export function compare(data: Data, c: Comparison, now: number) {
  const sides = pairOf(c).map(p => {
    const { slug, name } = p;
    const { groups, sources } = studies(data, slug);
    const doses = groups.human.map(r => ({
      study: r.study, text: [amount(r), r.route, r.frequency].filter(Boolean).join(" · "),
      url: sources.get(r.source_id)!.url, confidence: r.confidence,
    }));
    const life = halfLives[slug];
    const ref = life && requireSource(c.sources, life.key, slug);
    return { slug, name, ...snapshot(p), doses, life: ref ? { value: life.value, url: ref.href } : null,
      listed: data.offers.some(o => o.compound_id === slug) };
  });
  const { shared, total, score } = overlap(c.pair);
  const costs = matchedCosts(data.offers, c.pair, now);
  const delta = costs.map(({ currency, vial_mg, delta_pct }) => ({ currency, vial_mg, delta_pct }));
  const record: Data["comparisons"][number] = {
    id: c.slug, slug: c.slug, compound_a: c.pair[0], compound_b: c.pair[1],
    compound_c: null, compound_d: null, authored_by: editorial.writtenBy, ...reviewFields(c),
    differentiators: {
      mechanism_divergence: c.mechanism, stacking_notes: c.combination,
      choose_a_if: c.focusA, choose_b_if: c.focusB, overlap_score: score,
      dose_divergence: sides.every(s => s.doses.length) ? sides.map(s =>
        s.name + " — " + s.doses.map(d => d.study + " " + d.text).join(", ")).join(" vs ") : missing,
      half_life_delta: sides.every(s => s.life) ? sides.map(s => s.name + " " + s.life?.value).join(" vs ") : missing,
      evidence_delta: sides.map(s => s.name + " " + (s.floor ? "Tier " + s.floor : missing)).join(" vs "),
      cost_delta_pct: delta.length ? delta : missing,
    },
  };
  return { record, sides, shared, total, costs };
}
