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
const GLP1 = ["semaglutide", "tirzepatide", "retatrutide", "liraglutide"] as const;
const GH_AXIS = ["tesamorelin", "cjc-1295", "ipamorelin", "sermorelin", "ghrp-2", "ghrp-6", "hexarelin"] as const;
const MELANOCORTIN_PIGMENT = ["melanotan-ii", "afamelanotide"] as const;
const MELANOCORTIN_SEXUAL = ["bremelanotide", "melanotan-ii"] as const;

export const SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  // Weight and appetite → the incretin agonists and the amylin analog
  "fat loss": INCRETIN_AND_AMYLIN,
  "weight loss": INCRETIN_AND_AMYLIN,
  obesity: INCRETIN_AND_AMYLIN,
  appetite: INCRETIN_AND_AMYLIN,
  weight: INCRETIN_AND_AMYLIN,
  glp1: GLP1,
  "glp-1": GLP1,
  "glp 1": GLP1,
  diabetes: ["semaglutide", "tirzepatide", "liraglutide", "retatrutide"],
  "blood sugar": ["semaglutide", "tirzepatide", "liraglutide"],
  "fatty liver": ["semaglutide"],
  mash: ["semaglutide"],
  kidney: ["semaglutide", "ss-31"],
  "belly fat": ["tesamorelin"],
  "visceral fat": ["tesamorelin"],
  lipodystrophy: ["tesamorelin"],

  // Growth hormone release
  "growth hormone": GH_AXIS,
  hgh: [...GH_AXIS, "aod-9604"],
  "mod grf": ["cjc-1295"],
  "modified grf": ["cjc-1295"],

  // Heart, muscle and nerve
  heart: ["semaglutide", "liraglutide", "ss-31"],
  "heart failure": ["ss-31"],
  "barth syndrome": ["ss-31"],
  myopathy: ["ss-31"],
  stroke: ["semax"],
  alzheimer: ["dihexa"],
  "alzheimer's": ["dihexa"],
  alzheimers: ["dihexa"],

  // Tissue repair
  "tissue repair": REPAIR,
  healing: REPAIR,
  wound: ["tb-500", "thymosin-beta-4", "ghk-cu", "ll-37"],
  tendon: ["bpc-157", "tb-500"],
  gut: ["bpc-157", "kpv"],
  colitis: ["kpv"],
  joint: ["bpc-157"],
  knee: ["bpc-157", "retatrutide"],
  injury: ["bpc-157", "tb-500"],
  "leg ulcer": ["ll-37"],
  "dry eye": ["thymosin-beta-4"],

  // Pigmentation
  tanning: MELANOCORTIN_PIGMENT,
  tan: MELANOCORTIN_PIGMENT,
  pigment: MELANOCORTIN_PIGMENT,
  pigmentation: MELANOCORTIN_PIGMENT,

  // Sexual health
  libido: [...MELANOCORTIN_SEXUAL, "kisspeptin"],
  sexual: [...MELANOCORTIN_SEXUAL, "kisspeptin"],
  erectile: MELANOCORTIN_SEXUAL,
  "erectile dysfunction": MELANOCORTIN_SEXUAL,
  hsdd: ["bremelanotide"],
  fertility: ["kisspeptin"],
  ivf: ["kisspeptin"],

  // Sleep (sleep apnea approvals and trials; GHRP-6 sleep-stage data; DSIP insomnia studies)
  sleep: ["tirzepatide", "retatrutide", "ghrp-6", "dsip"],
  insomnia: ["dsip"],
  deltaran: ["dsip"],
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
  wrinkles: ["ghk-cu"],
  wrinkle: ["ghk-cu"],
  copper: ["ghk-cu"],
  epp: ["afamelanotide"],
  protoporphyria: ["afamelanotide"],

  // Immune
  immune: ["thymosin-alpha-1", "ll-37"],
  immunity: ["thymosin-alpha-1", "ll-37"],
  hepatitis: ["thymosin-alpha-1"],
  sepsis: ["thymosin-alpha-1"],

  // Longevity
  longevity: ["mots-c", "epithalon", "ss-31", "humanin"],
  "anti-aging": ["mots-c", "epithalon", "ss-31", "humanin"],
  telomere: ["epithalon"],
  telomeres: ["epithalon"],
  epithalamin: ["epithalon"],
  mitochondrial: ["mots-c", "ss-31", "humanin"],
  mitochondria: ["mots-c", "ss-31", "humanin"],
};

