"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TIERS } from "@/lib/evidence";
import { STATUSES, filterRows, type RegStatus, type RegulatoryRow } from "@/lib/regulatory-status";

const LABEL = Object.fromEntries(STATUSES.map(s => [s.key, s.label])) as Record<RegStatus, string>;

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
    active
      ? "border-plum bg-plum text-surface"
      : "border-line bg-surface text-ink/75 hover:border-plum-500/40 hover:text-plum"
  }`;

const cell = "block pt-3 align-top min-[980px]:table-cell min-[980px]:px-4 min-[980px]:py-4";
const narrowLabel = "mb-1 block text-xs font-semibold text-muted min-[980px]:hidden";

/** Filters run in the browser. The full table is in the server-rendered HTML. */
export function RegulatoryTable({ rows }: { rows: RegulatoryRow[] }) {
  const [status, setStatus] = useState<RegStatus | "">("");
  const [query, setQuery] = useState("");
  const shown = useMemo(() => filterRows(rows, status, query), [rows, status, query]);
  const clear = () => { setStatus(""); setQuery(""); };

  return (
    <div>
      <label className="block max-w-md">
        <span className="text-sm font-semibold text-plum">Filter by name</span>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Name or alias"
          autoComplete="off"
          className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink shadow-sm placeholder:text-ink/45 focus:border-plum-500"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Regulatory status">
        <button type="button" onClick={() => setStatus("")} aria-pressed={!status} className={chip(!status)}>
          All ({rows.length})
        </button>
        {STATUSES.map(s => (
          <button key={s.key} type="button" onClick={() => setStatus(status === s.key ? "" : s.key)}
            aria-pressed={status === s.key} className={chip(status === s.key)}>
            {s.label} ({rows.filter(r => r.status === s.key).length})
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm text-muted">
        <span aria-live="polite">
          {shown.length === rows.length ? `All ${rows.length} peptides` : `${shown.length} of ${rows.length} peptides`}
        </span>
        {(status || query) && (
          <>
            {" · "}
            <button type="button" onClick={clear} className="font-medium text-plum-500 underline-offset-4 hover:underline">
              Clear filters
            </button>
          </>
        )}
      </p>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center text-ink/75">
          No entry matches. A missing peptide has not been reviewed here, which says nothing about its status.
        </p>
      ) : (
        <div className="mt-4 min-[980px]:overflow-hidden min-[980px]:rounded-2xl min-[980px]:border min-[980px]:border-line">
          {/* Explicit roles keep the table relationships when CSS stacks the cells. */}
          <table role="table" aria-label="Regulatory status of every peptide"
            className="block w-full table-fixed text-left text-sm leading-relaxed wrap-anywhere min-[980px]:table">
            <thead role="rowgroup" className="max-[980px]:sr-only">
              <tr role="row" className="bg-plum-050 text-[13px] text-plum">
                <th role="columnheader" scope="col" className="w-[20%] px-4 py-3">Peptide</th>
                <th role="columnheader" scope="col" className="w-[14%] px-4 py-3">Status</th>
                <th role="columnheader" scope="col" className="w-[36%] px-4 py-3">What the record says</th>
                <th role="columnheader" scope="col" className="w-[16%] px-4 py-3">Strongest research</th>
                <th role="columnheader" scope="col" className="w-[14%] px-4 py-3">Last reviewed</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="grid gap-4 min-[980px]:table-row-group">
              {shown.map(r => (
                <tr key={r.slug} role="row"
                  className="block rounded-2xl border border-line bg-surface p-5 min-[980px]:table-row min-[980px]:rounded-none min-[980px]:border-0 min-[980px]:border-t">
                  <th role="rowheader" scope="row" className="block align-top font-normal min-[980px]:table-cell min-[980px]:px-4 min-[980px]:py-4">
                    <Link href={`/peptides/${r.slug}`} className="font-serif text-base font-semibold text-plum underline-offset-4 hover:underline">
                      {r.name}
                    </Link>
                    {r.aka.length > 0 && <span className="block text-xs text-muted">{r.aka.slice(0, 3).join(", ")}</span>}
                  </th>
                  <td role="cell" className={cell}>
                    <span className={narrowLabel}>Status</span>
                    <span className="font-semibold text-plum">{LABEL[r.status]}</span>
                  </td>
                  <td role="cell" className={cell}>
                    <span className={narrowLabel}>What the record says</span>
                    {r.detail}
                    {r.source && (
                      <a href={r.source.href} target="_blank" rel="noopener noreferrer"
                        className="mt-1.5 block text-xs font-medium text-plum-500 underline underline-offset-4">
                        {r.source.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </td>
                  <td role="cell" className={cell}>
                    <span className={narrowLabel}>Strongest research</span>
                    {r.tier ? (
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${TIERS[r.tier].className}`}>
                        <span className="font-mono">T{r.tier}</span> {TIERS[r.tier].short}
                      </span>
                    ) : "Not graded"}
                  </td>
                  <td role="cell" className={cell}>
                    <span className={narrowLabel}>Last reviewed</span>
                    <time dateTime={r.reviewed}>
                      {new Date(r.reviewed).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
