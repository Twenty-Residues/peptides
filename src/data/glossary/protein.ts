import type { GlossaryRecord } from "../../../data/kinds";

export const protein: GlossaryRecord = {
  slug: "protein",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Protein",
  aka: [],
  definition: "A long chain of amino acids with a specific sequence, usually folded into a defined shape.",
  body: [
    "IUPAC nomenclature uses the word for specific chains of more than about 50 residues, and notes that authors differ.",
    "Length changes the questions to ask. Folding matters more, and identity is harder to confirm than for a short peptide.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: ["bpc-157", "tb-500", "thymosin-beta-4", "humanin", "dsip"],
  related: ["peptide"],
};