/**
 * Other spellings of one name, rewritten before matching: roman numerals,
 * Greek letters, missing hyphens, and misspellings too far off for the typo
 * check. Same molecule only. A related or different product is a synonym
 * above, never an entry here. Each target is a name or alias in the catalog.
 */
export const SPELLINGS: Readonly<Record<string, string>> = {
  mt1: "afamelanotide", "mt-1": "afamelanotide", "mt 1": "afamelanotide", "melanotan 1": "afamelanotide",
  mt2: "mt-ii", "mt-2": "mt-ii", "mt 2": "mt-ii", "mt ii": "mt-ii",
  "melanotan 2": "melanotan ii", "melanotan-2": "melanotan ii", "melanotan-ii": "melanotan ii", melanotan2: "melanotan ii",
  tb4: "timbetasin", "tb-4": "timbetasin", "tβ4": "timbetasin", "thymosin b4": "timbetasin",
  "thymosin β4": "timbetasin", "thymosin beta 4": "timbetasin",
  ta1: "thymosin alpha-1", "tα1": "thymosin alpha-1", "thymosin α1": "thymosin alpha-1", "thymosin alpha 1": "thymosin alpha-1",
  "ghk cu": "ghk-cu", "mots c": "mots-c", motsc: "mots-c", "cjc1295": "cjc-1295",
  "bcp 157": "bpc-157", "bcp-157": "bpc-157", bcp157: "bpc-157", "bpc 175": "bpc-157", "bpc-175": "bpc-157",
  manjaro: "mounjaro", munjaro: "mounjaro", mounjoro: "mounjaro",
  terzeptide: "tirzepatide", trizeptide: "tirzepatide", semiglutied: "semaglutide",
  retatrutride: "retatrutide", wagovy: "wegovy", wigovy: "wegovy",
};

/** Words that ask about a page, not for one: "what is bpc 157", "bpc-157 dosage". */
const QUALIFIERS = new Set(("a an and are does do for how in is it my of on the to what what's work works "
  + "benefit benefits dosage dosages dose doses dosing effect effects legal legality peptide peptides research "
  + "review reviews risk risks safe safety side studies study use uses").split(" "));

const spellings = Object.entries(SPELLINGS).sort(([a], [b]) => b.length - a.length);

/**
 * A query as the words to match. Typographic marks are folded, a catalog code
 * typed with a space gets its hyphen, and qualifiers go unless they are all
 * there is.
 */
export function queryWords(query: string): string[] {
  let q = ` ${query.normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'").replace(/[‐‑‒–—−]/g, "-").replace(/[?!,;"“”]/g, " ").trim().replace(/\s+/g, " ")} `;
  // One pass, longest first, so a rewritten name is never rewritten again.
  for (const [from, to] of spellings) q = q.replaceAll(` ${from} `, ` ${to.replaceAll(" ", "\u0000")} `);
  q = q.replace(/ (bpc|tb|pt|cjc|ghrp|ss|ll|aod|kp|kisspeptin) (?=\d+ )/g, (_, code) => ` ${code}-`).replaceAll("\u0000", " ");
  const words = q.trim().split(" ").filter(Boolean);
  const named = words.filter(w => !QUALIFIERS.has(w));
  return named.length ? named : words;
}

/** Aliases that are one plain name. "CagriSema (with semaglutide)" names a combination. */
export function plainNames(aka: readonly string[] = []): string[] {
  return aka.filter(name => /^[a-z0-9-]+$/i.test(name));
}

