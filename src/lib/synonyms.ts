/**
 * Search synonyms: the words readers type for a goal or a body system, mapped
 * by hand to the entries that cover it. Nothing here is derived from tags or
 * copy, so a mapping only exists because an editor wrote it. A synonym routes
 * a reader to an entry; it says nothing about whether the entry's evidence
 * supports the goal (the entry does that, claim by claim).
 *
 * Every slug must exist in the catalog (src/lib/synonyms.test.ts). Keys are
 * lower-case and may be multi-word ("fat loss").
 *
 * Type-only imports, so this file stays small enough to ship to the client
 * (the catalog explorer filters with `cardMatches`).
 */
import type { CardData } from "./peptides";

const INCRETIN_AND_AMYLIN = [
  "semaglutide",
  "tirzepatide",
  "retatrutide",
  "liraglutide",
  "cagrilintide",
] as const;
const REPAIR = ["bpc-157", "tb-500", "thymosin-beta-4", "ghk-cu", "ll-37"] as const;
const MELANOCORTIN_PIGMENT = ["melanotan-ii", "afamelanotide"] as const;
const MELANOCORTIN_SEXUAL = ["bremelanotide", "melanotan-ii"] as const;

export const SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  // Weight and appetite → the incretin agonists and the amylin analog
  "fat loss": INCRETIN_AND_AMYLIN,
  "weight loss": INCRETIN_AND_AMYLIN,
  obesity: INCRETIN_AND_AMYLIN,
  appetite: INCRETIN_AND_AMYLIN,

  // Tissue repair
  "tissue repair": REPAIR,
  healing: REPAIR,
  wound: ["tb-500", "thymosin-beta-4", "ghk-cu", "ll-37"],
  tendon: ["bpc-157", "tb-500"],
  gut: ["bpc-157", "kpv"],

  // Pigmentation
  tanning: MELANOCORTIN_PIGMENT,
  tan: MELANOCORTIN_PIGMENT,
  pigment: MELANOCORTIN_PIGMENT,
  pigmentation: MELANOCORTIN_PIGMENT,

  // Sexual health
  libido: MELANOCORTIN_SEXUAL,
  sexual: MELANOCORTIN_SEXUAL,

  // Sleep (sleep apnea approvals and trials; GHRP-6 sleep-stage data)
  sleep: ["tirzepatide", "retatrutide", "ghrp-6"],
  apnea: ["tirzepatide", "retatrutide"],

  // Mind and mood
  anxiety: ["selank"],
  nootropic: ["semax", "selank", "dihexa"],
  memory: ["dihexa"],
  cognition: ["semax", "selank", "dihexa"],

  // Skin and hair
  skin: ["ghk-cu", "afamelanotide"],
  collagen: ["ghk-cu"],
  hair: ["ghk-cu"],

  // Immune
  immune: ["thymosin-alpha-1", "ll-37"],
  immunity: ["thymosin-alpha-1", "ll-37"],

  // Longevity
  longevity: ["mots-c", "epithalon"],
  "anti-aging": ["mots-c", "epithalon"],
  mitochondrial: ["mots-c"],
  mitochondria: ["mots-c"],
};

/**
 * Slugs a query reaches through synonyms. Multi-word keys match as a phrase
 * anywhere in the query; single-word keys match a whole query word.
 */
export function synonymSlugs(query: string): Set<string> {
  const q = query.toLowerCase().trim().replace(/\s+/g, " ");
  const words = new Set(q.split(" ").filter(Boolean));
  const out = new Set<string>();
  for (const [key, slugs] of Object.entries(SYNONYMS)) {
    const hit = key.includes(" ") ? ` ${q} `.includes(` ${key} `) : words.has(key);
    if (hit) for (const s of slugs) out.add(s);
  }
  return out;
}

/**
 * Query words consumed by a multi-word synonym ("fat loss" consumes "fat" and
 * "loss"), so the remaining words can still be required to match normally.
 */
export function synonymWords(query: string): Set<string> {
  const q = ` ${query.toLowerCase().trim().replace(/\s+/g, " ")} `;
  const used = new Set<string>();
  for (const key of Object.keys(SYNONYMS)) {
    if (q.includes(` ${key} `)) for (const w of key.split(" ")) used.add(w);
  }
  return used;
}

/** Edit distance, capped: returns max + 1 as soon as it is exceeded. */
export function levenshtein(a: string, b: string, max = 1): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Typo tolerance for names and titles only: a query word within one edit of
 * a whole name word ("tirzepatid", "semaglutdie" is two, so no). Short words
 * are excluded so "tan" does not match "tb".
 */
export function fuzzyNameHit(word: string, name: string): boolean {
  if (word.length < 5) return false;
  return name
    .toLowerCase()
    .split(/[\s\-–/(),.]+/)
    .some((t) => t.length >= 5 && levenshtein(word, t, 1) <= 1);
}

/**
 * The catalog explorer's filter. Every query word must appear in the card's
 * text. A synonym phrase that maps to this entry ("fat loss", "healing")
 * satisfies its own words, and a word within one edit of a name or brand
 * word ("tirzepatid") counts as a hit.
 */
export function cardMatches(
  p: Pick<CardData, "slug" | "name" | "aka" | "class" | "hook" | "tags">,
  q: string,
): boolean {
  if (!q.trim()) return true;
  const hay = [p.name, ...p.aka, p.class, p.hook, ...p.tags]
    .join(" ")
    .toLowerCase();
  const consumed = synonymSlugs(q).has(p.slug) ? synonymWords(q) : new Set<string>();
  const names = [p.name, ...p.aka];
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (word) =>
        hay.includes(word) ||
        consumed.has(word) ||
        names.some((n) => fuzzyNameHit(word, n)),
    );
}
