import type { Regulatory } from "./peptides";
import type { Tier } from "./evidence";

/**
 * Reader-facing microcopy shared by cards, monographs and the therapy map.
 * Kept here so the wording is reviewed in one place.
 */

/** Short regulatory label. Describes a legal posture, not the evidence. */
export const REG_SHORT: Record<Regulatory["status"], string> = {
  approved: "FDA-approved",
  "approved-abroad": "Approved abroad",
  "research-only": "Research-only",
  withdrawn: "Withdrawn",
};

/**
 * One line for the cases where the evidence badge and the regulatory status
 * point different ways, so "Established · Research-only" reads as two facts
 * rather than a contradiction. Returns null when they agree.
 *
 * The badge grades the strongest claim cited on the page; the status is the
 * legal record. Neither implies the other.
 */
export function statusGloss(
  floor: Tier | null,
  status: Regulatory["status"] | null,
): string | null {
  if (!floor || !status) return null;
  const approvedSomewhere = status === "approved" || status === "approved-abroad";
  if (floor === 1 && !approvedSomewhere) {
    return status === "withdrawn"
      ? "Pivotal-trial evidence, but the approval no longer stands."
      : "Pivotal-trial evidence, but no approval.";
  }
  if (floor > 1 && status !== "research-only") {
    return `${REG_SHORT[status]}; the strongest evidence cited here is Tier ${floor}.`;
  }
  return null;
}

/** Stable pick from a list, keyed by slug, so a page's wording never shuffles. */
export function pick<T>(slug: string, options: readonly T[]): T {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return options[h % options.length];
}

/**
 * Lead-ins for the standard disclaimer. The disclaimer itself is verbatim
 * everywhere (see Disclaimer.tsx); only the sentence before it varies.
 */
export const DISCLAIMER_LEADS = [
  "Before the evidence, the ground rules.",
  "What this page is, and is not.",
  "Read the claims below with this in mind.",
  "The same terms apply to every entry.",
] as const;

/**
 * The corrections line. Each variant keeps the same three parts: an
 * invitation, the "Report a correction" link, and the pointer to the log.
 */
export const CORRECTION_LINES: readonly { before: string; after: string }[] = [
  { before: "Spot an error or a better source?", after: ". Every change is logged below." },
  { before: "A claim the record does not support?", after: ". We log every change below." },
  { before: "Does a tier or a citation here look wrong?", after: ", and we will log the fix below." },
  { before: "Found a newer record, or a misread one?", after: ". Past changes are logged below." },
];

/**
 * The open-questions device. "We don't answer these." stays verbatim; the
 * sentence after it varies.
 */
export const OPEN_QUESTION_CODAS = [
  "Take them to wherever you argue about peptides, and send us the strongest case from either side.",
  "Argue them wherever you like, then send us the best case for either side.",
  "The record cannot yet, and we will not guess. Send us the strongest argument either way.",
  "Settle them wherever you argue, and send us the strongest case from either camp.",
] as const;

/**
 * One line that sends a reader to who should not take a peptide. It says what
 * kind of record answers, because a trial exclusion is not proof of harm.
 */
export function exclusionLine(name: string, bases: readonly string[]): { line: string; label: string } {
  if (bases.includes("label"))
    return { line: `A product label or instructions list reasons not to use ${name}.`, label: "Who should not take it →" };
  if (bases.includes("trial-exclusion"))
    return { line: `Trials of ${name} or a related product kept some people out. That does not prove harm.`, label: "Who trials excluded →" };
  if (bases.includes("unresolved"))
    return { line: `We found no record that says who should not use ${name}. That gap does not mean it suits everyone.`, label: "Read the safety section →" };
  return { line: `We have not finished checking who should not use ${name}.`, label: "Read the safety section →" };
}

/** How much human dose data the dosage review found (data/studies.ts). */
export type DoseCoverage = "established" | "limited" | "none";

/**
 * The monograph's pointer to the dose records. It sits after the evidence,
 * never in the lead, and it says what is missing before it says where to
 * click: a link titled "dosage" on a compound with no human trial implies a
 * dose exists to be found.
 */
export function doseLink(status: DoseCoverage): { line: string | null; label: string; prominent: boolean } {
  if (status === "established") {
    return { line: null, label: "Doses and routes used in the cited studies →", prominent: true };
  }
  return {
    line:
      status === "limited"
        ? "Human dose evidence in this review is limited. Each record comes with a note on what it can and cannot show."
        : "No verified human dose data exist. Any reported amounts come from animal or cell studies.",
    label: "Study dose records →",
    prominent: false,
  };
}
