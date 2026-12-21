import type { Peptide, Source } from "./peptides";

/** First occurrence wins. Keep the list, inline citations and JSON-LD in sync. */
export function monographReferences(p: Peptide) {
  const refs = new Map<string, Source>();
  for (const row of [...p.claims, p.regulatory, ...(p.safety ?? []), p.sequence]) {
    const s = row?.source;
    if (s && !refs.has(s.href)) refs.set(s.href, s);
  }
  return [...refs.values()];
}
