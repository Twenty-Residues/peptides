import type { SearchEntry, SearchKind } from "./searchScoring";

const kinds: readonly SearchKind[] = ["peptide", "comparison", "news", "page", "receptor", "observation", "structure", "evidence"];

/** Lossless positional transport for the Pages Router's inline page data.
 * Repeated object keys are omitted; ranking and result rendering still use
 * the same SearchEntry objects after decoding. */
export type PackedSearchEntry = [
  number, string, string, string, string,
  (string | null)?, (string | null)?, (string[] | null)?,
  (string[] | null)?, (string[][] | null)?, (string[] | null)?,
];

export function packSearchIndex(index: readonly SearchEntry[]): PackedSearchEntry[] {
  return index.map(e => {
    const row: PackedSearchEntry = [
      kinds.indexOf(e.kind), e.title, e.sub, e.href, e.keywords,
      e.meta ?? null, e.slug ?? null, e.names ?? null, e.aliasCodes ?? null, e.comparisonNames ?? null, e.identifiers ?? null,
    ];
    while (row.length > 5 && row.at(-1) === null) row.pop();
    return row;
  });
}

export function unpackSearchIndex(index: readonly PackedSearchEntry[]): SearchEntry[] {
  return index.map(([kind, title, sub, href, keywords, meta, slug, names, aliasCodes, comparisonNames, identifiers]) => ({
    kind: kinds[kind], title, sub, href, keywords,
    ...(meta == null ? {} : { meta }),
    ...(slug == null ? {} : { slug }),
    ...(names == null ? {} : { names }),
    ...(aliasCodes == null ? {} : { aliasCodes }),
    ...(comparisonNames == null ? {} : { comparisonNames }),
    ...(identifiers == null ? {} : { identifiers }),
  }));
}
