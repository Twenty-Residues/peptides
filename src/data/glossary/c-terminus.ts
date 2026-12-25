import type { GlossaryRecord } from "../../../data/kinds";

export const cTerminus: GlossaryRecord = {
  slug: "c-terminus",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "C-terminus",
  aka: ["C-terminal"],
  definition: "The end of a peptide chain whose acid group is not joined to another amino acid.",
  body: [
    "It is the last residue in a written sequence.",
    "Many peptide hormones carry an amide here in place of the acid. Check which form a study used.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
    { label: "Merkler, 1994 (C-terminal amidated peptides)", href: "https://pubmed.ncbi.nlm.nih.gov/7764886/" },
  ],
  compounds: ["kpv", "bremelanotide", "melanotan-ii", "dihexa", "ss-31", "kisspeptin"],
  related: ["n-terminus", "residue"],
};
