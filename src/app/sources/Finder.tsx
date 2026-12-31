"use client";

import { useState, useEffect } from "react";
import {
  compounds, contexts, empty, fragment, fromHash, includesRecord, serialize,
  type RecordEntry, type Format, type Filters,
} from "@/lib/literature";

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
    set({...filters,record:"",...patch});
    setShare("");
  }

  const results = records.filter(r=>includesRecord(r,filters));
  const names = [...new Set(records.flatMap(compounds))].sort((a,b)=>a.localeCompare(b));
  const facets = [
    ["compound","Compound",names],
    ["kind","Identifier",["PMID","PMCID","DOI","Trial"]],
    ["context","Cited in",contexts],
  ] as const;
  return <>
    <div className="mt-8 space-y-4 rounded-xl border border-line bg-surface p-5 text-sm">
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
        <button className={link} onClick={()=>change(empty)}>{filters.record?"Show all records":"Reset"}</button>
      </div>
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p role="status" className="text-muted">{results.length} of {records.length} records</p>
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
      {results.map(r=>{
        const related = compounds(r);
        const target = fragment({...empty,record:r.id});
        return <li id={decodeURIComponent(target.slice(1))} key={r.id} className="break-words py-6">
          <div className="flex flex-wrap justify-between gap-2 text-xs">
            <a href={r.href} className="font-mono text-plum-500 hover:underline">{r.id} ↗</a>
            <a href={target} className={link} aria-label={"Record link for "+r.id}>Record link</a>
          </div>
          <h2 className="mt-2 font-serif text-xl font-medium leading-snug text-plum">
            <a href={r.href} className="hover:underline">{r.fields?.title ?? r.label}</a>
          </h2>
          <p className="mt-2 text-sm text-muted">{[r.fields?.journal,r.fields?.year,r.fields && r.label].filter(Boolean).join(" · ")}</p>
          {related.length>1 && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span>Explore by compound</span>
            {related.map(name=><button key={name} className="rounded-md border border-line px-2 py-1 text-plum hover:underline"
              onClick={()=>{change({...empty,compound:name});window.scrollTo(0,0)}}>{name}</button>)}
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
