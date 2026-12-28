import type { SearchEntry } from "./searchScoring";

export const SCIENTIFIC_INDEX_URL = "/data/scientific-search.json";

export function decodeScientificIndex(value: unknown): SearchEntry[] {
  if (!value || typeof value !== "object" || !("schema" in value) || value.schema !== 1 ||
      !("entries" in value) || !Array.isArray(value.entries)) throw new Error("Unsupported scientific search index");
  const seen = new Set<string>();
  for (const e of value.entries) {
    if (!e || !["receptor", "observation", "structure", "evidence"].includes(e.kind) ||
        ![e.title, e.sub, e.keywords, e.href].every(s => typeof s === "string") ||
        (e.meta !== undefined && typeof e.meta !== "string") ||
        !/^\/(?:receptors\/[a-z0-9-]+(?:#[a-z0-9-]+)?|structures#[a-z0-9]+|peptides\/[a-z0-9-]+#claim-[a-z0-9-]+)$/.test(e.href) ||
        !Array.isArray(e.identifiers) || !e.identifiers.every((s: unknown) => typeof s === "string") ||
        seen.has(e.href)) throw new Error("Invalid scientific search record");
    seen.add(e.href);
  }
  return value.entries as SearchEntry[];
}

let cached: Promise<SearchEntry[]> | undefined;
// Only an index request, never a query request. Failed requests are retryable.
export function loadScientificIndex(): Promise<SearchEntry[]> {
  return cached ??= fetch(SCIENTIFIC_INDEX_URL)
    .then(r => {
      if (!r.ok) throw new Error("Scientific search unavailable");
      return r.json();
    })
    .then(decodeScientificIndex)
    .catch(error => { cached = undefined; throw error; });
}
