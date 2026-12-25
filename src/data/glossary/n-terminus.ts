import type { GlossaryRecord } from "../../../data/kinds";

export const nTerminus: GlossaryRecord = {
  slug: "n-terminus",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "N-terminus",
  aka: ["N-terminal"],
  definition: "The end of a peptide chain whose amino group is not joined to another amino acid.",
  body: [
    "Sequences are written from this end, left to right.",
    "Small changes here can matter. DPP-4 and some other enzymes cut from this end.",
  ],
  sources: [
    { label: "IUPAC-IUB, 1984 (amino acid and peptide nomenclature)", href: "https://pubmed.ncbi.nlm.nih.gov/6743224/" },
    { label: "Mulvihill and Drucker, 2014 (DPP-4 review)", href: "https://pubmed.ncbi.nlm.nih.gov/25216328/" },
  ],
  compounds: ["aod-9604", "tesamorelin", "thymosin-alpha-1", "dihexa"],
  related: ["peptide", "residue"],
};
