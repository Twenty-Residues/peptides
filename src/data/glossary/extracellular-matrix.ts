import type { GlossaryRecord } from "../../../data/kinds";

export const extracellularMatrix: GlossaryRecord = {
  slug: "extracellular-matrix",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Extracellular matrix",
  aka: ["ECM"],
  definition: "The network of proteins and sugars that surrounds cells and gives tissue its structure.",
  body: [
    "Collagen is its best-known part. The matrix also carries signals that affect how cells behave.",
    "A study that measures matrix does not measure how the tissue performs.",
  ],
  sources: [
    { label: "Frantz et al., 2010 (the extracellular matrix)", href: "https://pubmed.ncbi.nlm.nih.gov/21123617/" },
  ],
  compounds: [],
  related: ["collagen"],
};
