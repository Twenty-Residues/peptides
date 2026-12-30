import Link from "next/link";
import { getPeptide } from "@/lib/peptides";
import { site } from "@/lib/site";
import { compareRow } from "@/lib/compare";
import { catalogMolecule } from "@/lib/discovery";
import { REG_SHORT, statusGloss } from "@/lib/copy";
import { TierBadge } from "@/lib/evidence";
import { selectionUrl } from "@/lib/selection";
import { CopyView } from "./CopyView";
import { Finding } from "./EvidenceFinding";
import { ResidueChain } from "./ResidueChain";

const fields = [
  "Molecular identity", "Strongest current evidence", "Human research",
  "Trial findings and limits", "Regulatory history", "Editorial review",
] as const;

function entry(slug: string) {
  const peptide = getPeptide(slug)!;
  return { row: compareRow(peptide), molecule: catalogMolecule(peptide), path: "/peptides/" + slug };
}

function Value({ item, field }: {
  item: ReturnType<typeof entry>;
  field: typeof fields[number];
}) {
  const { row, molecule, path } = item;
  if (row.state !== "current") {
    return row.state === "superseded"
      ? <a href={row.replacement.href}>{row.replacement.note}</a>
      : <>Summary unavailable</>;
  }
  switch (field) {
    case "Molecular identity":
      return <>
        <p>{row.class}</p>
        {molecule && <a href={path + "#molecular-identity"}>
          {molecule.form && molecule.form + " · "}{molecule.count} residues
        </a>}
      </>;
    case "Strongest current evidence":
      return row.floor ? <TierBadge tier={row.floor} /> : <>No current tier</>;
    case "Human research":
      return <Finding line={row.human} monograph={row} />;
    case "Trial findings and limits":
      return <>
        <Finding line={row.trial} monograph={row} />
        {row.notices.length > 0 && (
          <div className="mt-3 rounded-lg bg-caution-bg p-3 text-caution">
            <strong>Publication history</strong>
            {row.notices.map(n => <p key={n.text}><Finding line={n} monograph={row} /></p>)}
          </div>
        )}
      </>;
    case "Regulatory history":
      return row.regulatory ? <>
        <a href={path + "#regulatory"}>{REG_SHORT[row.regulatory]}</a>
        <p>{statusGloss(row.floor, row.regulatory)}</p>
      </> : <>History unverified</>;
    case "Editorial review":
      return <>
        <time dateTime={row.reviewed}>{row.reviewed}</time>
        {row.overdue && <strong className="block text-caution">Review overdue</strong>}
      </>;
  }
}

export function SelectedComparison({ ids }: { ids: string[] }) {
  const entries = ids.map(entry);
  return (
    <main className="selected-comparison">
      <p className="home-signature">{site.tagline}<ResidueChain className="home-chain" /></p>
      <h1>Compare {ids.length} peptides</h1>
      <p className="max-w-prose leading-relaxed">
        Studies can differ in population, endpoints and follow-up. A tier grades
        the evidence for a claim. Even a pivotal trial can find no benefit.{" "}
        <Link href="/methodology">How tiers work</Link>
      </p>
      <div className="catalog-results-bar">
        <Link href={selectionUrl("/peptides", ids)}>Edit selection</Link>
        <Link href="/compare">All groups</Link>
        <CopyView href={selectionUrl("/compare", ids)} includesQuery={false} />
      </div>
      <div className="comparison-sheet">
        {fields.map(field => (
          <section key={field}>
            <h2>{field}</h2>
            <dl style={{ gridTemplateColumns: `repeat(${entries.length}, minmax(0, 1fr))` }}>
              {entries.map(item => (
                <div key={item.row.slug}>
                  <dt><Link prefetch={false} href={item.path}>{item.row.name}</Link></dt>
                  <dd><Value item={item} field={field} /></dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Source numbers open the cited record in each profile. Open the full
        profile for safety, interactions and review details.
      </p>
    </main>
  );
}
