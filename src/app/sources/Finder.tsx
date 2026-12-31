"use client";

import { useState } from "react";
import { matchesPaper, type Paper } from "@/lib/publication-query";

export function Finder({ records }: { records: Paper[] }) {
  const [query, setQuery] = useState("");
  const [shared, setShared] = useState(false);
  const results = records.filter(r => (!shared || r.uses.length > 1) && matchesPaper(r, query));
  return <>
    <div className="mt-8 rounded-xl border border-line bg-surface p-5">
      <label htmlFor="publication" className="block text-sm font-semibold text-plum">Identifier, source title or compound</label>
      <input id="publication" type="search" value={query} onChange={e=>setQuery(e.target.value)}
        placeholder="Try PMID 1549776 or semaglutide" autoComplete="off"
        className="my-3 w-full rounded-md border border-line bg-white px-3 py-3 text-base text-ink focus:outline-plum-500"/>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <label><input type="checkbox" className="mr-2" checked={shared} onChange={e=>setShared(e.target.checked)}/>Cited in multiple places</label>
        <button className="text-plum-500 underline underline-offset-4" onClick={()=>{setQuery("");setShared(false)}}>Reset</button>
      </div>
    </div>
    <p role="status" className="mt-7 text-sm text-muted">{results.length} of {records.length} records</p>
    {!results.length && <p className="mt-4">Check the full identifier or clear the filter. Only records cited in this collection are searchable.</p>}
    <ol className="mt-3 divide-y divide-line border-t border-line">
      {results.map(r=><li key={r.id} className="py-6">
        <a href={r.href} className="block break-words text-plum-500 hover:underline">
          <span className="font-mono text-xs">{r.id} ↗</span>
          <h2 className="mt-1 font-serif text-xl font-medium leading-snug text-plum">{r.label}</h2>
        </a>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <span className="text-muted">Cited in</span>
          {r.uses.map(u=><a className="text-plum-500 underline underline-offset-4" key={u.path} href={u.path}>{u.name}</a>)}
        </div>
      </li>)}
    </ol>
  </>;
}
