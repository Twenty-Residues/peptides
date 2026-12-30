import Link from "next/link";
import type { CatalogCard, DiscoveryCard } from "@/lib/discovery";
import { TierBadge } from "@/lib/evidence";
import { REG_SHORT, statusGloss } from "@/lib/copy";

export function PeptideCard({ p }: { p: DiscoveryCard | CatalogCard }) {
  const catalog = "molecule" in p;
  const molecule = catalog ? p.molecule : null;
  const gloss = statusGloss(p.floor, p.regulatory);
  return (
    <Link
      href={`/peptides/${p.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-px hover:border-plum-500/30 hover:shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {catalog ? (
          <h2>{p.name}</h2>
        ) : (
          <span className="font-serif text-lg font-semibold text-plum group-hover:text-plum-500">
            {p.name}
          </span>
        )}
        {p.floor && (catalog ? (
          <span className="catalog-grade">
            Evidence <TierBadge tier={p.floor} />
          </span>
        ) : <TierBadge tier={p.floor} />)}
      </div>
      <p className="mt-0.5 text-xs font-medium tracking-wide text-muted uppercase">
        {p.class}
      </p>
      <p className="mt-3 font-medium leading-snug text-ink">{p.lead}</p>
      {p.detail && (
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{p.detail}</p>
      )}
      <div className="mt-auto pt-4 text-xs text-muted">
        {molecule && (
          <p className={molecule.form || !molecule.preview ? "catalog-molecule" : "sr-only"}>
            {molecule.form}
            <span className={molecule.preview ? "sr-only" : undefined}>
              {molecule.form && " · "}{molecule.count} residues
            </span>
          </p>
        )}
        <p className={catalog ? "catalog-status" : undefined}>
          {p.regulatory && (
            <>
              <span className="font-medium text-ink/75">{catalog && "Status · "}{REG_SHORT[p.regulatory]}</span>
              {" · "}
            </>
          )}
          {p.references} {p.references === 1 ? "reference" : "references"}
        </p>
        {gloss && <p className="mt-1 leading-snug">{gloss}</p>}
      </div>
    </Link>
  );
}
