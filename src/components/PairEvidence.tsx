import { renderToStaticMarkup } from "react-dom/server";
import { compareRow, type CompareRow } from "../lib/compare";
import { TIERS } from "../lib/evidence";
import { compactCard } from "../lib/discovery";
import type { Peptide } from "../lib/peptides";
import { Finding, Icon } from "./EvidenceFinding";

const topics = [
  ["human", "Human research"],
  ["trial", "Trial findings and limits"],
  ["longTerm", "Long-term safety"],
  ["reproduction", "Reproductive health"],
  ["interactions", "Drug interactions"],
  ["region", "Regulatory history"],
] as const;

type Row = Extract<CompareRow, { state: "current" }>;
const history = {
  approved: "FDA-approved",
  "approved-abroad": "Approved outside the US",
  "research-only": "Research-only",
  withdrawn: "Withdrawn",
};

function Cell({ row, topic }: { row: Row; topic: typeof topics[number][0] }) {
  return (
    <td role="cell" className="block min-w-0 px-4 py-3 align-top md:table-cell md:py-4">
      <span className="mb-1 block font-semibold text-plum md:hidden" aria-hidden>{row.name}</span>
      {topic === "region" ? (
        <a href={`/peptides/${row.slug}#regulatory`} className="font-medium text-plum-500 underline underline-offset-4">
          {row.regulatory ? history[row.regulatory] : "History unverified"}
        </a>
      ) : <Finding line={row[topic]} monograph={row} />}
      {topic === "trial" && row.notices.length > 0 && (
        <div className="mt-3 rounded-lg bg-caution-bg p-3">
          <strong className="mb-1 flex items-center gap-2 text-caution">
            <Icon name="notice" /> Publication history
          </strong>
          {row.notices.map(n => <p key={n.text}><Finding line={n} monograph={row} /></p>)}
        </div>
      )}
    </td>
  );
}

function PairEvidence({ rows }: { rows: Row[] }) {
  return (
    <section id="pair-evidence" aria-labelledby="pair-title" className="mt-8">
      <h2 id="pair-title" className="text-2xl font-medium">Evidence at a glance</h2>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted">
        Each column summarizes a separate monograph. The studies can differ in
        population, outcome and follow-up. Source numbers open that peptide’s references.
      </p>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
        <table role="table" aria-labelledby="pair-title" className="block w-full table-fixed text-left text-sm leading-relaxed md:table">
          <thead role="rowgroup" className="block md:table-header-group">
            <tr role="row" className="block divide-y divide-line md:table-row md:divide-y-0">
              <th role="columnheader" scope="col" className="w-44 px-4 text-plum max-md:sr-only">Research topic</th>
              {rows.map(r => (
                <th key={r.slug} scope="col" role="columnheader" className="block px-4 py-4 font-normal md:table-cell">
                  <a href={`/peptides/${r.slug}#glance`} className="font-serif text-lg font-semibold text-plum underline-offset-4 hover:underline">
                    {r.name} <span aria-hidden>→</span>
                  </a>
                  {r.floor && <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    Strongest claim
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ring-1 ring-inset ${TIERS[r.floor].className}`}>
                      <span className="font-mono">T{r.floor}</span> {TIERS[r.floor].short}
                    </span>
                  </div>}
                  <div className="mt-2 text-xs text-muted">
                    Editorial review <time dateTime={r.reviewed}>{r.reviewed}</time>
                    {r.overdue && <strong className="block text-caution">Review overdue</strong>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup" className="block md:table-row-group">
            {topics.map(([key, label]) => (
              <tr key={key} role="row" className="block border-t border-line md:table-row">
                <th scope="row" role="rowheader" className="block bg-plum-050 px-4 py-3 align-top font-semibold text-plum md:table-cell md:py-4">
                  <span className="flex items-start gap-2"><span className="mt-1"><Icon name={key} /></span>{label}</span>
                </th>
                {rows.map(row => <Cell key={row.slug} row={row} topic={key} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Pages Router boundary. Keep the resolver, support excerpts and rendering code on the server.
export function pairEvidence(pair: [Peptide, Peptide]) {
  const rows = pair.map(p => {
    const row = compareRow(p);
    if (row.state !== "current") throw new Error("Unavailable pair evidence for " + p.slug);
    return row;
  });
  const members = pair.map((p, i) => ({
    ...compactCard(p, rows[i]),
    claims: rows[i].claims,
  }));
  return { members, evidenceHtml: renderToStaticMarkup(<PairEvidence rows={rows} />) };
}
