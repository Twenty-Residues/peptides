import type { GlossaryRecord } from "../../../data/kinds";

export const dAminoAcid: GlossaryRecord = {
  slug: "d-amino-acid",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "D-amino acid",
  aka: [],
  definition: "The mirror image of the L-amino acid normally found in proteins.",
  body: [
    "Enzymes that cut ordinary peptides often fail on the mirror form, so chemists use D-amino acids to slow breakdown.",
    "A written sequence marks it with a D. Leaving the D out names a different molecule.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
    { label: "Wang et al., 2022 (therapeutic peptides review)", href: "https://pubmed.ncbi.nlm.nih.gov/35165272/" },
  ],
  compounds: ["ghrp-2", "ghrp-6"],
  related: ["amino-acid", "sequence"],
};
