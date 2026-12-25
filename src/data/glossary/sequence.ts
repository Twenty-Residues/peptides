import type { GlossaryRecord } from "../../../data/kinds";

export const sequence: GlossaryRecord = {
  slug: "sequence",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Sequence",
  aka: ["amino acid sequence"],
  definition: "The order of amino acids in a peptide, written from the N-terminus to the C-terminus.",
  body: [
    "Two peptides with the same amino acids in a different order are different molecules.",
    "Sequence is not the full identity. Added groups, D-amino acids and salt form are recorded separately.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: ["semaglutide", "retatrutide", "aod-9604", "bpc-157", "tb-500", "mots-c", "cagrilintide"],
  related: ["n-terminus", "c-terminus", "amino-acid"],
};
