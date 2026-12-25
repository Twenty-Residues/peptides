import type { Peptide, Source } from "./peptides";

/** First occurrence wins. Keep the list, inline citations and JSON-LD in sync. */
export function monographReferences(p: Peptide) {
  const refs = new Map<string, Source>();
  for (const row of [...p.claims, p.regulatory, ...(p.safety ?? []), p.sequence, ...(p.contraindications ?? [])]) {
    const s = row?.source;
    // An unresolved contraindication carries a citation marker, not a record.
    if (s && typeof s !== "string" && !refs.has(s.href)) refs.set(s.href, s);
  }
  return [...refs.values()];
}
