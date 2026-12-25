import type { ReactNode } from "react";
import type { Contraindication, Source } from "@/lib/peptides";

const HEADING: Record<Contraindication["basis"], string> = {
  label: "The product label or instructions list these reasons not to use it:",
  "trial-exclusion": "A trial excluded people for reasons that include these. Exclusion does not prove harm:",
  "reported-harm": "Published reports describe these harms:",
  unresolved: "No record settles these questions:",
};

/** The heading, and the monograph's jump link to it. */
export function contraindicationsTitle(rows: readonly Contraindication[]): string {
  return rows.every(row => row.basis === "trial-exclusion") ? "Who trials excluded"
    : rows.every(row => row.basis === "unresolved") ? "Who should not take it: unknown"
    : "Who should not take it";
}

/** Rows that share a basis and a record appear under one heading and citation. */
export function Contraindications({ rows, cite }: {
  rows: readonly Contraindication[];
  cite: (source: Source) => ReactNode;
}) {
  const groups = new Map<string, Contraindication[]>();
  for (const row of rows) {
    const key = row.basis + " " + (row.basis === "unresolved" ? "" : row.source.href);
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return (
    <div id="contraindications" className="mb-6 max-w-prose scroll-mt-24 rounded-2xl border border-line bg-surface p-5">
      <h3 className="font-serif text-xl text-plum">
        {contraindicationsTitle(rows)}
      </h3>
      {[...groups].map(([key, [first, ...rest]]) => (
        <div key={key} className="mt-3">
          <p className="text-ink/85">{HEADING[first.basis]}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-ink/85">
            {[first, ...rest].map(row => <li key={row.text}>{row.text}</li>)}
          </ul>
          {first.basis !== "unresolved" && cite(first.source)}
        </div>
      ))}
    </div>
  );
}
