import { peptides, type Source } from "@/lib/peptides";
import { monographReferences } from "@/lib/monograph-references";
import { complexRows } from "@/lib/structural-pharmacology";
import { receptorRows } from "@/lib/receptor-intelligence";
import { sortedNews } from "@/lib/news";
import { refs } from "@/lib/portrait-sources";
import { pageMetadata } from "@/lib/editorial";
import { publicationId } from "@/lib/publication-query";
import type { RecordEntry, MetadataFields, Context } from "@/lib/literature";
import bibliography from "@/lib/bibliography.json";
import { Finder } from "./Finder";

export const metadata = pageMetadata("Scientific literature explorer", "Search cited papers and trial records by identifier, then follow each record to its use on Peptides.info.", "/sources");

export default function Sources() {
  const records = new Map<string, RecordEntry>();
  const metadataById: Record<string, MetadataFields> = bibliography;
  const names = new Map(peptides.map(p => [p.slug, p.name]));
  function add(source: Source, name: string, path: string, context: Context, slugs: string[]) {
    const id = publicationId(source.href);
    if (!id) return;
    const row: RecordEntry = records.get(id) ?? {id, href:source.href, label:source.label, fields:metadataById[id], uses:[]};
    if (!row.uses.some(u=>u.path===path)) row.uses.push({
      name, path, context, compounds: slugs.map(slug => names.get(slug) ?? slug)
    });
    records.set(id,row);
  }
  for (const p of peptides) monographReferences(p).forEach((s,i)=>add(s,p.name+" ["+(i+1)+"]","/peptides/"+p.slug+"#ref-"+(i+1),"Monograph",[p.slug]));
  for (const c of complexRows()) add(c.citation,c.compound_name+" · "+c.pdb,"/structures#"+c.pdb.toLowerCase(),"Structure",[c.peptide]);
  for (const t of receptorRows()) for (const e of t.ligands)
    add(e.source_record,e.name+" · "+t.symbol,"/receptors/"+t.slug+"#"+e.peptide,"Receptor",[e.peptide]);
  refs.forEach((s,i)=>add(s,"191 amino acids · Growth hormone","/guides/recombinant-human-growth-hormone#source-"+(i+1),"Guide",["Growth hormone"]));
  for (const n of sortedNews()) for (const s of n.sources) add(s,n.title,"/news/"+n.slug+"#sources","News",n.compounds);
  return <main className="mx-auto max-w-3xl px-6 py-14">
    <p className="text-xs font-semibold uppercase tracking-widest text-plum-500">Research library</p>
    <h1 className="mt-3 font-serif text-4xl text-plum">Scientific literature explorer</h1>
    <p className="mt-4 leading-relaxed text-ink/85">Search cited PubMed, PMC, DOI and ClinicalTrials.gov records. Follow a citation to see where the record appears. Compounds describe the citing pages. A shared citation need not indicate a direct comparison. A trial registration alone does not establish a result.</p>
    <aside className="mt-5 border-l-4 border-gold bg-surface px-4 py-3 text-sm leading-relaxed">
      <p className="mb-3 border-b border-line pb-3"><a href="/the-peptide-century" className="font-serif text-xl text-plum underline underline-offset-4">The Peptide Century</a><br/>Travel from 1902 to 2026 through six connected essays.</p>
      <a href="/evidence-illusion" className="font-semibold text-plum-500 underline underline-offset-4">The Evidence Illusion</a>
      <span className="ml-2">Trace three semaglutide papers to their trials. See where counting papers goes wrong.</span>
      <p className="mt-2"><a href="/museum-of-failed-peptides" className="font-semibold text-plum-500 underline underline-offset-4">The Museum of Failed Peptides</a> · Follow five hormone therapies through changes in supply, safety, delivery and evidence.</p>
      <p className="mt-2"><a href="/evolution-of-peptide-hormones" className="font-semibold text-plum-500 underline underline-offset-4">The Evolution of Peptide Hormones</a> · Compare five advances across a century of hormone medicine.</p>
      <p className="mt-2"><a href="/the-hormones-we-forgot" className="font-semibold text-plum-500 underline underline-offset-4">The Hormones We Forgot</a> · Read four original paper titles alongside the hormone names used today.</p>
      <p className="mt-2"><a href="/the-molecules-that-changed-their-minds" className="font-semibold text-plum-500 underline underline-offset-4">The Molecules That Changed Their Minds</a> · Trace three medicines into new specialties.</p>
    </aside>
    <Finder records={[...records.values()].sort((a,b)=>b.uses.length-a.uses.length || a.id.localeCompare(b.id))}/>
  </main>;
}