/** Only fold complete catalog codes. Never remove punctuation from arbitrary prose. */
export function codeKey(name: string): string | undefined {
  const match = /^([a-z]+)[‐‑‒–—−-]([a-z0-9]+)$/i.exec(name);
  return match ? (match[1] + match[2]).toLowerCase() : undefined;
}

export function matchesCode(word: string, name: string): boolean {
  const key = codeKey(name);
  return key !== undefined && key === (codeKey(word) ?? word);
}

const synonymEntries = Object.entries(SYNONYMS);

function matchingSynonyms(query: string, slug?: string) {
  const q = ` ${query.toLowerCase().trim().replace(/\s+/g, " ")} `;
  return synonymEntries.filter(([key, slugs]) =>
    (slug === undefined || slugs.includes(slug)) && q.includes(` ${key} `),
  );
}

/** All entries reached by any whole word or phrase in the query. */
export function synonymSlugs(query: string): Set<string> {
  return new Set(matchingSynonyms(query).flatMap(([, slugs]) => slugs));
}

/** Only phrases mapped to the candidate can satisfy words on its behalf. */
export function synonymWords(query: string, slug?: string): Set<string> {
  return new Set(matchingSynonyms(query, slug).flatMap(([key]) => key.split(" ")));
}

/**
 * Edit distance, capped: returns max + 1 as soon as it is exceeded. Two
 * swapped neighbors count as one edit, because that is one slip.
 */
export function editDistance(a: string, b: string, max = 1): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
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
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], before[j - 2] + 1);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    before = prev;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Typo tolerance for names and titles only: how many edits separate a query
 * word from the nearest whole name word. One is allowed from five letters,
 * two from eight ("semiglutid"). Null means no match. Short words are
 * excluded so "tan" does not match "tb".
 */
export function typoDistance(word: string, name: string): number | null {
  if (word.length < 5) return null;
  let best: number | null = null;
  for (const t of name.toLowerCase().split(/[\s\-–/(),.]+/)) {
    if (t.length < 5) continue;
    const max = Math.min(word.length, t.length) >= 8 ? 2 : 1;
    const d = editDistance(word, t, max);
    if (d <= max && (best === null || d < best)) best = d;
  }
  return best;
}

/**
 * The catalog explorer's filter. Every query word must appear in the card's
 * text. A synonym phrase that maps to this entry ("fat loss", "healing")
 * satisfies its own words. With `typos`, a near miss on a name or brand
 * ("tirzepatid") counts as a hit.
 */
export function cardMatches(
  p: Pick<CardData, "slug" | "name" | "aka" | "class" | "hook" | "tags">,
  q: string,
  typos = true,
): boolean {
  if (!q.trim()) return true;
  const hay = [p.name, ...p.aka, p.class, p.hook, ...p.tags]
    .join(" ")
    .toLowerCase();
  const words = queryWords(q);
  const consumed = synonymWords(words.join(" "), p.slug);
  const names = [p.name, ...p.aka];
  const near = [p.name, ...plainNames(p.aka)];
  return words
    .every(
      (word) =>
        hay.includes(word) ||
        consumed.has(word) ||
        names.some((n) => matchesCode(word, n)) ||
        (typos && near.some((n) => typoDistance(word, n) !== null)),
    );
}

/**
 * The cards a query finds. Typos are tried only when nothing matches as typed.
 * "Semaglutide vs tirzepatide" names two entries, so it finds both.
 */
export function searchCards<T extends Parameters<typeof cardMatches>[0]>(cards: readonly T[], q: string): T[] {
  const exact = cards.filter(p => cardMatches(p, q, false));
  if (exact.length) return exact;
  const near = cards.filter(p => cardMatches(p, q));
  if (near.length) return near;
  const parts = q.split(/\s+(?:vs\.?|versus|and|or|&|\+)\s+/i).filter(part => part.trim());
  if (parts.length < 2) return [];
  const found = parts.map(part => searchCards(cards, part));
  return found.every(list => list.length) ? cards.filter(p => found.some(list => list.includes(p))) : [];
}
