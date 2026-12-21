import Link from "next/link";
import type { DiscoveryCard } from "@/lib/discovery";
import { TierBadge } from "@/lib/evidence";
import { REG_SHORT, statusGloss } from "@/lib/copy";

export function PeptideCard({ p }: { p: DiscoveryCard }) {
  const gloss = statusGloss(p.floor, p.regulatory);
  return (
    <Link
      href={`/peptides/${p.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-px hover:border-plum-500/30 hover:shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-serif text-lg font-semibold text-plum group-hover:text-plum-500">
          {p.name}
        </span>
        {p.floor && <TierBadge tier={p.floor} />}
      </div>
      <p className="mt-0.5 text-xs font-medium tracking-wide text-muted uppercase">
        {p.class}
      </p>
      <p className="mt-3 font-medium leading-snug text-ink">{p.lead}</p>
      {p.detail && (
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{p.detail}</p>
      )}
      <div className="mt-auto pt-4 text-xs text-muted">
        <p>
          {p.regulatory && (
            <>
              <span className="font-medium text-ink/75">{REG_SHORT[p.regulatory]}</span>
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
