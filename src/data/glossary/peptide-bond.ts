import type { GlossaryRecord } from "../../../data/kinds";

export const peptideBond: GlossaryRecord = {
  slug: "peptide-bond",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Peptide bond",
  aka: ["amide bond"],
  definition: "The amide bond that links one amino acid to the next.",
  body: [
    "It forms between the acid group of one amino acid and the amino group of another.",
    "Digestive enzymes cut these bonds. That is a major reason most peptide drugs are injected rather than swallowed.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
    { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" },
  ],
  compounds: [],
  related: ["amino-acid", "peptide"],
};
