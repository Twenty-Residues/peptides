import { compareRow, type CompareRow } from "./compare";
import { molecularRecord } from "./molecular-records";
import { parseSequence } from "./sequence";
import { snapshot, type Peptide } from "./peptides";

// Server only. These trial lines need the population, formulation or comparator
// supplied by the adjacent human research line on the full card.
const usePopulation = new Set([
  "semaglutide", "cjc-1295", "selank", "semax", "bremelanotide",
  "melanotan-ii", "ghrp-6", "afamelanotide",
]);

function discoveryCard(p: Peptide, row: CompareRow, full: boolean) {
  const identity = { slug: p.slug, name: p.name, class: p.class };
  if (row.state !== "current") {
    return {
      ...identity, floor: null, regulatory: null, references: snapshot(p).references,
      lead: row.state === "superseded" ? row.replacement.note : "Evidence summary unavailable",
    };
  }
  const notices = row.notices.map(n => n.text).join(" ");
  const lead = notices || (full || usePopulation.has(p.slug) ? row.human.text : row.trial.text);
  return {
    ...identity, floor: row.floor, regulatory: row.regulatory,
    references: snapshot(p).references, lead,
    ...(full && { detail: row.trial.text }),
  };
}

export function compactCard(p: Peptide, row = compareRow(p)) {
  return discoveryCard(p, row, false);
}

// Use the same identity checks as the monograph. Never infer a length
// from prose, a fragment of a description, or a flattened cyclic sequence.
export function catalogMolecule(p: Peptide) {
  if (!p.sequence) return null;
  const record = molecularRecord(p.slug, p.sequence);
  const parsed = parseSequence(p.sequence.residues);
  const preview = parsed.kind !== "prose";
  const count = record?.residueCount ?? (preview ? parsed.residues.length : null);
  return count ? { form: record?.form, count, preview } : null;
}

export function catalogCard(p: Peptide) {
  return {
    ...discoveryCard(p, compareRow(p), true),
    molecule: catalogMolecule(p),
    // Preserve the original matching vocabulary independently of visible copy.
    hook: p.hook, aka: p.aka ?? [], tags: p.tags,
  };
}

export type DiscoveryCard = ReturnType<typeof discoveryCard>;
export type CatalogCard = ReturnType<typeof catalogCard>;
