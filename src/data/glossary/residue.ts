import type { GlossaryRecord } from "../../../data/kinds";

export const residue: GlossaryRecord = {
  slug: "residue",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Residue",
  aka: ["amino-acid residue"],
  definition: "What remains of an amino acid once it has joined a chain.",
  body: [
    "Each new bond releases the elements of water, so a residue is slightly lighter than the free amino acid.",
    "Peptide length is counted in residues.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
  ],
  compounds: ["tirzepatide", "ipamorelin", "bpc-157", "tb-500", "kpv", "mots-c", "thymosin-alpha-1", "sermorelin", "afamelanotide", "ll-37", "thymosin-beta-4", "ss-31", "humanin", "dsip", "kisspeptin"],
  related: ["amino-acid", "peptide"],
};
