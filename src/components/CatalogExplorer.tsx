"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CopyView } from "./CopyView";
import { MAX_PICKS, selectionUrl } from "@/lib/selection";
import type { CatalogCard } from "@/lib/discovery";
import { TIERS, type Tier } from "@/lib/evidence";
import { categories } from "@/lib/categories";
import { catalogHref, filterCatalog, readFilters, type CatalogFilters } from "@/lib/catalog-filters";
import { PeptideCard } from "./PeptideCard";

function locationFilters() {
  const query = new URLSearchParams(window.location.search);
  return readFilters({
    q: query.getAll("q"), category: query.getAll("category"),
    tier: query.getAll("tier"), sort: query.getAll("sort"),
  });
}

export function CatalogExplorer({ peptides, initial, initialPicks = [] }: {
  initialPicks?: string[];
  peptides: CatalogCard[];
  initial: CatalogFilters;
}) {
  const [picks, setPicks] = useState(initialPicks);
  function toggle(slug: string) {
    setPicks(old => old.includes(slug)
      ? old.filter(id => id !== slug)
      : old.length < MAX_PICKS ? [...old, slug] : old);
  }

  const [filters, setFilters] = useState(initial);
  const deferred = useDeferredValue(filters);
  const results = useMemo(() => filterCatalog(peptides, deferred), [peptides, deferred]);
  const href = catalogHref(filters);

  useEffect(() => {
    const restore = () => setFilters(locationFilters());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function update(next: CatalogFilters, editingQuery = false) {
    setFilters(next);
    // Keep typed text out of history. A shared q stays until the reader edits it.
    const current = locationFilters();
    const url = catalogHref({ ...next, q: next.q === current.q ? current.q : "" });
    if (url === catalogHref(current)) return;
    if (editingQuery) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }
  }

  return (
    <div>
      <form className="catalog-controls" method="get" action="/peptides"
        aria-label="Filter peptides" onSubmit={event => event.preventDefault()}>
        <label>
          Filter catalog
          <input name="q" type="search" value={filters.q} autoComplete="off"
            placeholder="Name, brand, class or tag"
            onChange={e => update({ ...filters, q: e.target.value }, true)} />
        </label>
        <label>
          Topic
          <select name="category" value={filters.category}
            onChange={e => update({ ...filters, category: e.target.value })}>
            <option value="">All topics</option>
            {categories.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </label>
        <label>
          Best evidence
          <select name="tier" value={filters.tier}
            onChange={e => update({ ...filters, tier: Number(e.target.value) as Tier | 0 })}>
            <option value="0">All tiers</option>
            {([1, 2, 3, 4] as const).map(t => (
              <option key={t} value={t}>T{t} · {TIERS[t].short}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select name="sort" value={filters.sort}
            onChange={e => update({ ...filters, sort: e.target.value === "name" ? "name" : "evidence" })}>
            <option value="evidence">Evidence tier</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        <noscript><button type="submit">Apply filters</button></noscript>
      </form>

      <div className="catalog-results-bar">
        <p role="status">
          {results.length === peptides.length ? "All" : `${results.length} of`} {peptides.length} peptides
        </p>
        {href !== "/peptides" && (
          <button type="button" onClick={() => update(readFilters({}))}>Reset all</button>
        )}
        <CopyView key={href} href={href} includesQuery={Boolean(filters.q.trim())} />
      </div>

      {picks.length > 0 && (
        <aside className="pick-tray" aria-label="Comparison selection">
          <span role="status">{picks.length} of {MAX_PICKS} selected</span>
          <div>
            {picks.map(id => {
              const name = peptides.find(p => p.slug === id)!.name;
              return <button type="button" key={id} aria-label={`Remove ${name}`}
                onClick={() => toggle(id)}>{name} <span aria-hidden="true">×</span></button>;
            })}
          </div>
          {picks.length > 1 ? (
            <Link prefetch={false} href={selectionUrl("/compare", picks)}>Compare {picks.length} →</Link>
          ) : <span>Choose one more</span>}
        </aside>
      )}

      {results.length === 0 ? (
        <div className="catalog-empty">
          <h2>No matching peptides</h2>
          <p>Try a name or class such as GLP-1, or reset the filters to see the full catalog.</p>
        </div>
      ) : (
        <form action="/compare" method="get">
          <ul className="catalog-grid">
            {results.map(p => (
              <li key={p.slug}>
                <PeptideCard p={p} />
                <label className="pick-control">
                  <input type="checkbox" name="pick" value={p.slug} checked={picks.includes(p.slug)}
                    aria-disabled={picks.length >= MAX_PICKS && !picks.includes(p.slug)}
                    onChange={() => toggle(p.slug)} />
                  Compare<span className="sr-only"> {p.name}</span>
                </label>
              </li>
            ))}
          </ul>
          <noscript><button type="submit" className="my-4 rounded-full bg-gold px-5 py-3 text-plum">
            Compare 2–4 selected peptides
          </button></noscript>
        </form>
      )}
    </div>
  );
}
