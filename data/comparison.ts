import { requireSource } from "./sources";
import { pairOf, type Comparison } from "../src/lib/comparisons";
import { snapshot } from "../src/lib/peptides";
import { editorial } from "../src/lib/site";
import { reviewFields } from "../src/lib/review";
import { halfLives, researchUses } from "./reviews";
import type { Data } from "./schema";
import { amount, studies } from "./studies";

const missing = "Not verified" as const;

export function overlap([a, b]: string[]) {
  const left = new Set(researchUses[a]);
  const right = new Set(researchUses[b]);
  const shared = [...left].filter(use => right.has(use));
  const total = new Set([...left, ...right]).size;
  if (shared.length < 2) throw new Error(a + "/" + b + ": fewer than two shared uses");
  return { shared, total, score: Math.round(100 * shared.length / total) };
}

export function compare(data: Data, c: Comparison) {
  const sides = pairOf(c).map(p => {
    const { slug, name } = p;
    const { groups, sources } = studies(data, slug);
    const doses = groups.human.map(r => ({
      study: r.study, text: [amount(r), r.route, r.frequency].filter(Boolean).join(" · "),
      url: sources.get(r.source_id)!.url, confidence: r.confidence,
    }));
    const life = halfLives[slug];
    const ref = life && requireSource(c.sources, life.key, slug);
    return { slug, name, ...snapshot(p), doses, life: ref ? { value: life.value, url: ref.href } : null };
  });
  const { shared, total, score } = overlap(c.pair);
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
    },
  };
  return { record, sides, shared, total };
}
