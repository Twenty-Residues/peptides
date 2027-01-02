import { peptides } from "./peptides";
import { site } from "./site";

/**
 * A faithful projection of the sequence fields already published in each
 * monograph. This registry does not infer missing sequences, normalize
 * noncanonical residues, or convert modified structures into plain strings.
 */
export function sequenceRows() {
  return peptides.map(peptide => ({
    slug: peptide.slug,
    name: peptide.name,
    representation: peptide.sequence?.residues ?? null,
    editorial_note: peptide.sequence?.note ?? null,
    source_label: peptide.sequence?.source?.label ?? null,
    source_url: peptide.sequence?.source?.href ?? null,
    record_status: peptide.sequence ? "represented-in-monograph" as const : "not-represented-in-monograph" as const,
    monograph_url: `${site.url}/peptides/${peptide.slug}`,
  }));
}

export function sequenceRegister() {
  const records = sequenceRows();
  return {
    schema: 1,
    dataset: "peptides.info/sequence-register",
    description: "A faithful export of sequence representations, editorial caveats and source links currently present in Peptides.info monographs.",
    interpretation: "A missing record means only that no sequence field is currently published in that monograph. It does not mean that the peptide has no known sequence.",
    counts: {
      catalog_entries: records.length,
      represented_in_monograph: records.filter(record => record.record_status === "represented-in-monograph").length,
      not_represented_in_monograph: records.filter(record => record.record_status === "not-represented-in-monograph").length,
      with_fixed_source: records.filter(record => record.source_url !== null).length,
    },
    records,
  };
}
