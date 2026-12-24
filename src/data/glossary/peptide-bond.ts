import type { GlossaryRecord } from "../../../data/kinds";

export const peptideBond: GlossaryRecord = {
  slug: "peptide-bond",
  status: "draft",
  term: "Peptide bond",
  aka: ["amide bond"],
  definition: "The amide bond that links one amino acid to the next.",
  body: [
    "It forms between the acid group of one amino acid and the amino group of another.",
    "Digestive enzymes cut these bonds. That is the main reason most peptides do not survive being swallowed.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: [],
  related: ["amino-acid", "peptide"],
};
