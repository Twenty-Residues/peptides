/**
 * The Standard — claim-level provenance tiering.
 *
 * Every factual claim in a monograph carries a tier describing how well the
 * claim is supported by independent, verifiable evidence. Tiers are ordinal:
 * a higher tier subsumes the confidence of those below it.
 */

export type Tier = 1 | 2 | 3 | 4;

type TierMeta = {
  label: string;
  short: string;
  blurb: string;
  /** One plain-English line for legends and tooltips. */
  plain: string;
  className: string;
};

export const TIERS: Record<Tier, TierMeta> = {
  1: {
    label: "Tier 1 — Regulatory / pivotal RCT",
    short: "Established",
    blurb:
      "Regulatory approval or a pivotal (Phase 3 / confirmatory) randomized controlled trial in humans. The strongest evidence there is.",
    plain: "Approved, or proven in a pivotal human trial.",
    className:
      "bg-good-bg text-good ring-good-ring/20",
  },
  2: {
    label: "Tier 2 — Clinical",
    short: "Clinical",
    blurb:
      "Human clinical data short of a pivotal trial: Phase 2 RCTs, cohorts, open-label studies, or well-powered pilots.",
    plain: "Tested in people, but not yet at pivotal scale.",
    className:
      "bg-info-bg text-info ring-info-ring/20",
  },
  3: {
    label: "Tier 3 — Preclinical",
    short: "Preclinical",
    blurb:
      "Animal models and in-vitro work. Mechanistically informative; not yet shown in people.",
    plain: "Shown in animals or cells, not yet in people.",
    className:
      "bg-caution-bg text-caution ring-caution-ring/20",
  },
  4: {
    label: "Tier 4 — Emerging",
    short: "Emerging",
    blurb:
      "Early signals, theory, or community observation without controlled evidence. The frontier.",
    plain: "Early signals and theory. The frontier.",
    className:
      "bg-quiet-bg text-quiet ring-quiet-ring/20",
  },
};

export function TierBadge({ tier }: { tier: Tier }) {
  const meta = TIERS[tier];
  return (
    <span
      title={meta.blurb}
      aria-label={`${meta.label}: ${meta.plain}`}
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.className}`}
    >
      <span aria-hidden className="font-mono">
        T{tier}
      </span>
      {meta.short}
    </span>
  );
}

/**
 * The "evidence floor" (internal name) of a set of claims is the strongest
 * tier at least one claim reaches (the numerically lowest tier present).
 * In reader-facing copy call it "best evidence" or "strongest tier" — the
 * word "floor" reads as a minimum, which is the opposite of what it is.
 */
export function evidenceFloor(tiers: Tier[]): Tier | null {
  if (tiers.length === 0) return null;
  return Math.min(...tiers) as Tier;
}
