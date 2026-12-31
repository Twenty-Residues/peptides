export type Paper = { id: string; label: string; href: string; uses: { name: string; path: string }[] };

export function publicationId(url: string) {
  const rules = [
    ["PMID", /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/i],
    ["PMCID", /^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(PMC\d+)\/?$/i],
    ["DOI", /^https:\/\/doi\.org\/(10\.\d+\/\S+)$/i],
    ["Trial", /^https:\/\/clinicaltrials\.gov\/study\/(NCT\d+)$/i],
  ] as const;
  for (const [kind, pattern] of rules) {
    const value = pattern.exec(url)?.[1];
    if (value) return kind + " " + value.toUpperCase();
  }
}

export function matchesPaper(p: Paper, input: string) {
  const q = input.trim().toLowerCase();
  const id = publicationId(q);
  if (id) return p.id === id;
  const key = q.replace(/^(pmid|pmcid|doi|trial)\s*:?\s*/, (_, prefix: string) => prefix + " ");
  const name = p.id.toLowerCase();
  if (/^(pmid |pmcid |doi |trial |nct\d|pmc\d|10\.|\d+$)/.test(key))
    return name === key || name.split(" ")[1] === key;
  const text = [name,p.label,...p.uses.map(u=>u.name)].join(" ").toLowerCase();
  return q.split(/\s+/).every(word=>text.includes(word));
}
