import { identifierQuery, matchesIdentifier } from "./scientific-identifiers";
import { codeKey, matchesCode, queryWords, synonymWords, typoDistance } from "./synonyms";

/**
 * One static index for the whole site. Built on the server at render time
 * and handed to the palette; small enough (a few dozen entries) to ship on
 * every page. No network, no tracking, no third-party search.
 */
export type SearchKind = "peptide" | "comparison" | "news" | "page" | "receptor" | "observation" | "structure" | "evidence";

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
  /** Brand and other names, for typo matching only. */
  names?: string[];
  /** Compact forms of standalone hyphenated aliases, e.g. PT-141. */
  aliasCodes?: string[];
  /** Lowercase names and aliases grouped by compound for head-to-head searches. */
  comparisonNames?: string[][];
  /** Namespaced exact lookup keys for scientific records. */
  identifiers?: string[];
};

export const KIND_LABEL: Record<SearchKind, string> = {
  peptide: "Peptides",
  comparison: "Head to head",
  news: "News",
  page: "Pages",
  receptor: "Receptors",
  observation: "Receptor observations",
  structure: "Experimental structures",
  evidence: "Registered claims",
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
 *   - with `typos`, a near miss on a title or other name ("tirzepatid")
 *     scores +1, or +0.5 at two edits. Never keywords, so typos can't match
 *     prose.
 */
export function scoreEntry(e: SearchEntry, words: string[], typos = true): number {
  if (e.kind === "evidence") return 0;
  if (e.identifiers) typos = false;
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
    else if (w.length > 3 && title.includes(w)) score += 3;
    else if (e.aliasCodes?.includes(codeKey(w) ?? w)) score += 2;
    else if (e.comparisonNames?.some(names => names.some(name => name.startsWith(w) || matchesCode(w, name)))) score += 2;
    else if (e.keywords.split(/[\s\-–/(),.]+/).some((k) => k.startsWith(w)))
      score += 2;
    else if (consumed?.has(w)) continue;
    else {
      const near = typos ? [e.title, ...(e.names ?? []), ...(e.comparisonNames?.flat() ?? [])]
        .map(name => typoDistance(w, name)).filter(d => d !== null) : [];
      if (!near.length) return 0;
      score += Math.min(...near) <= 1 ? 1 : 0.5;
    }
  }
  return score;
}

const KINDS: SearchKind[] = ["peptide", "comparison", "news", "page", "receptor", "observation", "structure", "evidence"];

/**
 * Results grouped by kind. Peptides lead whenever one matches, because a
 * brand or a goal is nearly always a question about the peptide. The other
 * groups follow by best score. Typos are tried only when
 * nothing matches as typed, so a near miss never sits beside a real match.
 *
 * A page named exactly by the query always makes the list, and it leads when
 * the reader asks what something is: "what is a peptide" wants the definition.
 */
export function searchIndex(index: readonly SearchEntry[], query: string, limit = 12): [SearchKind, SearchEntry[]][] {
  const typed = query.toLowerCase().replace(/[?!.]/g, "").trim().replace(/\s+/g, " ");
  const term = typed.replace(/^(?:what(?:[’']s| is| are|s)|define) (?:an? |the )?/, "");
  const asks = term !== typed;
  const named = index.find(e => e.kind === "page" && [term, term.replace(/s$/, "")].includes(e.title.toLowerCase()));
  const lookup = identifierQuery(asks ? term : query);
  const identifiers = index.filter(e => e.identifiers?.some(id => matchesIdentifier(id, lookup)));
  if (identifiers.length || lookup.strict) {
    // Shared literature identifiers can legitimately retrieve several distinct
    // records, all exact matches. Never fill the list with fuzzy substitutes.
    const groups = new Map<SearchKind, SearchEntry[]>();
    // Keep a glossary definition discoverable when a receptor symbol/name is
    // also a glossary title. Explicit namespaces remain identifier-only.
    const results = !lookup.strict && named && identifiers.some(e => e.kind === "receptor")
      ? asks ? [named, ...identifiers] : [...identifiers, named]
      : identifiers;
    for (const e of results.slice(0, limit)) groups.set(e.kind, [...(groups.get(e.kind) ?? []), e]);
    return [...groups];
  }
  const words = queryWords(asks ? term : query);
  if (!words.length) return [];
  const rank = (typos: boolean) => index
    .map(e => ({ e, s: scoreEntry(e, words, typos) }))
    .filter(x => x.s > 0)
    .sort((a, b) => Number(b.e.kind === "peptide") - Number(a.e.kind === "peptide") || b.s - a.s || KINDS.indexOf(a.e.kind) - KINDS.indexOf(b.e.kind));
  const exact = rank(false);
  let ranked = (exact.length ? exact : rank(true)).slice(0, limit).map(x => x.e);
  if (named && asks) ranked = [named, ...ranked.filter(e => e !== named)].slice(0, limit);
  else if (named && !ranked.includes(named)) ranked = [...ranked.slice(0, limit - 1), named];
  const groups = new Map<SearchKind, SearchEntry[]>();
  for (const e of ranked) {
    groups.set(e.kind, [...(groups.get(e.kind) ?? []), e]);
  }
  return [...groups];
}
