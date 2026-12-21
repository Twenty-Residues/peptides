import type { CompareGroup, CompareRow } from "../lib/compare";
import { TIERS } from "../lib/evidence";
import type { Regulatory } from "../lib/peptides";
import { Finding, Icon } from "./EvidenceFinding";

const historyLabels: Record<Regulatory["status"], string> = {
  approved: "FDA-approved",
  "approved-abroad": "Approved abroad",
  "research-only": "Research-only",
  withdrawn: "Withdrawn",
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

const headings = {
  human: "Human research",
  trial: "Trial findings and limits",
  region: "Regulatory history",
};

function Heading({ field }: { field: keyof typeof headings }) {
  return <span className="flex items-center gap-2 text-[13px] font-semibold text-plum">
    <Icon name={field} />{headings[field]}
  </span>;
}

const cell = "mt-4 block min-[980px]:table-cell min-[980px]:px-4 min-[980px]:py-5";
const link = "text-plum-500 underline underline-offset-4 hover:text-plum";

function EvidenceCells({ row }: { row: CompareRow }) {
  if (row.state !== "current") {
    return (
      <td role="cell" colSpan={3} className={cell}>
        {row.state === "superseded"
          ? <a className={link} href={row.replacement.href}>{row.replacement.note}</a>
          : "Evidence summary unavailable"}
      </td>
    );
  }

  const page = `/peptides/${row.slug}`;
  return <>
    {(["human", "trial"] as const).map(field => (
      <td role="cell" key={field} className={cell}>
        <div aria-hidden className="mb-1 min-[980px]:hidden"><Heading field={field} /></div>
        <Finding line={row[field]} monograph={row} />
        {field === "trial" && row.notices.length > 0 && (
          <div className="mt-3 rounded-lg bg-caution-bg px-3 py-2.5 text-[13px]">
            <strong className="mb-1 flex items-center gap-1.5 font-semibold text-caution">
              <Icon name="notice" /> Publication history
            </strong>
            {row.notices.map(n => <span key={n.text}><Finding line={n} monograph={row} />{" "}</span>)}
          </div>
        )}
      </td>
    ))}
    <td role="cell" className={cell}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[13px] min-[980px]:block min-[980px]:border-0 min-[980px]:pt-0">
        <div>
          <span aria-hidden className="block text-xs font-semibold text-plum min-[980px]:hidden">
            {headings.region}
          </span>
          {row.regulatory ? (
            <a className={`inline-block min-h-6 font-medium ${link}`} href={page + "#regulatory"}
              aria-label={`${row.name} regulatory history, ${historyLabels[row.regulatory]}`}>
              {historyLabels[row.regulatory]}
            </a>
          ) : "History unverified"}
        </div>
        <a href={page + "#glance"} aria-label={`View evidence for ${row.name}`}
          className="inline-flex min-h-8 items-center gap-1.5 font-semibold text-plum-500 underline-offset-4 hover:underline min-[980px]:mt-2">
          View evidence <span aria-hidden>→</span>
        </a>
        <div className="w-full text-xs leading-relaxed text-muted min-[980px]:mt-2">
          Editorial review{" "}
          <time className="min-[980px]:block" dateTime={row.reviewed}>
            {dateFormat.format(new Date(row.reviewed))}
          </time>
          {row.overdue && <strong className="block text-caution">Review overdue</strong>}
        </div>
      </div>
    </td>
  </>;
}

function Row({ row }: { row: CompareRow }) {
  const tier = row.state === "current" && row.floor;
  return (
    <tr role="row" className="block rounded-2xl border-line bg-surface p-4 align-top max-[980px]:border max-[980px]:shadow-sm min-[980px]:table-row min-[980px]:not-first:border-t">
      <th scope="row" role="rowheader" className="block font-normal min-[980px]:table-cell min-[980px]:py-5 min-[980px]:pr-4 min-[980px]:pl-5">
        <div className="flex flex-wrap items-start justify-between gap-2 min-[980px]:block">
          <div className="min-w-36 flex-1">
            <a href={`/peptides/${row.slug}`}
              className="font-serif text-xl leading-snug font-semibold tracking-tight text-plum underline-offset-4 hover:underline">
              {row.name}
            </a>
            <span className="mt-1 block text-xs leading-relaxed text-muted">{row.class}</span>
          </div>
          {tier && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted min-[356px]:max-[980px]:flex-col-reverse min-[356px]:max-[980px]:items-end min-[980px]:mt-3">
              Strongest claim
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium ring-1 ring-inset ${TIERS[tier].className}`}>
                <span className="font-mono">T{tier}</span> {TIERS[tier].short}
              </span>
            </div>
          )}
        </div>
      </th>
      <EvidenceCells row={row} />
    </tr>
  );
}

// Explicit table roles preserve the relationships when CSS stacks the cells.
export function CompareTable({ group }: { group: CompareGroup }) {
  return (
    <div className="mt-4 min-[980px]:overflow-hidden min-[980px]:rounded-2xl min-[980px]:border min-[980px]:border-line min-[980px]:shadow-sm">
      <table role="table" aria-label={group.category.label}
        className="block w-full table-fixed text-left text-sm leading-relaxed wrap-anywhere min-[980px]:table">
        <thead role="rowgroup" className="max-[980px]:sr-only">
          <tr role="row" className="bg-plum-050 text-[13px] text-plum">
            <th role="columnheader" scope="col" className="w-[24%] py-3 pl-5 font-semibold">Peptide</th>
            <th role="columnheader" scope="col" className="w-[28%] px-4 py-3"><Heading field="human" /></th>
            <th role="columnheader" scope="col" className="w-[30%] px-4 py-3"><Heading field="trial" /></th>
            <th role="columnheader" scope="col" className="px-4 py-3"><Heading field="region" /></th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="grid gap-4 min-[980px]:table-row-group">
          {group.rows.map(row => <Row key={row.slug} row={row} />)}
        </tbody>
      </table>
    </div>
  );
}
