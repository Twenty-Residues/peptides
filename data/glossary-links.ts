/** Which monographs use a glossary term. Derived from their copy, never judged by hand. */
import { peptides, type Peptide } from "../src/lib/peptides";
import type { GlossaryRecord } from "./kinds";

/** Wording that uses a term without naming it. These never appear on the page. */
const WORDING: Record<string, string[]> = {
  "albumin-binding": ["bind albumin", "binds albumin", "bind to albumin", "binds to albumin"],
  "clinical-trial-registry": ["ClinicalTrials.gov", "registry"],
  "compounding-pharmacy": ["compounded", "compounding"],
  contraindication: ["contraindicated"],
  "copper-complex": ["copper-binding", "copper-bound"],
  cyclization: ["cyclic"],
  "double-blind": ["double-blinded"],
  "randomized-controlled-trial": ["randomized", "randomised"],
  retraction: ["retracted"],
  telomerase: ["telomere"],
};

/** Copy a reader sees in the monograph body. */
export function monographText(p: Peptide): string[] {
  return [
    p.hook, p.summary, p.mechanism, p.sequence?.note, p.regulatory?.detail,
    ...p.claims.map(c => c.text), ...(p.safety ?? []).map(s => s.text),
    ...(p.contraindications ?? []).map(c => c.text),
    ...(p.faqs ?? []).flatMap(f => [f.q, f.a]), ...(p.openQuestions ?? []),
  ].filter((t): t is string => !!t);
}

/** Whole words, simple plurals, any hyphen or space. Acronyms keep their case. */
export function namePattern(name: string): RegExp {
  const acronym = !/[a-z]{2}/.test(name);
  const body = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s\\-–]?");
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?:e?s)?(?![\\p{L}\\p{N}])`, acronym ? "u" : "iu");
}

const copy = peptides.map(p => ({ slug: p.slug, text: monographText(p).join("\n") }));

export function monographsUsing(g: Pick<GlossaryRecord, "slug" | "term" | "aka">): string[] {
  const names = [g.term, ...g.aka, ...(WORDING[g.slug] ?? [])].map(namePattern);
  return copy.filter(({ text }) => names.some(re => re.test(text))).map(({ slug }) => slug);
}
