import type { GlossaryRecord } from "../../../data/kinds";

export const mc1r: GlossaryRecord = {
  slug: "mc1r",
  status: "published",
  updated: "2026-12-25",
  reviewed: "2026-12-25",
  term: "MC1R",
  aka: ["melanocortin-1 receptor"],
  definition: "The melanocortin receptor on pigment cells that drives melanin production.",
  body: [
    "Afamelanotide acts through it.",
    "Other skin cells carry it too, so pigment may not be its only role.",
  ],
  sources: [
    { label: "García-Borrón and Olivares, 2014 (MC1R in skin)", href: "https://pubmed.ncbi.nlm.nih.gov/24372738/" },
  ],
  compounds: ["bremelanotide", "melanotan-ii", "afamelanotide"],
  related: ["melanocortin", "alpha-msh"],
};
