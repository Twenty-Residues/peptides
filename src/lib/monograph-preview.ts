import { compareRow } from "./compare";
import { REG_SHORT } from "./copy";
import { compactCard } from "./discovery";
import { glances } from "./glances";
import type { Peptide } from "./peptides";
import { peptideSubtitle } from "./search";

// In isolation these results need population, formulation or study design context.
// MOTS-c's observational cue belongs with the measurement, not the injection trial.
const useHuman = new Set(["tesamorelin", "mots-c", "liraglutide", "cagrilintide", "hexarelin"]);

export function monographPreview(p: Peptide) {
  const name = p.name;
  const g = glances.find(record => record.slug === p.slug);
  if (p.supersededBy || !g || g.reviewedWith !== p.reviewed) {
    const statement = p.supersededBy?.note ?? "Evidence summary unavailable";
    return {
      name, statement, cue: null, floor: null, status: null,
      alt: `${name}. ${statement}`,
    };
  }

  const row = compareRow(p);
  if (row.state !== "current") throw new Error(`Unresolved preview for ${p.slug}`);
  const statement = !row.notices.length && useHuman.has(p.slug)
    ? row.human.text
    : compactCard(p, row).lead;
  const cue = peptideSubtitle(g);
  const { floor, regulatory } = row;
  const status = regulatory ? REG_SHORT[regulatory] : null;
  const alt = [
    `${name}.`, `${cue}.`, statement,
    floor && `Strongest claim in the monograph is Tier ${floor}.`,
    status && `${status}.`,
  ].filter(Boolean).join(" ");
  return { name, statement, cue, floor, status, alt };
}
