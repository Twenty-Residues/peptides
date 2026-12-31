import type { RecordEntry, Filters } from "./literature";
import { postings, publicationTypes } from "./timeline-sources";

export const tracks = ["Compound profiles","Receptors","Structures","Clinical trials"] as const;
type Track = typeof tracks[number];
export type Milestone = {
  record: RecordEntry;
  date: string;
  label: string;
  tracks: Track[];
  notice?: string;
};

function milestones(record: RecordEntry, compound: string): Milestone[] {
  const types = publicationTypes[record.id] ?? [];
  const uses = record.uses.filter(u=>!compound || u.compounds.includes(compound));
  const topics: Track[] = [];
  if (uses.some(u=>u.context==="Monograph" || u.context==="Guide")) topics.push("Compound profiles");
  // The de Vos structure is cited in the growth hormone guide outside the atlas.
  const ghComplex = record.id==="PMID 1549776";
  if (ghComplex || uses.some(u=>u.context==="Receptor" || u.context==="Structure")) topics.push("Receptors");
  if (ghComplex || uses.some(u=>u.context==="Structure")) topics.push("Structures");
  const trial = record.id.startsWith("Trial ");
  if (trial || types.some(t=>t.includes("Trial"))) topics.push("Clinical trials");
  if (trial) {
    return (postings[record.id] ?? []).flatMap((date,i)=>date ? [{
      record, tracks:topics, date, label:i===0 ? "Trial first posted" : "Results first posted",
    }] : []);
  }
  const date = record.fields?.year;
  if (!date || !/^\d{4}$/.test(date)) return [];
  const notice = types.find(t=>/retract|concern/i.test(t));
  const label = types.find(t=>t.startsWith("Clinical Trial, Phase")) ??
    types.find(t=>t.includes("Trial")) ?? "Publication";
  return [{record, tracks:topics, date, label, notice}];
}

export function timeline(records: RecordEntry[], filters: Filters) {
  const all = records.flatMap(r=>milestones(r,filters.compound));
  const dated = new Set(all.map(e=>e.record.id));
  const selected = all.filter(e=>!filters.track || e.tracks.some(t=>t===filters.track));
  const counts = new Map<string,number>();
  for (const e of selected) {
    const decade = e.date.slice(0,3)+"0s";
    counts.set(decade,(counts.get(decade) ?? 0)+1);
  }
  const decades = [...counts].sort(([a],[b])=>a.localeCompare(b));
  const direction = filters.order==="recent" ? -1 : 1;
  const events = selected.filter(e=>!filters.decade || e.date.slice(0,3)+"0s"===filters.decade)
    .sort((a,b)=>direction*a.date.localeCompare(b.date) || a.record.id.localeCompare(b.record.id));
  return {events, decades, undated:records.length-dated.size,
    records:[...new Set(events.map(e=>e.record))]};
}
