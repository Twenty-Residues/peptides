import type { GlossaryRecord } from "../../../data/kinds";

export const peptide: GlossaryRecord = {
  slug: "peptide",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Peptide",
  aka: [],
  definition: "A chain of amino acids joined by peptide bonds, usually shorter than a protein.",
  body: [
    "There is no fixed cutoff. IUPAC nomenclature puts proteins at more than about 50 residues and notes that authors differ.",
    "The word describes a structure. It says nothing about what a molecule does or whether it has been tested.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: ["aod-9604", "cjc-1295", "bpc-157", "tb-500", "ghk-cu", "kpv", "mots-c", "epithalon", "semax", "thymosin-alpha-1", "afamelanotide", "ll-37", "thymosin-beta-4", "humanin", "dsip", "kisspeptin"],
  related: [],
};
