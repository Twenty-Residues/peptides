// Exact whole-record lookup. Namespace-qualified queries never fall through
// to fuzzy text matching. Do not strip arbitrary punctuation from identifiers.
export function sourceIdentifier(href: string): string[] {
  const pmid = /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/.exec(href);
  if (pmid) return ["pmid:" + pmid[1]];
  const pmc = /^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(PMC\d+)\/?$/i.exec(href);
  return pmc ? ["pmcid:" + pmc[1].toLowerCase()] : [];
}

export function identifierQuery(query: string): { key: string; strict: boolean } {
  const q = query.normalize("NFKC").trim().toLowerCase().replace(/[‐‑‒–—−]/g, "-");
  const prefixed = /^(pdb|uniprot|pmid|pmcid|emdb|claim|receptor)(?:\s*:\s*|\s+)(.*)$/.exec(q);
  if (prefixed) {
    const [ , type, value ] = prefixed;
    const key = type === "claim" ? value.replace(/^#?claim-/, "") : type === "emdb" && /^\d+$/.test(value) ? "emd-" + value : value;
    return { key: type + ":" + key, strict: true };
  }
  const urls = [
    [/^https:\/\/(?:www\.)?rcsb\.org\/(?:structure|3d-view)\/([a-z0-9]{4})\/?$/, "pdb"],
    [/^https:\/\/(?:www\.)?uniprot\.org\/uniprotkb\/([a-z0-9]+)(?:\/entry)?\/?$/, "uniprot"],
    [/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/, "pmid"],
    [/^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(pmc\d+)\/?$/, "pmcid"],
    [/^https:\/\/(?:www\.)?ebi\.ac\.uk\/emdb\/(emd-\d+)\/?$/, "emdb"],
  ] as const;
  for (const [pattern, type] of urls) {
    const match = pattern.exec(q);
    if (match) return { key: type + ":" + match[1], strict: true };
  }
  // A complete local claim URL must match its own permalink, not only its
  // fragment (a different compound's path must not resolve to that claim).
  if (/^(?:https:\/\/peptides\.info)?\/peptides\/[a-z0-9-]+#claim-[a-z0-9-]+$/.test(q)) {
    return { key: "url:" + q.replace(/^https:\/\/peptides\.info/, ""), strict: true };
  }
  if (/^#?claim-[a-z0-9-]+$/.test(q)) return { key: "claim:" + q.replace(/^#?claim-/, ""), strict: true };
  return { key: q, strict: /^(?:\d{5,}|pmc\d+|emd-\d+|[a-z0-9-]+-c\d{3,}|[opq][0-9][a-z0-9]{3}[0-9])$/.test(q) };
}

export function matchesIdentifier(identifier: string, lookup: ReturnType<typeof identifierQuery>) {
  return identifier === lookup.key || (!lookup.key.includes(":") && identifier.slice(identifier.indexOf(":") + 1) === lookup.key);
}
