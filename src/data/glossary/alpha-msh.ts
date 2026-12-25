import type { GlossaryRecord } from "../../../data/kinds";

export const alphaMsh: GlossaryRecord = {
  slug: "alpha-msh",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "Alpha-MSH",
  aka: ["α-MSH", "alpha-melanocyte-stimulating hormone"],
  definition: "A melanocortin hormone that signals pigment cells to make melanin.",
  body: [
    "KPV is its last three residues. Afamelanotide, bremelanotide and melanotan II are synthetic relatives.",
    "A shared parent is not shared evidence.",
  ],
  sources: [
    { label: "Gantz and Fong, 2003 (the melanocortin system)", href: "https://pubmed.ncbi.nlm.nih.gov/12556347/" },
    { label: "García-Borrón and Olivares, 2014 (MC1R in skin)", href: "https://pubmed.ncbi.nlm.nih.gov/24372738/" },
  ],
  compounds: ["kpv", "afamelanotide"],
  related: ["melanocortin", "fragment", "analog"],
};
