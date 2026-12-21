import { codeKey, fuzzyNameHit, matchesCode, synonymWords } from "./synonyms";

/**
 * One static index for the whole site. Built on the server at render time
 * and handed to the palette; small enough (a few dozen entries) to ship on
 * every page. No network, no tracking, no third-party search.
 */
export type SearchKind = "peptide" | "comparison" | "news" | "page";

export type SearchEntry = {
  kind: SearchKind;
  title: string;
  /** Second line in the result row. */
  sub: string;
  href: string;
  /** Small right-aligned fact (tier, category, date). */
  meta?: string;
  /** Lower-cased words the query is matched against. Not shown. */
  keywords: string;
  /** Catalog slug, for peptide entries: lets synonyms (src/lib/synonyms.ts) reach them. */
  slug?: string;
  /** Compact forms of standalone hyphenated aliases, e.g. PT-141. */
  aliasCodes?: string[];
  /** Lowercase names and aliases grouped by compound for head-to-head searches. */
  comparisonNames?: string[][];
};

export const KIND_LABEL: Record<SearchKind, string> = {
  peptide: "Peptides",
  comparison: "Head to head",
  news: "News",
  page: "Pages",
};

/**
 * Score a query against an entry. Every query word must match somewhere;
 * title hits outrank keyword hits, and prefix hits outrank substring hits.
 * Keywords match on word prefixes only, so "reta" finds retatrutide and not
 * sec-reta-gogue.
 *
 * Two fallbacks widen recall without outranking a real match:
 *   - a synonym ("fat loss", "healing", see src/lib/synonyms.ts) that maps to
 *     this entry's slug scores like a keyword hit (+2), once per entry;
 *   - a word within one edit of a title word ("tirzepatid") scores +1.
 *     Titles only, never keywords, so typos can't match prose.
 */
export function scoreEntry(e: SearchEntry, words: string[]): number {
  // Two names for the same compound do not identify a head-to-head page.
  if (e.comparisonNames) {
    const separator = words.findIndex(w => w === "vs" || w === "versus");
    if (separator > 0) {
      const left = words.slice(0, separator).join(" ");
      const right = words.slice(separator + 1).join(" ");
      const matches = (names: string[], term: string) =>
        names.some(name => name === term || matchesCode(term, name));
      if (e.comparisonNames.some(names => matches(names, left) && matches(names, right))) return 0;
    }
  }
  const title = e.title.toLowerCase();
  const consumed = e.slug === undefined ? undefined : synonymWords(words.join(" "), e.slug);
  let score = consumed?.size ? 2 : 0;
  for (const w of words) {
    if (title.startsWith(w) || matchesCode(w, title)) score += 6;
    else if (title.split(/[\s\-–]+/).some((t) => t.startsWith(w))) score += 4;
    else if (title.includes(w)) score += 3;
    else if (e.aliasCodes?.includes(codeKey(w) ?? w)) score += 2;
    else if (e.comparisonNames?.some(names => names.some(name => name.startsWith(w) || matchesCode(w, name)))) score += 2;
    else if (e.keywords.split(/[\s\-–/(),.]+/).some((k) => k.startsWith(w)))
      score += 2;
    else if (consumed?.has(w)) continue;
    else if (fuzzyNameHit(w, e.title)) score += 1;
    else return 0;
  }
  return score;
}
