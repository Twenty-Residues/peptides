"use client";

import { useState, useEffect, useMemo } from "react";
import {
  compounds, contexts, empty, fragment, fromHash, includesRecord, serialize,
  type RecordEntry, type Format, type Filters,
} from "@/lib/literature";

import { readingLinks } from "@/lib/evidence-illusion";
import { timeline, tracks, type Milestone } from "@/lib/literature-timeline";

const control = "mt-2 block w-full min-w-0 rounded-md border border-line bg-white p-2 text-base text-ink focus:outline-plum-500";
const link = "text-plum-500 underline underline-offset-4";

function download(rows: RecordEntry[], format: Format) {
  const extension = {CSV:"csv", RIS:"ris", BibTeX:"bib"}[format];
  const url = URL.createObjectURL(new Blob([serialize(rows,format)], {
    type: format==="CSV" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8",
  }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "peptides-references."+extension;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export function Finder({ records }: { records: RecordEntry[] }) {
  const [filters,set] = useState(empty);
  const [share,setShare] = useState("");
  useEffect(()=>{
    function restore() {
      set(fromHash(location.hash));
      if (location.hash) window.scrollTo(0,0);
      setShare("");
    }
    const frame = requestAnimationFrame(restore);
    window.addEventListener("hashchange",restore);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange",restore);
    };
  },[]);
  function change(patch: Partial<Filters>) {
    if (location.hash) history.replaceState(history.state,"",location.pathname+location.search);
    set({...filters,record:"",decade:"",...patch});
    setShare("");
  }

  const links = useMemo(()=>readingLinks(records),[records]);
  const matching = records.filter(r=>includesRecord(r,filters));
  const historyView = filters.view==="timeline" && !filters.record;
  const series = historyView ? timeline(matching,filters) : null;
  const results = series?.records ?? matching;
  const rows: {record:RecordEntry; event?:Milestone}[] = series
    ? series.events.map(event=>({record:event.record,event}))
    : results.map(record=>({record}));
  const peak = Math.max(1,...(series?.decades.map(([,n])=>n) ?? []));
  const names = [...new Set(records.flatMap(compounds))].sort((a,b)=>a.localeCompare(b));
  const facets = [
    ["compound","Compound",names],
    ["kind","Identifier",["PMID","PMCID","DOI","Trial"]],
    ["context","Cited in",contexts],
  ] as const;
  return <>
    <div role="group" aria-label="Library view" className="mt-7 flex gap-2 text-sm">
      {["Literature","Scientific evidence timeline"].map((title,i)=>
        <button key={title} aria-pressed={historyView===(i===1)}
          className="rounded-md border border-line px-3 py-2 font-semibold text-plum aria-pressed:bg-plum aria-pressed:text-white"
          onClick={()=>change({view:i?"timeline":"",track:"",order:""})}>{title}</button>)}
    </div>
    <div className="mt-4 space-y-4 rounded-xl border border-line bg-surface p-5 text-sm">
      <label className="block font-semibold text-plum">Identifier, title, author or compound
        <input id="publication" type="search" value={filters.q} onChange={e=>change({q:e.target.value})}
          placeholder="Try PMID 1549776 or semaglutide" autoComplete="off" className={control+" font-normal"}/>
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        {facets.map(([key,label,choices])=><label key={key} className="min-w-0">{label}
          <select className={control} value={filters[key]} onChange={e=>change({[key]:e.target.value})}>
            <option value="">All</option>
            {choices.map(c=><option key={c}>{c}</option>)}
          </select>
        </label>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label><input type="checkbox" className="mr-2" checked={!!filters.shared} onChange={e=>change({shared:e.target.checked?"1":""})}/>Cited in multiple places</label>
        <button className={link} onClick={()=>change({...empty,view:historyView?"timeline":""})}>{filters.record?"Show all records":"Reset"}</button>
      </div>
    </div>
    {series && <section aria-label="Timeline controls" className="mt-6">
      <div className="grid grid-cols-2 gap-3 text-sm">
        <label>Research area
          <select className={control} value={filters.track} onChange={e=>change({track:e.target.value})}>
            <option value="">All areas</option>
            {tracks.map(t=><option key={t}>{t}</option>)}
          </select>
        </label>
        <label>Order
          <select className={control} value={filters.order} onChange={e=>change({order:e.target.value,decade:filters.decade})}>
            <option value="">Oldest first</option><option value="recent">Newest first</option>
          </select>
        </label>
      </div>
      <div className="mt-5 flex items-center justify-between text-sm">
        <strong>Events by decade</strong>
        <button className={link} onClick={()=>change({decade:""})}>All decades</button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {series.decades.map(([decade,count])=><button key={decade}
          aria-pressed={filters.decade===decade} onClick={()=>change({decade:filters.decade===decade?"":decade})}
          className="min-w-16 flex-1 rounded-md border border-line p-2 text-xs text-plum aria-pressed:border-plum aria-pressed:bg-surface">
          <span className="flex h-12 items-end justify-center" aria-hidden="true">
            <span className="w-5 rounded-t-sm bg-plum-500" style={{height:Math.max(4,48*count/peak)}}/>
          </span>
          <strong className="mt-1 block">{decade}</strong> {count}
        </button>)}
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">Papers use citation years. Order within a year is approximate. Trial dates show when ClinicalTrials.gov first posted a record or its results. One trial can appear twice and exports once.</p>
      <details className="mt-2 text-sm text-muted">
        <summary className="cursor-pointer">How research areas are assigned</summary>
        <p className="mt-2">Profiles include monographs and guides. Receptor and structure links follow the atlas and the 1992 growth hormone complex. Clinical trials include registrations and papers indexed as trials by Europe PMC. Areas overlap. Counts describe this collection, not the strength of evidence.</p>
      </details>
      {series.undated>0 && <p className="mt-2 text-sm">{series.undated} {series.undated===1?"record has":"records have"} no verified date. Open Literature to see all records.</p>}
    </section>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p role="status" className="text-muted">{series && series.events.length+(series.events.length===1?" event · ":" events · ")}{results.length} of {records.length} records</p>
      {results.length>0 && <div className="flex flex-wrap gap-3">
        <button className={link} onClick={()=>setShare(location.origin+location.pathname+fragment(filters))}>Share view</button>
        <span>Export</span>
        {(["BibTeX","RIS","CSV"] as const).map(f=><button className={link} key={f} onClick={()=>download(results,f)}>{f}</button>)}
      </div>}
    </div>
    {share && <label className="mt-3 block text-sm">Copy this link, including any search terms
      <input className={control} readOnly value={share} onFocus={e=>e.target.select()}/>
    </label>}
    <details className="mt-3 text-sm leading-relaxed text-muted">
      <summary className="cursor-pointer">About these records and exports</summary>
      <p className="mt-2">Each identifier has its own record. Two identifiers can refer to the same paper. Titles come from Europe PMC, Crossref or ClinicalTrials.gov. Exports include the current results and preserve available bylines in citation notes or the CSV byline column. Check the original before citing.</p>
    </details>
    {!results.length && <p className="mt-4">Check the identifier or reset the filters. Only records cited in this collection are searchable.</p>}
    <ol className="mt-4 divide-y divide-line border-t border-line">
      {rows.map(({record:r,event},index)=>{
        const related = compounds(r);
        const reading = links[r.id];
        const target = fragment({...empty,record:r.id});
        const year = event?.date.slice(0,4);
        const start = year && year!==rows[index-1]?.event?.date.slice(0,4);
        return <li id={event?undefined:decodeURIComponent(target.slice(1))} key={r.id+(event?.date ?? "")+(event?.label ?? "")}
          className={"break-words py-6"+(event?" relative border-l border-line pl-5":"")}>
          {event && <>
            <span aria-hidden="true" className="absolute -left-1.5 top-8 size-3 rounded-full bg-plum-500"/>
            {start && <p className="mb-3 font-serif text-3xl text-plum">{year}</p>}
            <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold text-plum">
              {(!start || event.date!==year) && <time dateTime={event.date}>{event.date}</time>}
              <span>{event.label}</span>
              {event.tracks.map(t=><span key={t} className="rounded bg-surface px-2">{t}</span>)}
            </div>
            {event.notice && <strong className="mb-2 block text-sm text-plum">{event.notice}</strong>}
          </>}
          <div className="flex flex-wrap justify-between gap-2 text-xs">
            <a href={r.href} className="font-mono text-plum-500 hover:underline">{r.id} ↗</a>
            <a href={target} className={link} aria-label={"Record link for "+r.id}>Record link</a>
          </div>
          <h2 className="mt-2 font-serif text-xl font-medium leading-snug text-plum">
            <a href={r.href} className="hover:underline">{r.fields?.title ?? r.label}</a>
          </h2>
          <p className="mt-2 text-sm text-muted">{[r.fields?.journal,!event && r.fields?.year,r.fields && r.label].filter(Boolean).join(" · ")}</p>
          {reading && <a href={"/evidence-illusion#"+reading.section}
            className="mt-2 inline-block border-l-2 border-gold pl-2 text-sm font-medium text-plum-500 hover:underline">
            {reading.label} →
          </a>}
          {related.length>1 && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span>Explore by compound</span>
            {related.map(name=><button key={name} className="rounded-md border border-line px-2 py-1 text-plum hover:underline"
              onClick={()=>{change({...empty,view:historyView?"timeline":"",compound:name});window.scrollTo(0,0)}}>{name}</button>)}
          </div>}
          {contexts.map(context=>{
            const uses = r.uses.filter(u=>u.context===context);
            return uses.length>0 && <div key={context} className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <span className="text-muted">{context}</span>
              {uses.map(u=><a className={link} key={u.path} href={u.path}>{u.name}</a>)}
            </div>;
          })}
        </li>;
      })}
    </ol>
  </>;
}
