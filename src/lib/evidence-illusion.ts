// A DOI identifies an item. A linked trial or correction is a separate
// relationship, curated from the published reports, never inferred from titles.
export type CitationKey = { id: string; fields?: { doi?: string; title: string } };
export type Match = { doi: string; ids: string[]; title: string };

export function doiMatches(records: CitationKey[]) {
  const items = new Map<string, Match>();
  for (const {id, fields} of records) {
    if (id.startsWith("Trial ")) continue;
    const doi = (fields?.doi || (id.startsWith("DOI ") ? id.slice(4) : "")).trim().toLowerCase();
    if (!/^10\.\d+\/\S+$/.test(doi)) continue;
    const item = items.get(doi) ?? {doi, ids: [], title: fields?.title || doi};
    if (!item.ids.includes(id)) item.ids.push(id);
    items.set(doi,item);
  }
  return [...items.values()].filter(item => item.ids.length > 1)
    .sort((a,b) => a.doi.localeCompare(b.doi));
}

export const reports = [
  {id:"PMID 33567185", label:"STEP 1", year:"2021", trials:["NCT03548935"]},
  {id:"PMID 35441470", label:"Extension", year:"2022", trials:["NCT03548935"]},
  {id:"PMID 41865758", label:"EVOKE pair", year:"2026", trials:["NCT04777396","NCT04777409"]},
];

export const registrations = [
  {id:"NCT03548935", label:"STEP 1", n:1961},
  {id:"NCT04777396", label:"EVOKE", n:1855},
  {id:"NCT04777409", label:"EVOKE+", n:1953},
];

export const tests = [
  {id:"PMCID PMC11780596", label:"Original estimate", date:"January 15, 2025", hr:0.99, low:0.77, high:1.27},
  {id:"PMCID PMC12123687", label:"Corrected estimate", date:"May 30, 2025", hr:0.97, low:0.76, high:1.24},
];

export function readingLinks(records: CitationKey[]) {
  const links: Record<string, {section:string; label:string}> = {};
  for (const {ids} of doiMatches(records)) {
    for (const id of ids) links[id] = {section:"identifiers", label:"Multiple identifiers share this DOI"};
  }
  for (const report of reports) links[report.id] = {
    section:"anatomy", label:report.trials.length===2 ? "One paper covers two trials" : "Two papers follow the STEP 1 cohort",
  };
  links[tests[0].id] = {section:"correction", label:"The BMJ corrected this report"};
  links[tests[1].id] = {section:"correction", label:"Correction notice for the TESTS trial"};
  return links;
}
